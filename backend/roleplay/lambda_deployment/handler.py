"""
AWS Lambda handler for the voice-driven roleplay conversation service.

Expected event payload (API Gateway proxy integration):
{
    "messages": [
        {"role": "user", "content": "我想要一杯熱美祿"},
        {"role": "assistant", "content": "好啊！熱美祿一杯。仲要咩？"}
    ],
    "mission_objective": "Order a hot Milo and Toast in Cantonese",
    "character_persona": "You are a friendly Kopitiam Uncle...",
    "scenario_context": "A busy morning kopitiam in Penang...",
    "mission_key_phrases": ["美祿", "多士", "milo", "toast"]
}

Response (200 OK):
{
    "statusCode": 200,
    "headers": { "Content-Type": "application/json", ... },
    "body": "{\"reply\": \"...\", \"mission_complete\": true/false}"
}
"""

import json
import logging

from services.bedrock_client import invoke_bedrock
from services.prompt_builder import build_system_prompt, evaluate_mission
from services.knowledge_base_retriever import retrieve_passages
from config.settings import MAX_TOKENS, TEMPERATURE

logger = logging.getLogger()
logger.setLevel(logging.INFO)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

REQUIRED_FIELDS = [
    "messages",
    "mission_objective",
    "character_persona",
    "scenario_context",
    "mission_key_phrases",
]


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
    # Check all required fields are present and non-empty
    for field in REQUIRED_FIELDS:
        if field not in params:
            return f"Missing required field: '{field}'"

    # Validate messages is a non-empty list
    messages = params["messages"]
    if not isinstance(messages, list) or len(messages) == 0:
        return "messages array must not be empty"

    # Validate each message has role and content
    for i, msg in enumerate(messages):
        if not isinstance(msg, dict):
            return f"messages[{i}] must be an object"
        if "role" not in msg or "content" not in msg:
            return f"messages[{i}] must have 'role' and 'content' fields"
        if msg["role"] not in ("user", "assistant"):
            return f"messages[{i}].role must be 'user' or 'assistant'"

    # Validate string fields are non-empty
    if not isinstance(params["mission_objective"], str) or not params["mission_objective"].strip():
        return "mission_objective must be a non-empty string"
    if not isinstance(params["character_persona"], str) or not params["character_persona"].strip():
        return "character_persona must be a non-empty string"
    if not isinstance(params["scenario_context"], str) or not params["scenario_context"].strip():
        return "scenario_context must be a non-empty string"

    # Validate mission_key_phrases is a non-empty list of strings
    key_phrases = params["mission_key_phrases"]
    if not isinstance(key_phrases, list) or len(key_phrases) == 0:
        return "mission_key_phrases must be a non-empty array of strings"
    for i, phrase in enumerate(key_phrases):
        if not isinstance(phrase, str) or not phrase.strip():
            return f"mission_key_phrases[{i}] must be a non-empty string"

    return None


# ---------------------------------------------------------------------------
# Handler
# ---------------------------------------------------------------------------

def lambda_handler(event: dict, context) -> dict:
    """
    Main Lambda entry point for the roleplay conversation service.
    Handler reference: handler.lambda_handler
    """
    logger.info("Event received: %s", json.dumps(event, ensure_ascii=False))

    # Handle CORS preflight
    if event.get("httpMethod") == "OPTIONS" or event.get("requestContext", {}).get("http", {}).get("method") == "OPTIONS":
        return _ok({})

    params = _parse_event(event)

    # Validate inputs
    validation_error = _validate(params)
    if validation_error:
        logger.warning("Validation error: %s", validation_error)
        return _error(400, validation_error)

    # Extract validated fields
    messages = params["messages"]
    mission_objective = params["mission_objective"]
    character_persona = params["character_persona"]
    scenario_context = params["scenario_context"]
    mission_key_phrases = params["mission_key_phrases"]

    logger.info(
        "Processing roleplay: %d messages, mission='%s'",
        len(messages),
        mission_objective,
    )

    # Retrieve relevant textbook passages using the last user message as query
    last_user_content = ""
    for msg in reversed(messages):
        if msg["role"] == "user":
            last_user_content = msg["content"]
            break

    passages = retrieve_passages(last_user_content) if last_user_content else []
    textbook_knowledge = "\n".join(passages) if passages else None

    # Build system prompt
    system_prompt = build_system_prompt(
        character_persona=character_persona,
        scenario_context=scenario_context,
        mission_objective=mission_objective,
        mission_key_phrases=mission_key_phrases,
        textbook_knowledge=textbook_knowledge,
    )

    # Invoke Bedrock for AI character response
    # Bedrock requires the first message to have role "user".
    # Strip any leading assistant messages (e.g., the initial greeting).
    bedrock_messages = messages[:]
    while bedrock_messages and bedrock_messages[0]["role"] == "assistant":
        bedrock_messages.pop(0)

    try:
        reply = invoke_bedrock(
            system_prompt=system_prompt,
            messages=bedrock_messages,
            max_tokens=MAX_TOKENS,
            temperature=TEMPERATURE,
        )
    except RuntimeError as exc:
        error_msg = str(exc)
        if "timeout" in error_msg.lower() or "timed out" in error_msg.lower():
            logger.error("Bedrock timeout: %s", exc)
            return _error(504, "AI response generation timed out")
        logger.error("Bedrock invocation failed: %s", exc)
        return _error(502, f"AI response generation failed: {exc}")

    # Evaluate mission completion
    # Include the new assistant reply in the evaluation
    all_messages = messages + [{"role": "assistant", "content": reply}]
    mission_complete = evaluate_mission(all_messages, mission_key_phrases)

    logger.info(
        "Response generated (%d chars), mission_complete=%s",
        len(reply),
        mission_complete,
    )

    return _ok({
        "reply": reply,
        "mission_complete": mission_complete,
    })
