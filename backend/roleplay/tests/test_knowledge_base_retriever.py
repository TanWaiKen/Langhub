"""
Unit tests for the Knowledge Base retriever service.
Validates fail-safe behavior: never raises, returns empty list on errors.
"""

import sys
import os
from unittest.mock import patch, MagicMock

import pytest

# Add lambda_deployment to path so imports work as they do in Lambda
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lambda_deployment"))

# Mock boto3 before importing the module
mock_boto3 = MagicMock()
sys.modules["boto3"] = mock_boto3
sys.modules["botocore"] = MagicMock()
sys.modules["botocore.config"] = MagicMock()


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _mock_retrieve_response(passages: list[str]) -> dict:
    """Build a mock Bedrock retrieve API response."""
    return {
        "retrievalResults": [
            {"content": {"text": p}} for p in passages
        ]
    }


# ---------------------------------------------------------------------------
# Tests: KNOWLEDGE_BASE_ID not configured
# ---------------------------------------------------------------------------

class TestKnowledgeBaseIdNotConfigured:
    @patch("config.settings.KNOWLEDGE_BASE_ID", "")
    def test_returns_empty_list_when_kb_id_empty(self):
        # Re-import to pick up the patched value
        import importlib
        import services.knowledge_base_retriever as mod
        importlib.reload(mod)

        result = mod.retrieve_passages("hello")
        assert result == []

    @patch("config.settings.KNOWLEDGE_BASE_ID", None)
    def test_returns_empty_list_when_kb_id_none(self):
        import importlib
        import services.knowledge_base_retriever as mod
        importlib.reload(mod)

        result = mod.retrieve_passages("hello")
        assert result == []


# ---------------------------------------------------------------------------
# Tests: Successful retrieval
# ---------------------------------------------------------------------------

class TestSuccessfulRetrieval:
    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    def test_returns_passages(self):
        import importlib
        import services.knowledge_base_retriever as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve.return_value = _mock_retrieve_response(
            ["passage one", "passage two", "passage three"]
        )
        mod._client = mock_client

        result = mod.retrieve_passages("test query")
        assert result == ["passage one", "passage two", "passage three"]

    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    def test_limits_to_max_results(self):
        import importlib
        import services.knowledge_base_retriever as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve.return_value = _mock_retrieve_response(
            ["p1", "p2", "p3", "p4", "p5"]
        )
        mod._client = mock_client

        result = mod.retrieve_passages("test query", max_results=2)
        assert len(result) == 2
        assert result == ["p1", "p2"]

    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    def test_truncates_passages_to_max_chars(self):
        import importlib
        import services.knowledge_base_retriever as mod
        importlib.reload(mod)

        long_passage = "x" * 2000
        mock_client = MagicMock()
        mock_client.retrieve.return_value = _mock_retrieve_response([long_passage])
        mod._client = mock_client

        result = mod.retrieve_passages("test query", max_chars=500)
        assert len(result) == 1
        assert len(result[0]) == 500

    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    def test_skips_empty_passages(self):
        import importlib
        import services.knowledge_base_retriever as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve.return_value = {
            "retrievalResults": [
                {"content": {"text": "valid passage"}},
                {"content": {"text": ""}},
                {"content": {"text": "another valid"}},
            ]
        }
        mod._client = mock_client

        result = mod.retrieve_passages("test query")
        assert result == ["valid passage", "another valid"]


# ---------------------------------------------------------------------------
# Tests: Error handling (fail-safe)
# ---------------------------------------------------------------------------

class TestErrorHandling:
    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    def test_returns_empty_list_on_api_exception(self):
        import importlib
        import services.knowledge_base_retriever as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve.side_effect = Exception("API timeout")
        mod._client = mock_client

        result = mod.retrieve_passages("test query")
        assert result == []

    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    def test_returns_empty_list_on_missing_retrieval_results(self):
        import importlib
        import services.knowledge_base_retriever as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve.return_value = {}
        mod._client = mock_client

        result = mod.retrieve_passages("test query")
        assert result == []

    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    def test_returns_empty_list_on_empty_results(self):
        import importlib
        import services.knowledge_base_retriever as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve.return_value = {"retrievalResults": []}
        mod._client = mock_client

        result = mod.retrieve_passages("test query")
        assert result == []


# ---------------------------------------------------------------------------
# Tests: API call parameters
# ---------------------------------------------------------------------------

class TestApiCallParameters:
    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    def test_calls_retrieve_with_correct_params(self):
        import importlib
        import services.knowledge_base_retriever as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve.return_value = _mock_retrieve_response(["p1"])
        mod._client = mock_client

        mod.retrieve_passages("my query", max_results=3)

        mock_client.retrieve.assert_called_once_with(
            knowledgeBaseId="kb-test-123",
            retrievalQuery={"text": "my query"},
            retrievalConfiguration={
                "vectorSearchConfiguration": {"numberOfResults": 3}
            },
        )
