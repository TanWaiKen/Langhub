"""
AWS Lambda handler for the quiz_text generation service.

Expected event payload (all fields optional — defaults apply):
{
    "scenario_text":        "...markdown text from scenario_text API...",
    "dialect":              "Cantonese",
    "skill_level":          "Beginner",
    "preferred_language":   "English",
    "learning_focus":       "Kopitiam",
    "num_questions":        3,
    "reference_documents":  "",
    "max_tokens":           4096,
    "temperature":          0.5
}

NOTE: scenario_text is REQUIRED. All other fields are optional.

Also supports API Gateway proxy integration — body is parsed automatically.

Response (200 OK):
{
    "statusCode": 200,
    "headers": { "Content-Type": "application/json" },
    "body": "[{...question...}, {...question...}]"
}
"""

import json
import logging

from services.quiz_generator import generate_quiz
from config.settings import (
    SUPPORTED_DIALECTS,
    SUPPORTED_SKILL_LEVELS,
    SUPPORTED_LANGUAGES,
    SUPPORTED_LEARNING_FOCUS,
    MAX_TOKENS,
    TEMPERATURE,
    NUM_QUESTIONS,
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


def _ok(body) -> dict:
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
    """Normalise event for both direct invocation and API Gateway proxy."""
    if "body" in event and isinstance(event["body"], str):
        try:
            return json.loads(event["body"])
        except json.JSONDecodeError:
            return {}
    if "body" in event and isinstance(event["body"], dict):
        return event["body"]
    return event


def _validate(params: dict) -> str | None:
    """Return an error string if validation fails, else None."""
    if not params.get("scenario_text", "").strip():
        return "scenario_text is required and must not be empty."

    dialect            = params.get("dialect", "Cantonese")
    skill_level        = params.get("skill_level", "Beginner")
    preferred_language = params.get("preferred_language", "English")
    learning_focus     = params.get("learning_focus", "Kopitiam")

    if dialect not in SUPPORTED_DIALECTS:
        return f"Unsupported dialect '{dialect}'. Choose from: {SUPPORTED_DIALECTS}"
    if skill_level not in SUPPORTED_SKILL_LEVELS:
        return f"Unsupported skill_level '{skill_level}'. Choose from: {SUPPORTED_SKILL_LEVELS}"
    if preferred_language not in SUPPORTED_LANGUAGES:
        return f"Unsupported preferred_language '{preferred_language}'. Choose from: {SUPPORTED_LANGUAGES}"
    if learning_focus not in SUPPORTED_LEARNING_FOCUS:
        return f"Unsupported learning_focus '{learning_focus}'. Choose from: {SUPPORTED_LEARNING_FOCUS}"

    num_questions = params.get("num_questions", NUM_QUESTIONS)
    max_tokens    = params.get("max_tokens", MAX_TOKENS)
    temperature   = params.get("temperature", TEMPERATURE)

    if not isinstance(num_questions, int) or not (1 <= num_questions <= 10):
        return "num_questions must be an integer between 1 and 10."
    if not isinstance(max_tokens, int) or not (1 <= max_tokens <= 4096):
        return "max_tokens must be an integer between 1 and 4096."
    if not isinstance(temperature, (int, float)) or not (0.0 <= temperature <= 1.0):
        return "temperature must be a float between 0.0 and 1.0."

    return None


# ---------------------------------------------------------------------------
# Handler
# ---------------------------------------------------------------------------

def lambda_handler(event: dict, context) -> dict:
    """
    Main Lambda entry point.
    Handler reference: handler.lambda_handler
    """
    logger.info("Event received: %s", json.dumps(event)[:500])

    # CORS preflight
    if event.get("httpMethod") == "OPTIONS":
        return _ok({})

    params = _parse_event(event)

    validation_error = _validate(params)
    if validation_error:
        logger.warning("Validation error: %s", validation_error)
        return _error(400, validation_error)

    scenario_text      = params["scenario_text"]
    dialect            = params.get("dialect", "Cantonese")
    skill_level        = params.get("skill_level", "Beginner")
    preferred_language = params.get("preferred_language", "English")
    learning_focus     = params.get("learning_focus", "Kopitiam")
    reference_docs     = params.get("reference_documents", "")
    num_questions      = int(params.get("num_questions", NUM_QUESTIONS))
    max_tokens         = int(params.get("max_tokens", MAX_TOKENS))
    temperature        = float(params.get("temperature", TEMPERATURE))

    logger.info(
        "Generating quiz: dialect=%s skill=%s lang=%s focus=%s questions=%d",
        dialect, skill_level, preferred_language, learning_focus, num_questions,
    )

    try:
        questions = generate_quiz(
            scenario_text=scenario_text,
            dialect=dialect,
            skill_level=skill_level,
            preferred_language=preferred_language,
            learning_focus=learning_focus,
            num_questions=num_questions,
            reference_documents=reference_docs,
            max_tokens=max_tokens,
            temperature=temperature,
        )
    except (RuntimeError, ValueError) as exc:
        logger.error("Quiz generation failed: %s", exc)
        return _error(502, f"Quiz generation failed: {exc}")

    logger.info("Quiz generation successful, %d questions returned.", len(questions))
    # Return the array directly — frontend gets a parsed list, not a nested string
    return _ok(questions)
