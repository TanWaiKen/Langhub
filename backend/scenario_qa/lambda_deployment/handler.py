"""
AWS Lambda handler for Scenario QA (RAG Knowledge Base).

Receives a follow-up question about a generated scenario and returns
a knowledge-grounded answer with citations from the Bedrock Knowledge Base.

Expected event payload (API Gateway proxy integration):
{
    "question": "How do I say 'thank you' in Cantonese?",
    "scenario_context": "You are at a kopitiam ordering kopi..."
}

Response (200 OK):
{
    "statusCode": 200,
    "headers": { "Content-Type": "application/json", ... },
    "body": "{\"answer\": \"...\", \"citations\": [...]}"
}
"""

import json
import logging

from config.settings import KNOWLEDGE_BASE_ID
from services.knowledge_base_client import retrieve_and_generate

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


def _parse_body(event: dict) -> dict | None:
    """
    Parse the request body from an API Gateway proxy event.
    Returns the parsed dict, or None if parsing fails.
    """
    body = event.get("body")
    if body is None:
        return None
    if isinstance(body, dict):
        return body
    if isinstance(body, str):
        try:
            return json.loads(body)
        except (json.JSONDecodeError, ValueError):
            return None
    return None


# ---------------------------------------------------------------------------
# Handler
# ---------------------------------------------------------------------------


def lambda_handler(event: dict, context) -> dict:
    """
    Main Lambda entry point for the Scenario QA service.
    Handler reference: handler.lambda_handler
    """
    logger.info("Event received: %s", json.dumps(event, ensure_ascii=False))

    # Handle CORS preflight
    if event.get("httpMethod") == "OPTIONS" or event.get("requestContext", {}).get("http", {}).get("method") == "OPTIONS":
        return _ok({})

    # Parse request body
    params = _parse_body(event)
    if params is None:
        return _error(400, "Request body could not be parsed")

    # Validate question field
    question = params.get("question")
    if not isinstance(question, str) or not question.strip() or len(question) > 1000:
        return _error(400, "question must be between 1 and 1000 characters")

    # Check Knowledge Base configuration
    if not KNOWLEDGE_BASE_ID:
        return _error(500, "Knowledge Base ID is not configured")

    # Extract optional scenario_context
    scenario_context = params.get("scenario_context")
    if scenario_context is not None and not isinstance(scenario_context, str):
        scenario_context = None

    logger.info(
        "Processing QA: question='%s' (len=%d), has_context=%s",
        question[:50],
        len(question),
        scenario_context is not None,
    )

    # Call the Knowledge Base client
    try:
        result = retrieve_and_generate(
            question=question,
            scenario_context=scenario_context if scenario_context else None,
        )
    except RuntimeError as exc:
        logger.error("Knowledge base query failed: %s", exc)
        return _error(502, "Knowledge base query failed")

    logger.info(
        "QA response: answer_len=%d, citations=%d",
        len(result.get("answer", "")),
        len(result.get("citations", [])),
    )

    return _ok({
        "answer": result["answer"],
        "citations": result["citations"],
    })
