"""
Unit tests for the Knowledge Base client service.
Validates retrieve_and_generate behavior: response parsing, citation mapping,
and RuntimeError on failure.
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

def _mock_bedrock_response(answer_text: str, citations: list[dict] | None = None) -> dict:
    """Build a mock Bedrock retrieve_and_generate API response."""
    response = {
        "output": {"text": answer_text},
        "citations": citations or [],
    }
    return response


def _make_citation_group(refs: list[tuple[str, str]]) -> dict:
    """Build a citation group with retrieved references.

    Args:
        refs: List of (source_uri, text_excerpt) tuples.
    """
    return {
        "retrievedReferences": [
            {
                "location": {
                    "s3Location": {"uri": uri},
                },
                "content": {"text": text},
            }
            for uri, text in refs
        ]
    }


# ---------------------------------------------------------------------------
# Tests: Successful response parsing
# ---------------------------------------------------------------------------

class TestSuccessfulResponse:
    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    @patch("config.settings.KB_MODEL_ARN", "arn:aws:bedrock:us-east-1::foundation-model/amazon.nova-pro-v1:0")
    def test_returns_answer_and_empty_citations(self):
        import importlib
        import services.knowledge_base_client as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve_and_generate.return_value = _mock_bedrock_response(
            "The answer is 42."
        )
        mod._client = mock_client

        result = mod.retrieve_and_generate("What is the answer?")
        assert result["answer"] == "The answer is 42."
        assert result["citations"] == []

    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    @patch("config.settings.KB_MODEL_ARN", "arn:aws:bedrock:us-east-1::foundation-model/amazon.nova-pro-v1:0")
    def test_returns_answer_with_citations(self):
        import importlib
        import services.knowledge_base_client as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve_and_generate.return_value = _mock_bedrock_response(
            "唔該 means thank you.",
            citations=[
                _make_citation_group([
                    ("s3://bucket/doc1.pdf", "唔該 is used for services"),
                    ("s3://bucket/doc2.pdf", "Cantonese politeness forms"),
                ])
            ],
        )
        mod._client = mock_client

        result = mod.retrieve_and_generate("How do I say thank you?")
        assert result["answer"] == "唔該 means thank you."
        assert len(result["citations"]) == 2
        assert result["citations"][0] == {
            "source_uri": "s3://bucket/doc1.pdf",
            "text_excerpt": "唔該 is used for services",
        }
        assert result["citations"][1] == {
            "source_uri": "s3://bucket/doc2.pdf",
            "text_excerpt": "Cantonese politeness forms",
        }

    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    @patch("config.settings.KB_MODEL_ARN", "arn:aws:bedrock:us-east-1::foundation-model/amazon.nova-pro-v1:0")
    def test_handles_multiple_citation_groups(self):
        import importlib
        import services.knowledge_base_client as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve_and_generate.return_value = _mock_bedrock_response(
            "Combined answer.",
            citations=[
                _make_citation_group([("s3://bucket/a.pdf", "excerpt A")]),
                _make_citation_group([("s3://bucket/b.pdf", "excerpt B")]),
            ],
        )
        mod._client = mock_client

        result = mod.retrieve_and_generate("question")
        assert len(result["citations"]) == 2
        assert result["citations"][0]["source_uri"] == "s3://bucket/a.pdf"
        assert result["citations"][1]["source_uri"] == "s3://bucket/b.pdf"

    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    @patch("config.settings.KB_MODEL_ARN", "arn:aws:bedrock:us-east-1::foundation-model/amazon.nova-pro-v1:0")
    def test_handles_empty_output(self):
        import importlib
        import services.knowledge_base_client as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve_and_generate.return_value = {"output": {}, "citations": []}
        mod._client = mock_client

        result = mod.retrieve_and_generate("question")
        assert result["answer"] == ""
        assert result["citations"] == []


# ---------------------------------------------------------------------------
# Tests: Scenario context handling
# ---------------------------------------------------------------------------

class TestScenarioContext:
    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    @patch("config.settings.KB_MODEL_ARN", "arn:aws:bedrock:us-east-1::foundation-model/amazon.nova-pro-v1:0")
    def test_includes_scenario_context_in_input(self):
        import importlib
        import services.knowledge_base_client as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve_and_generate.return_value = _mock_bedrock_response("answer")
        mod._client = mock_client

        mod.retrieve_and_generate("What is kopi?", scenario_context="You are at a kopitiam.")

        call_kwargs = mock_client.retrieve_and_generate.call_args[1]
        input_text = call_kwargs["input"]["text"]
        assert "You are at a kopitiam." in input_text
        assert "What is kopi?" in input_text

    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    @patch("config.settings.KB_MODEL_ARN", "arn:aws:bedrock:us-east-1::foundation-model/amazon.nova-pro-v1:0")
    def test_no_context_uses_question_only(self):
        import importlib
        import services.knowledge_base_client as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve_and_generate.return_value = _mock_bedrock_response("answer")
        mod._client = mock_client

        mod.retrieve_and_generate("What is kopi?")

        call_kwargs = mock_client.retrieve_and_generate.call_args[1]
        input_text = call_kwargs["input"]["text"]
        assert input_text == "What is kopi?"


# ---------------------------------------------------------------------------
# Tests: Error handling (raises RuntimeError)
# ---------------------------------------------------------------------------

class TestErrorHandling:
    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    @patch("config.settings.KB_MODEL_ARN", "arn:aws:bedrock:us-east-1::foundation-model/amazon.nova-pro-v1:0")
    def test_raises_runtime_error_on_api_exception(self):
        import importlib
        import services.knowledge_base_client as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve_and_generate.side_effect = Exception("Connection timeout")
        mod._client = mock_client

        with pytest.raises(RuntimeError, match="Knowledge base query failed"):
            mod.retrieve_and_generate("test question")

    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    @patch("config.settings.KB_MODEL_ARN", "arn:aws:bedrock:us-east-1::foundation-model/amazon.nova-pro-v1:0")
    def test_runtime_error_preserves_original_exception(self):
        import importlib
        import services.knowledge_base_client as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        original_error = ValueError("Bad request")
        mock_client.retrieve_and_generate.side_effect = original_error
        mod._client = mock_client

        with pytest.raises(RuntimeError) as exc_info:
            mod.retrieve_and_generate("test question")

        assert exc_info.value.__cause__ is original_error


# ---------------------------------------------------------------------------
# Tests: API call parameters
# ---------------------------------------------------------------------------

class TestApiCallParameters:
    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-456")
    @patch("config.settings.KB_MODEL_ARN", "arn:aws:bedrock:us-east-1::foundation-model/test-model")
    def test_calls_with_correct_knowledge_base_config(self):
        import importlib
        import services.knowledge_base_client as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve_and_generate.return_value = _mock_bedrock_response("answer")
        mod._client = mock_client

        mod.retrieve_and_generate("test question")

        call_kwargs = mock_client.retrieve_and_generate.call_args[1]
        kb_config = call_kwargs["retrieveAndGenerateConfiguration"]["knowledgeBaseConfiguration"]
        assert kb_config["knowledgeBaseId"] == "kb-test-456"
        assert kb_config["modelArn"] == "arn:aws:bedrock:us-east-1::foundation-model/test-model"

    @patch("config.settings.KNOWLEDGE_BASE_ID", "kb-test-123")
    @patch("config.settings.KB_MODEL_ARN", "arn:aws:bedrock:us-east-1::foundation-model/amazon.nova-pro-v1:0")
    def test_configuration_type_is_knowledge_base(self):
        import importlib
        import services.knowledge_base_client as mod
        importlib.reload(mod)

        mock_client = MagicMock()
        mock_client.retrieve_and_generate.return_value = _mock_bedrock_response("answer")
        mod._client = mock_client

        mod.retrieve_and_generate("test question")

        call_kwargs = mock_client.retrieve_and_generate.call_args[1]
        assert call_kwargs["retrieveAndGenerateConfiguration"]["type"] == "KNOWLEDGE_BASE"
