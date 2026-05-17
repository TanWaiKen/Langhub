"""
AWS Lambda handler for Polly TTS (Text-to-Speech).

Receives Cantonese text and returns MP3 audio as base64.

Expected event payload:
{
    "text": "你好"
}

Response (200 OK):
{
    "statusCode": 200,
    "headers": { ... },
    "body": "{\"audio\": \"<base64 mp3 data>\"}"
}
"""

import json
import base64
import logging
import boto3

from config.settings import (
    AWS_ACCESS_KEY,
    AWS_SECRET_ACCESS_KEY,
    AWS_REGION,
    VOICE_ID,
    ENGINE,
    LANGUAGE_CODE,
)

logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Module-level client for warm invocation reuse
_polly_client = None


def _get_polly():
    global _polly_client
    if _polly_client is not None:
        return _polly_client

    kwargs = {"service_name": "polly", "region_name": AWS_REGION}
    if AWS_ACCESS_KEY and AWS_SECRET_ACCESS_KEY:
        kwargs["aws_access_key_id"] = AWS_ACCESS_KEY
        kwargs["aws_secret_access_key"] = AWS_SECRET_ACCESS_KEY

    _polly_client = boto3.client(**kwargs)
    return _polly_client


def _cors_headers() -> dict:
    return {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "POST,OPTIONS",
    }


def _ok(body: dict) -> dict:
    return {
        "statusCode": 200,
        "headers": _cors_headers(),
        "body": json.dumps(body),
    }


def _error(status: int, message: str) -> dict:
    return {
        "statusCode": status,
        "headers": _cors_headers(),
        "body": json.dumps({"error": message}),
    }


def _parse_event(event: dict) -> dict:
    """Normalise event for both direct invocation and API Gateway proxy."""
    if "body" in event and isinstance(event["body"], str):
        try:
            return json.loads(event["body"])
        except json.JSONDecodeError:
            return {}
    if "body" in event and isinstance(event["body"], dict):
        return event["body"]
    return event


def lambda_handler(event: dict, context) -> dict:
    """Main Lambda entry point."""
    try:
        logger.info("Event received: %s", json.dumps(event)[:300])

        # CORS preflight
        if event.get("httpMethod") == "OPTIONS" or event.get("requestContext", {}).get("http", {}).get("method") == "OPTIONS":
            return _ok({})

        params = _parse_event(event)
        text = params.get("text", "").strip()

        if not text:
            return _error(400, "text is required and must not be empty.")

        if len(text) > 200:
            return _error(400, "text must be 200 characters or fewer.")

        logger.info("Synthesizing: text=%s voice=%s", text[:50], VOICE_ID)

        polly = _get_polly()
        response = polly.synthesize_speech(
            Text=text,
            VoiceId=VOICE_ID,
            Engine=ENGINE,
            LanguageCode=LANGUAGE_CODE,
            OutputFormat="mp3",
        )

        audio_stream = response["AudioStream"].read()
        audio_b64 = base64.b64encode(audio_stream).decode("utf-8")

        logger.info("Synthesis successful, audio size: %d bytes", len(audio_stream))
        return _ok({"audio": audio_b64})

    except Exception as exc:
        logger.error("Lambda error: %s", exc, exc_info=True)
        return _error(502, f"Speech synthesis failed: {exc}")
