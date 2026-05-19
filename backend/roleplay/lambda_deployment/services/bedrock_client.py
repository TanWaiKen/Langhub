"""
AWS Bedrock client wrapper for conversational roleplay.
Uses the Lambda execution role — no hardcoded credentials.
Module-level client is cached for warm invocation reuse.

Unlike the single-turn clients in scenario_text/quiz_text, this client
supports multi-turn conversation via a system prompt + messages array
(Converse API pattern).
"""

import json
import boto3
from config.settings import (
    AWS_ACCESS_KEY,
    AWS_SECRET_ACCESS_KEY,
    AWS_REGION,
    BEDROCK_MODEL_ID,
    GUARDRAIL_ID,
    MAX_TOKENS,
    TEMPERATURE,
)

_client = None


def _get_client():
    """Return a cached bedrock-runtime client (reused across warm invocations)."""
    global _client
    if _client is not None:
        return _client

    kwargs = {"service_name": "bedrock-runtime", "region_name": AWS_REGION}
    if AWS_ACCESS_KEY and AWS_SECRET_ACCESS_KEY:
        kwargs["aws_access_key_id"] = AWS_ACCESS_KEY
        kwargs["aws_secret_access_key"] = AWS_SECRET_ACCESS_KEY

    _client = boto3.client(**kwargs)
    return _client


def invoke_bedrock(
    system_prompt: str,
    messages: list[dict],
    max_tokens: int = MAX_TOKENS,
    temperature: float = TEMPERATURE,
) -> str:
    """
    Call AWS Bedrock (Nova Pro) with a system prompt and multi-turn message
    history, returning the assistant's text response.

    Uses the invoke_model API with the messages format that supports
    multi-turn conversation (Converse API pattern):
      - system: list of system prompt content blocks
      - messages: array of {"role": ..., "content": [...]} turns
      - inferenceConfig: maxTokens, temperature

    Args:
        system_prompt: The system-level instructions (character persona,
                       scenario context, mission objective).
        messages: Conversation history as a list of dicts, each with
                  "role" ("user" | "assistant") and "content" (str).
        max_tokens: Maximum tokens in the response (default from settings).
        temperature: Sampling temperature (default from settings).

    Returns:
        The assistant's text response as a string.

    Raises:
        RuntimeError: If the Bedrock API call fails for any reason.
    """
    client = _get_client()

    # Convert simple message dicts to the Bedrock messages format.
    # Input messages have {"role": "user"|"assistant", "content": "text string"}
    # Bedrock expects {"role": "...", "content": [{"text": "..."}]}
    formatted_messages = []
    for msg in messages:
        formatted_messages.append({
            "role": msg["role"],
            "content": [{"text": msg["content"]}],
        })

    body = {
        "system": [{"text": system_prompt}],
        "messages": formatted_messages,
        "inferenceConfig": {
            "maxTokens": max_tokens,
            "temperature": temperature,
        },
    }

    try:
        invoke_kwargs = {
            "modelId": BEDROCK_MODEL_ID,
            "body": json.dumps(body),
            "contentType": "application/json",
            "accept": "application/json",
        }
        if GUARDRAIL_ID:
            invoke_kwargs["guardrailIdentifier"] = GUARDRAIL_ID
            invoke_kwargs["guardrailVersion"] = "1"

        response = client.invoke_model(**invoke_kwargs)
        result = json.loads(response["body"].read())
        return result["output"]["message"]["content"][0]["text"]
    except Exception as exc:
        raise RuntimeError(
            f"Bedrock invocation failed: {exc}"
        ) from exc
