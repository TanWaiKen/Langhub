"""
AWS Bedrock client wrapper for Lambda.
Uses the Lambda execution role — no hardcoded credentials.
If AWS_ACCESS_KEY / AWS_SECRET_ACCESS_KEY env vars are set they are used,
otherwise boto3 picks up the role automatically.
"""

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
