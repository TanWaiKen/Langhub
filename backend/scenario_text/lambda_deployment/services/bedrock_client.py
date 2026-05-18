"""
AWS Bedrock client wrapper for Lambda.
Uses the Lambda execution role — no hardcoded credentials.
If AWS_ACCESS_KEY / AWS_SECRET_ACCESS_KEY env vars are set they are used,
otherwise boto3 picks up the role automatically.
"""

import base64
import json
import boto3
from config.settings import (
    AWS_ACCESS_KEY,
    AWS_SECRET_ACCESS_KEY,
    AWS_REGION,
    BEDROCK_MODEL_ID,
)

# Module-level client — reused across warm invocations for performance.
_client = None


def _get_client():
    global _client
    if _client is not None:
        return _client

    kwargs = {"service_name": "bedrock-runtime", "region_name": AWS_REGION}
    if AWS_ACCESS_KEY and AWS_SECRET_ACCESS_KEY:
        kwargs["aws_access_key_id"] = AWS_ACCESS_KEY
        kwargs["aws_secret_access_key"] = AWS_SECRET_ACCESS_KEY

    _client = boto3.client(**kwargs)
    return _client


def invoke_nova(prompt: str, max_tokens: int = 2048, temperature: float = 0.7) -> str:
    """
    Send a prompt to amazon.nova-pro-v1:0 and return the text response.

    Raises:
        RuntimeError: on Bedrock API failure.
    """
    client = _get_client()

    body = {
        "messages": [
            {
                "role": "user",
                "content": [{"text": prompt}],
            }
        ],
        "inferenceConfig": {
            "maxTokens": max_tokens,
            "temperature": temperature,
        },
    }

    try:
        response = client.invoke_model(
            modelId=BEDROCK_MODEL_ID,
            body=json.dumps(body),
            contentType="application/json",
            accept="application/json",
        )
        result = json.loads(response["body"].read())
        return result["output"]["message"]["content"][0]["text"]
    except Exception as exc:
        raise RuntimeError(f"Bedrock invocation failed: {exc}") from exc


def invoke_nova_multimodal(
    prompt: str,
    image_base64: str | None = None,
    image_mime_type: str | None = None,
    max_tokens: int = 2048,
    temperature: float = 0.7,
) -> str:
    """
    Send a prompt (with optional image) to amazon.nova-pro-v1:0 and return the text response.

    When an image is provided, constructs a multimodal Converse API message with both
    a text content block and an image content block. When no image is provided, falls
    back to the text-only invoke_nova function.

    Args:
        prompt: The text prompt to send.
        image_base64: Base64-encoded image string, or None for text-only.
        image_mime_type: MIME type of the image (image/png or image/jpeg), or None.
        max_tokens: Maximum tokens in the response.
        temperature: Sampling temperature.

    Returns:
        The text response from the model.

    Raises:
        RuntimeError: on Bedrock API failure.
    """
    if not image_base64:
        return invoke_nova(prompt, max_tokens, temperature)

    client = _get_client()

    # Determine image format from MIME type
    mime_to_format = {
        "image/png": "png",
        "image/jpeg": "jpeg",
    }
    image_format = mime_to_format.get(image_mime_type, "png")

    # Decode Base64 to bytes
    decoded_bytes = base64.b64decode(image_base64)

    # Construct content blocks with both text and image
    content_blocks = [
        {"text": prompt},
        {
            "image": {
                "format": image_format,
                "source": {"bytes": decoded_bytes},
            }
        },
    ]

    body = {
        "messages": [
            {
                "role": "user",
                "content": content_blocks,
            }
        ],
        "inferenceConfig": {
            "maxTokens": max_tokens,
            "temperature": temperature,
        },
    }

    try:
        response = client.invoke_model(
            modelId=BEDROCK_MODEL_ID,
            body=json.dumps(body, default=_bytes_serializer),
            contentType="application/json",
            accept="application/json",
        )
        result = json.loads(response["body"].read())
        return result["output"]["message"]["content"][0]["text"]
    except Exception as exc:
        raise RuntimeError(f"Bedrock invocation failed: {exc}") from exc


def _bytes_serializer(obj):
    """Custom JSON serializer for bytes objects (Base64 encode for transport)."""
    if isinstance(obj, bytes):
        return base64.b64encode(obj).decode("utf-8")
    raise TypeError(f"Object of type {type(obj)} is not JSON serializable")
