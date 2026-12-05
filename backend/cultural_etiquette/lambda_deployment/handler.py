"""
AWS Lambda handler for the cultural etiquette guide.

Expected event payload (all fields optional except dialect — defaults apply):
{
    "dialect":                "Cantonese",
    "skill_level":            "Beginner",
    "preferred_language":     "English",
    "learning_focus":         "Kopitiam",
    "learning_support_needs": "Standard Learning",
    "scenario_text":          "...markdown from the scenario_text API..."
}

Response (200 OK):
{
    "dialect": "Cantonese",
    "sections": [
        {"title": "...", "level": "Level 1", "doText": "...", "dontText": "..."},
        ...
    ]
}
"""

import json
import logging

from services.etiquette_generator import generate_etiquette
from config.settings import SUPPORTED_DIALECTS, SUPPORTED_LANGUAGES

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
    """Normalise event for both direct invocation and API Gateway / function URL proxy."""
    if "body" in event and isinstance(event["body"], str):
        try:
            return json.loads(event["body"])
        except json.JSONDecodeError:
            return {}
    if "body" in event and isinstance(event["body"], dict):
        return event["body"]
    return event


def _validate(params: dict) -> str | None:
    """Return an error message string if validation fails, else None."""
    dialect = params.get("dialect", "Cantonese")
    preferred_language = params.get("preferred_language", "English")

    if dialect not in SUPPORTED_DIALECTS:
        return f"Unsupported dialect '{dialect}'. Choose from: {SUPPORTED_DIALECTS}"
    if preferred_language not in SUPPORTED_LANGUAGES:
        return f"Unsupported preferred_language '{preferred_language}'. Choose from: {SUPPORTED_LANGUAGES}"

    for field in ("skill_level", "learning_focus", "learning_support_needs", "scenario_text"):
        if field in params and not isinstance(params[field], str):
            return f"{field} must be a string"

    return None


# ---------------------------------------------------------------------------
# Handler
# ---------------------------------------------------------------------------

def lambda_handler(event: dict, context) -> dict:
    """
    Main Lambda entry point.
    Handler reference: handler.lambda_handler
    """
    # CORS preflight (API Gateway REST or Lambda function URL)
    if event.get("httpMethod") == "OPTIONS" or event.get("requestContext", {}).get("http", {}).get("method") == "OPTIONS":
        return _ok({})

    params = _parse_event(event)

    validation_error = _validate(params)
    if validation_error:
        logger.warning("Validation error: %s", validation_error)
        return _error(400, validation_error)

    dialect = params.get("dialect", "Cantonese")
    learning_focus = params.get("learning_focus") or "Kopitiam"

    logger.info("Generating etiquette: dialect=%s focus=%s", dialect, learning_focus)

    try:
        sections = generate_etiquette(
            dialect=dialect,
            skill_level=params.get("skill_level") or "Beginner",
            preferred_language=params.get("preferred_language", "English"),
            learning_focus=learning_focus,
            learning_support_needs=params.get("learning_support_needs") or "Standard Learning",
            scenario_text=params.get("scenario_text") or "",
        )
    except (RuntimeError, ValueError) as exc:
        logger.error("Etiquette generation failed: %s", exc)
        return _error(502, f"Etiquette generation failed: {exc}")

    return _ok({"dialect": dialect, "sections": sections})
