"""
Unit tests for the roleplay Lambda handler.
Tests request validation, CORS headers, error handling, and the full flow.
"""

import json
import sys
import os
from unittest.mock import patch, MagicMock

import pytest

# Add lambda_deployment to path so imports work as they do in Lambda
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lambda_deployment"))

# Mock boto3 and botocore before importing handler (not installed in test env)
sys.modules["boto3"] = MagicMock()
sys.modules["botocore"] = MagicMock()
sys.modules["botocore.config"] = MagicMock()

from handler import lambda_handler, _validate, _parse_event, _cors_headers


# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------

def _valid_body():
    """Return a valid request body dict."""
    return {
        "messages": [
            {"role": "user", "content": "我想要一杯熱美祿"}
        ],
        "mission_objective": "Order a hot Milo and Toast in Cantonese",
        "character_persona": "You are a friendly Kopitiam Uncle.",
        "scenario_context": "A busy morning kopitiam in Penang.",
        "mission_key_phrases": ["美祿", "多士", "milo", "toast"],
    }


def _api_gw_event(body: dict | None = None, method: str = "POST") -> dict:
    """Wrap a body dict in an API Gateway proxy event."""
    event = {
        "httpMethod": method,
        "headers": {"Content-Type": "application/json"},
    }
    if body is not None:
        event["body"] = json.dumps(body, ensure_ascii=False)
    return event


# ---------------------------------------------------------------------------
# CORS headers
# ---------------------------------------------------------------------------

class TestCorsHeaders:
    def test_cors_headers_present(self):
        headers = _cors_headers()
        assert headers["Access-Control-Allow-Origin"] == "*"
        assert headers["Access-Control-Allow-Headers"] == "Content-Type"
        assert headers["Access-Control-Allow-Methods"] == "POST,OPTIONS"
        assert headers["Content-Type"] == "application/json"


# ---------------------------------------------------------------------------
# OPTIONS preflight
# ---------------------------------------------------------------------------

class TestOptionsPreflight:
    def test_options_returns_200(self):
        event = _api_gw_event(method="OPTIONS")
        event["httpMethod"] = "OPTIONS"
        result = lambda_handler(event, None)
        assert result["statusCode"] == 200
        assert result["headers"]["Access-Control-Allow-Origin"] == "*"


# ---------------------------------------------------------------------------
# Request parsing
# ---------------------------------------------------------------------------

class TestParseEvent:
    def test_parses_api_gw_string_body(self):
        body = {"messages": []}
        event = {"body": json.dumps(body)}
        assert _parse_event(event) == body

    def test_parses_dict_body(self):
        body = {"messages": []}
        event = {"body": body}
        assert _parse_event(event) == body

    def test_direct_invocation(self):
        event = {"messages": []}
        assert _parse_event(event) == event

    def test_invalid_json_body_returns_empty(self):
        event = {"body": "not json"}
        assert _parse_event(event) == {}


# ---------------------------------------------------------------------------
# Validation
# ---------------------------------------------------------------------------

class TestValidation:
    def test_valid_body_passes(self):
        assert _validate(_valid_body()) is None

    def test_missing_messages(self):
        body = _valid_body()
        del body["messages"]
        error = _validate(body)
        assert "messages" in error

    def test_missing_mission_objective(self):
        body = _valid_body()
        del body["mission_objective"]
        error = _validate(body)
        assert "mission_objective" in error

    def test_missing_character_persona(self):
        body = _valid_body()
        del body["character_persona"]
        error = _validate(body)
        assert "character_persona" in error

    def test_missing_scenario_context(self):
        body = _valid_body()
        del body["scenario_context"]
        error = _validate(body)
        assert "scenario_context" in error

    def test_missing_mission_key_phrases(self):
        body = _valid_body()
        del body["mission_key_phrases"]
        error = _validate(body)
        assert "mission_key_phrases" in error

    def test_empty_messages_array(self):
        body = _valid_body()
        body["messages"] = []
        error = _validate(body)
        assert "must not be empty" in error

    def test_invalid_message_role(self):
        body = _valid_body()
        body["messages"] = [{"role": "system", "content": "hi"}]
        error = _validate(body)
        assert "role" in error

    def test_message_missing_content(self):
        body = _valid_body()
        body["messages"] = [{"role": "user"}]
        error = _validate(body)
        assert "content" in error

    def test_empty_mission_objective(self):
        body = _valid_body()
        body["mission_objective"] = "   "
        error = _validate(body)
        assert "mission_objective" in error

    def test_empty_key_phrases_array(self):
        body = _valid_body()
        body["mission_key_phrases"] = []
        error = _validate(body)
        assert "mission_key_phrases" in error

    def test_key_phrase_empty_string(self):
        body = _valid_body()
        body["mission_key_phrases"] = ["valid", "  "]
        error = _validate(body)
        assert "mission_key_phrases" in error


# ---------------------------------------------------------------------------
# Handler - validation errors return 400
# ---------------------------------------------------------------------------

class TestHandlerValidation:
    def test_missing_field_returns_400(self):
        body = _valid_body()
        del body["messages"]
        event = _api_gw_event(body)
        result = lambda_handler(event, None)
        assert result["statusCode"] == 400
        response_body = json.loads(result["body"])
        assert "error" in response_body

    def test_invalid_json_body_returns_400(self):
        event = {"httpMethod": "POST", "body": "not json at all"}
        result = lambda_handler(event, None)
        assert result["statusCode"] == 400


# ---------------------------------------------------------------------------
# Handler - successful flow
# ---------------------------------------------------------------------------

class TestHandlerSuccess:
    @patch("handler.invoke_bedrock")
    def test_successful_response(self, mock_bedrock):
        mock_bedrock.return_value = "好啊！熱美祿一杯。仲要咩？"
        event = _api_gw_event(_valid_body())
        result = lambda_handler(event, None)

        assert result["statusCode"] == 200
        body = json.loads(result["body"])
        assert "reply" in body
        assert "mission_complete" in body
        assert body["reply"] == "好啊！熱美祿一杯。仲要咩？"
        assert isinstance(body["mission_complete"], bool)

    @patch("handler.invoke_bedrock")
    def test_mission_complete_when_all_phrases_covered(self, mock_bedrock):
        # The reply contains remaining key phrases to complete the mission
        mock_bedrock.return_value = "好，熱美祿同多士，即刻整！"
        body = _valid_body()
        # User already mentioned milo and toast in messages
        body["messages"] = [
            {"role": "user", "content": "我想要一杯熱美祿 milo"},
            {"role": "assistant", "content": "好啊！仲要咩？"},
            {"role": "user", "content": "同埋一份多士 toast"},
        ]
        event = _api_gw_event(body)
        result = lambda_handler(event, None)

        response_body = json.loads(result["body"])
        assert response_body["mission_complete"] is True


# ---------------------------------------------------------------------------
# Handler - Bedrock errors
# ---------------------------------------------------------------------------

class TestHandlerBedrockErrors:
    @patch("handler.invoke_bedrock")
    def test_bedrock_failure_returns_502(self, mock_bedrock):
        mock_bedrock.side_effect = RuntimeError("Model throttled")
        event = _api_gw_event(_valid_body())
        result = lambda_handler(event, None)

        assert result["statusCode"] == 502
        body = json.loads(result["body"])
        assert "error" in body
        assert "AI response generation failed" in body["error"]

    @patch("handler.invoke_bedrock")
    def test_bedrock_timeout_returns_504(self, mock_bedrock):
        mock_bedrock.side_effect = RuntimeError("Request timed out")
        event = _api_gw_event(_valid_body())
        result = lambda_handler(event, None)

        assert result["statusCode"] == 504
        body = json.loads(result["body"])
        assert "timed out" in body["error"]
