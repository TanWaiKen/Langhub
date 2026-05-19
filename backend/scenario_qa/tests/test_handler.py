"""
Unit tests for the Scenario QA Lambda handler.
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

from handler import lambda_handler, _cors_headers, _parse_body


# ---------------------------------------------------------------------------
# Fixtures
# ---------------------------------------------------------------------------


def _valid_body():
    """Return a valid request body dict."""
    return {
        "question": "How do I say 'thank you' in Cantonese?",
        "scenario_context": "You are at a kopitiam ordering kopi.",
    }


def _api_gw_event(body=None, method: str = "POST") -> dict:
    """Wrap a body dict in an API Gateway proxy event."""
    event = {
        "httpMethod": method,
        "headers": {"Content-Type": "application/json"},
    }
    if body is not None:
        if isinstance(body, str):
            event["body"] = body
        else:
            event["body"] = json.dumps(body, ensure_ascii=False)
    else:
        event["body"] = None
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
    def test_options_returns_200_with_cors(self):
        event = _api_gw_event(method="OPTIONS")
        result = lambda_handler(event, None)
        assert result["statusCode"] == 200
        assert result["headers"]["Access-Control-Allow-Origin"] == "*"
        assert result["headers"]["Access-Control-Allow-Headers"] == "Content-Type"
        assert result["headers"]["Access-Control-Allow-Methods"] == "POST,OPTIONS"
        body = json.loads(result["body"])
        assert body == {}


# ---------------------------------------------------------------------------
# Request parsing
# ---------------------------------------------------------------------------


class TestParseBody:
    def test_parses_json_string_body(self):
        event = {"body": json.dumps({"question": "hello"})}
        assert _parse_body(event) == {"question": "hello"}

    def test_parses_dict_body(self):
        event = {"body": {"question": "hello"}}
        assert _parse_body(event) == {"question": "hello"}

    def test_invalid_json_returns_none(self):
        event = {"body": "not json at all"}
        assert _parse_body(event) is None

    def test_missing_body_returns_none(self):
        event = {}
        assert _parse_body(event) is None

    def test_none_body_returns_none(self):
        event = {"body": None}
        assert _parse_body(event) is None


# ---------------------------------------------------------------------------
# Validation errors (400)
# ---------------------------------------------------------------------------


class TestHandlerValidation:
    def test_invalid_json_body_returns_400(self):
        event = _api_gw_event("not json at all")
        result = lambda_handler(event, None)
        assert result["statusCode"] == 400
        body = json.loads(result["body"])
        assert body["error"] == "Request body could not be parsed"

    def test_missing_question_returns_400(self):
        event = _api_gw_event({"scenario_context": "some context"})
        result = lambda_handler(event, None)
        assert result["statusCode"] == 400
        body = json.loads(result["body"])
        assert "question must be between 1 and 1000 characters" in body["error"]

    def test_empty_question_returns_400(self):
        event = _api_gw_event({"question": ""})
        result = lambda_handler(event, None)
        assert result["statusCode"] == 400
        body = json.loads(result["body"])
        assert "question must be between 1 and 1000 characters" in body["error"]

    def test_whitespace_only_question_returns_400(self):
        event = _api_gw_event({"question": "   \t\n  "})
        result = lambda_handler(event, None)
        assert result["statusCode"] == 400
        body = json.loads(result["body"])
        assert "question must be between 1 and 1000 characters" in body["error"]

    def test_question_exceeds_1000_chars_returns_400(self):
        event = _api_gw_event({"question": "a" * 1001})
        result = lambda_handler(event, None)
        assert result["statusCode"] == 400
        body = json.loads(result["body"])
        assert "question must be between 1 and 1000 characters" in body["error"]

    def test_question_exactly_1000_chars_is_valid(self):
        """A question of exactly 1000 characters should pass validation."""
        with patch("handler.KNOWLEDGE_BASE_ID", "kb-123"):
            with patch("handler.retrieve_and_generate") as mock_rag:
                mock_rag.return_value = {"answer": "ok", "citations": []}
                event = _api_gw_event({"question": "a" * 1000})
                result = lambda_handler(event, None)
                assert result["statusCode"] == 200

    def test_non_string_question_returns_400(self):
        event = _api_gw_event({"question": 123})
        result = lambda_handler(event, None)
        assert result["statusCode"] == 400

    def test_null_body_returns_400(self):
        event = _api_gw_event(body=None)
        result = lambda_handler(event, None)
        assert result["statusCode"] == 400


# ---------------------------------------------------------------------------
# Configuration errors (500)
# ---------------------------------------------------------------------------


class TestHandlerConfiguration:
    def test_missing_knowledge_base_id_returns_500(self):
        with patch("handler.KNOWLEDGE_BASE_ID", ""):
            event = _api_gw_event(_valid_body())
            result = lambda_handler(event, None)
            assert result["statusCode"] == 500
            body = json.loads(result["body"])
            assert body["error"] == "Knowledge Base ID is not configured"

    def test_none_knowledge_base_id_returns_500(self):
        with patch("handler.KNOWLEDGE_BASE_ID", None):
            event = _api_gw_event(_valid_body())
            result = lambda_handler(event, None)
            assert result["statusCode"] == 500
            body = json.loads(result["body"])
            assert body["error"] == "Knowledge Base ID is not configured"


# ---------------------------------------------------------------------------
# Bedrock failure (502)
# ---------------------------------------------------------------------------


class TestHandlerBedrockErrors:
    @patch("handler.KNOWLEDGE_BASE_ID", "kb-123")
    @patch("handler.retrieve_and_generate")
    def test_bedrock_failure_returns_502(self, mock_rag):
        mock_rag.side_effect = RuntimeError("API timeout")
        event = _api_gw_event(_valid_body())
        result = lambda_handler(event, None)
        assert result["statusCode"] == 502
        body = json.loads(result["body"])
        assert body["error"] == "Knowledge base query failed"

    @patch("handler.KNOWLEDGE_BASE_ID", "kb-123")
    @patch("handler.retrieve_and_generate")
    def test_bedrock_runtime_error_returns_502(self, mock_rag):
        mock_rag.side_effect = RuntimeError("Connection refused")
        event = _api_gw_event(_valid_body())
        result = lambda_handler(event, None)
        assert result["statusCode"] == 502
        body = json.loads(result["body"])
        assert "Knowledge base query failed" in body["error"]


# ---------------------------------------------------------------------------
# Successful flow (200)
# ---------------------------------------------------------------------------


class TestHandlerSuccess:
    @patch("handler.KNOWLEDGE_BASE_ID", "kb-123")
    @patch("handler.retrieve_and_generate")
    def test_successful_response_with_citations(self, mock_rag):
        mock_rag.return_value = {
            "answer": "In Cantonese, 'thank you' is 唔該 (m̀h gōi).",
            "citations": [
                {
                    "source_uri": "s3://langhub-kb-docs/cantonese-basics.pdf",
                    "text_excerpt": "唔該 is used when thanking someone for a service.",
                }
            ],
        }
        event = _api_gw_event(_valid_body())
        result = lambda_handler(event, None)

        assert result["statusCode"] == 200
        body = json.loads(result["body"])
        assert body["answer"] == "In Cantonese, 'thank you' is 唔該 (m̀h gōi)."
        assert len(body["citations"]) == 1
        assert body["citations"][0]["source_uri"] == "s3://langhub-kb-docs/cantonese-basics.pdf"
        assert body["citations"][0]["text_excerpt"] == "唔該 is used when thanking someone for a service."

    @patch("handler.KNOWLEDGE_BASE_ID", "kb-123")
    @patch("handler.retrieve_and_generate")
    def test_successful_response_without_citations(self, mock_rag):
        mock_rag.return_value = {
            "answer": "I don't have specific information about that.",
            "citations": [],
        }
        event = _api_gw_event({"question": "What is the weather?"})
        result = lambda_handler(event, None)

        assert result["statusCode"] == 200
        body = json.loads(result["body"])
        assert body["answer"] == "I don't have specific information about that."
        assert body["citations"] == []

    @patch("handler.KNOWLEDGE_BASE_ID", "kb-123")
    @patch("handler.retrieve_and_generate")
    def test_passes_question_and_context_to_client(self, mock_rag):
        mock_rag.return_value = {"answer": "test", "citations": []}
        body = {
            "question": "How do I order kopi?",
            "scenario_context": "You are at a kopitiam.",
        }
        event = _api_gw_event(body)
        lambda_handler(event, None)

        mock_rag.assert_called_once_with(
            question="How do I order kopi?",
            scenario_context="You are at a kopitiam.",
        )

    @patch("handler.KNOWLEDGE_BASE_ID", "kb-123")
    @patch("handler.retrieve_and_generate")
    def test_passes_none_context_when_not_provided(self, mock_rag):
        mock_rag.return_value = {"answer": "test", "citations": []}
        event = _api_gw_event({"question": "Hello?"})
        lambda_handler(event, None)

        mock_rag.assert_called_once_with(
            question="Hello?",
            scenario_context=None,
        )

    @patch("handler.KNOWLEDGE_BASE_ID", "kb-123")
    @patch("handler.retrieve_and_generate")
    def test_cors_headers_on_success(self, mock_rag):
        mock_rag.return_value = {"answer": "ok", "citations": []}
        event = _api_gw_event(_valid_body())
        result = lambda_handler(event, None)

        assert result["headers"]["Access-Control-Allow-Origin"] == "*"
        assert result["headers"]["Access-Control-Allow-Headers"] == "Content-Type"
        assert result["headers"]["Access-Control-Allow-Methods"] == "POST,OPTIONS"

    @patch("handler.KNOWLEDGE_BASE_ID", "kb-123")
    @patch("handler.retrieve_and_generate")
    def test_cors_headers_on_error(self, mock_rag):
        """CORS headers should be present even on error responses."""
        event = _api_gw_event({"question": ""})
        result = lambda_handler(event, None)

        assert result["headers"]["Access-Control-Allow-Origin"] == "*"
        assert result["headers"]["Access-Control-Allow-Headers"] == "Content-Type"
        assert result["headers"]["Access-Control-Allow-Methods"] == "POST,OPTIONS"

    @patch("handler.KNOWLEDGE_BASE_ID", "kb-123")
    @patch("handler.retrieve_and_generate")
    def test_empty_scenario_context_treated_as_none(self, mock_rag):
        mock_rag.return_value = {"answer": "test", "citations": []}
        event = _api_gw_event({"question": "Hello?", "scenario_context": ""})
        lambda_handler(event, None)

        mock_rag.assert_called_once_with(
            question="Hello?",
            scenario_context=None,
        )
