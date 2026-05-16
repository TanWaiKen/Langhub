"""
AWS Bedrock client wrapper.
Handles authentication and raw invocation of the Nova Pro model.
"""

import json
import boto3
from config.settings import (
    AWS_ACCESS_KEY,
    AWS_SECRET_ACCESS_KEY,
    AWS_REGION,
    BEDROCK_MODEL_ID,
)


def _get_client():
    """Create and return a Bedrock Runtime client."""
    return boto3.client(
        service_name="bedrock-runtime",
        region_name=AWS_REGION,
        aws_access_key_id=AWS_ACCESS_KEY,
        aws_secret_access_key=AWS_SECRET_ACCESS_KEY,
    )


def invoke_nova(prompt: str, max_tokens: int = 2048, temperature: float = 0.7) -> str:
    """
    Send a prompt to amazon.nova-pro-v1:0 and return the text response.

    Args:
        prompt:      The full user prompt string.
        max_tokens:  Maximum tokens in the response.
        temperature: Sampling temperature (0.0 – 1.0).

    Returns:
        The model's text output as a plain string.

    Raises:
        RuntimeError: If the Bedrock call fails.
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
        # Nova Pro response shape: output.message.content[0].text
        return result["output"]["message"]["content"][0]["text"]
    except Exception as exc:
        raise RuntimeError(f"Bedrock invocation failed: {exc}") from exc
