"""
AWS Lambda handler for the scenario text generation service.

Expected event payload (all fields optional — defaults apply):
{
    "dialect":              "Cantonese",
    "skill_level":          "Beginner",
    "preferred_language":   "English",
    "learning_support":     "Standard Learning",
    "learning_focus":       "Kopitiam",
    "reference_documents":  "",
    "max_tokens":           2048,
    "temperature":          0.7
}

Also supports API Gateway proxy integration — body is parsed automatically
when the event contains a "body" key (string JSON from API GW).

Response (200 OK):
{
    "statusCode": 200,
    "headers": { "Content-Type": "application/json" },
    "body": "{\"result\": \"...generated text...\"}"
}
"""

import base64
import json
import logging

from services.text_generator import generate_scenario_text
from config.settings import (
    SUPPORTED_DIALECTS,
    SUPPORTED_SKILL_LEVELS,
    SUPPORTED_LANGUAGES,
    SUPPORTED_LEARNING_SUPPORT,
    MAX_TOKENS,
    TEMPERATURE,
)

logger = logging.getLogger()
logger.setLevel(logging.INFO)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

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
        "body": json.dumps(body, ensure_ascii=False),
    }


def _error(status: int, message: str) -> dict:
    return {
        "statusCode": status,
        "headers": _cors_headers(),
        "body": json.dumps({"error": message}, ensure_ascii=False),
    }


def _parse_event(event: dict) -> dict:
    """
    Normalise the event into a flat parameter dict.
    Handles both direct Lambda invocation and API Gateway proxy events.
    """
    # API Gateway wraps the body as a JSON string
    if "body" in event and isinstance(event["body"], str):
        try:
            return json.loads(event["body"])
        except json.JSONDecodeError:
            return {}
    # Direct invocation or already-parsed body
    if "body" in event and isinstance(event["body"], dict):
        return event["body"]
    return event


MAX_IMAGE_DECODED_SIZE = 3_932_160  # 3.75 MB


def _validate(params: dict) -> str | None:
    """Return an error message string if validation fails, else None."""
    dialect = params.get("dialect", "Cantonese")
    skill_level = params.get("skill_level", "Beginner")
    preferred_language = params.get("preferred_language", "English")
    learning_support = params.get("learning_support", "Standard Learning")

    if dialect not in SUPPORTED_DIALECTS:
        return f"Unsupported dialect '{dialect}'. Choose from: {SUPPORTED_DIALECTS}"
    if skill_level not in SUPPORTED_SKILL_LEVELS:
        return f"Unsupported skill_level '{skill_level}'. Choose from: {SUPPORTED_SKILL_LEVELS}"
    if preferred_language not in SUPPORTED_LANGUAGES:
        return f"Unsupported preferred_language '{preferred_language}'. Choose from: {SUPPORTED_LANGUAGES}"
    if learning_support not in SUPPORTED_LEARNING_SUPPORT:
        return f"Unsupported learning_support '{learning_support}'. Choose from: {SUPPORTED_LEARNING_SUPPORT}"

    max_tokens = params.get("max_tokens", MAX_TOKENS)
    temperature = params.get("temperature", TEMPERATURE)
    if not isinstance(max_tokens, int) or not (1 <= max_tokens <= 4096):
        return "max_tokens must be an integer between 1 and 4096."
    if not isinstance(temperature, (int, float)) or not (0.0 <= temperature <= 1.0):
        return "temperature must be a float between 0.0 and 1.0."

    # Validate reference_documents type if present
    if "reference_documents" in params and not isinstance(params["reference_documents"], str):
        return "reference_documents must be a string"

    # Validate image_payload if present
    if "image_payload" in params and params["image_payload"] is not None:
        image_payload = params["image_payload"]

        # Validate mime_type
        mime_type = image_payload.get("mime_type") if isinstance(image_payload, dict) else None
        if mime_type not in ("image/png", "image/jpeg"):
            return "image_payload.mime_type must be image/png or image/jpeg"

        # Validate base64 encoding
        b64_data = image_payload.get("base64", "") if isinstance(image_payload, dict) else ""
        try:
            decoded = base64.b64decode(b64_data, validate=True)
        except Exception:
            return "image_payload.base64 is not valid Base64 encoding"

        # Validate decoded image size
        if len(decoded) > MAX_IMAGE_DECODED_SIZE:
            return "Image exceeds maximum size of 3.75 MB"

    return None


# ---------------------------------------------------------------------------
# Handler
# ---------------------------------------------------------------------------

def lambda_handler(event: dict, context) -> dict:
    """
    Main Lambda entry point.
    Handler reference: handler.lambda_handler
    """
    logger.info("Event received: %s", json.dumps(event))

    # Handle CORS preflight
    if event.get("httpMethod") == "OPTIONS" or event.get("requestContext", {}).get("http", {}).get("method") == "OPTIONS":
        return _ok({})

    params = _parse_event(event)

    # Validate inputs
    validation_error = _validate(params)
    if validation_error:
        logger.warning("Validation error: %s", validation_error)
        return _error(400, validation_error)

    # Extract parameters with defaults
    dialect            = params.get("dialect", "Cantonese")
    skill_level        = params.get("skill_level", "Beginner")
    preferred_language = params.get("preferred_language", "English")
    learning_support   = params.get("learning_support", "Standard Learning")
    learning_focus     = params.get("learning_focus", "Kopitiam")
    reference_docs     = params.get("reference_documents", "")
    max_tokens         = int(params.get("max_tokens", MAX_TOKENS))
    temperature        = float(params.get("temperature", TEMPERATURE))

    # Extract image payload if present and validated
    image_base64 = None
    image_mime_type = None
    image_payload = params.get("image_payload")
    if image_payload and isinstance(image_payload, dict):
        image_base64 = image_payload.get("base64")
        image_mime_type = image_payload.get("mime_type")

    logger.info(
        "Generating: dialect=%s skill=%s lang=%s support=%s focus=%s",
        dialect, skill_level, preferred_language, learning_support, learning_focus,
    )

    try:
        result = generate_scenario_text(
            dialect=dialect,
            skill_level=skill_level,
            preferred_language=preferred_language,
            learning_support=learning_support,
            learning_focus=learning_focus,
            reference_documents=reference_docs,
            max_tokens=max_tokens,
            temperature=temperature,
            image_base64=image_base64,
            image_mime_type=image_mime_type,
        )
    except RuntimeError as exc:
        logger.error("Generation failed: %s", exc)
        return _error(502, f"Model invocation failed: {exc}")

    logger.info("Generation successful, response length: %d chars", len(result))
    return _ok({"result": result})
