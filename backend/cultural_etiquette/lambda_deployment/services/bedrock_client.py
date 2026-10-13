"""
AWS Bedrock client wrapper for Lambda.
Uses the Lambda execution role — no hardcoded credentials.
Module-level client is cached for warm invocation reuse.
"""

import json
import boto3
from config.settings import AWS_REGION, BEDROCK_MODEL_ID

_client = None


def _get_client():
    global _client
    if _client is None:
        _client = boto3.client("bedrock-runtime", region_name=AWS_REGION)
    return _client


def invoke_nova(prompt: str, max_tokens: int, temperature: float) -> str:
    """
    Send a prompt to Nova and return the raw text response.

    Raises:
        RuntimeError: on Bedrock API failure.
    """
    body = {
        "messages": [{"role": "user", "content": [{"text": prompt}]}],
        "inferenceConfig": {"maxTokens": max_tokens, "temperature": temperature},
    }

    try:
        response = _get_client().invoke_model(
            modelId=BEDROCK_MODEL_ID,
            body=json.dumps(body),
            contentType="application/json",
            accept="application/json",
        )
        result = json.loads(response["body"].read())
        return result["output"]["message"]["content"][0]["text"]
    except Exception as exc:
        raise RuntimeError(f"Bedrock invocation failed: {exc}") from exc
