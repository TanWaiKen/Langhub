"""
Unit tests for the Cultural Etiquette Lambda (handler + response parsing).
Run from backend/cultural_etiquette:  python -m pytest tests
"""

import json
import os
import sys
from unittest.mock import MagicMock, patch

import pytest

# Add lambda_deployment to path so imports work as they do in Lambda
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lambda_deployment"))

# Mock boto3 before importing (not needed for these tests)
sys.modules["boto3"] = MagicMock()

from handler import lambda_handler  # noqa: E402
from services.etiquette_generator import build_prompt, parse_sections  # noqa: E402


def _item(i: int) -> dict:
    return {"title": f"Topic {i}", "do": f"Do thing {i}", "dont": f"Don't do thing {i}"}


class TestParseSections:
    def test_maps_fields_to_frontend_shape(self):
        sections = parse_sections(json.dumps([_item(1)]))
        assert sections == [{"title": "Topic 1", "level": "Level 1", "doText": "Do thing 1", "dontText": "Don't do thing 1"}]

    def test_strips_markdown_fences_and_surrounding_text(self):
        raw = "Here you go:\n```json\n" + json.dumps([_item(1), _item(2)]) + "\n```"
        assert [s["title"] for s in parse_sections(raw)] == ["Topic 1", "Topic 2"]

    def test_caps_at_four_sections(self):
        sections = parse_sections(json.dumps([_item(i) for i in range(6)]))
        assert len(sections) == 4
        assert sections[-1]["level"] == "Level 4"

    def test_skips_incomplete_items_and_renumbers(self):
        raw = json.dumps([{"title": "No dont", "do": "x"}, "not an object", _item(2)])
        sections = parse_sections(raw)
        assert [(s["title"], s["level"]) for s in sections] == [("Topic 2", "Level 1")]

    def test_raises_without_array(self):
        with pytest.raises(ValueError):
            parse_sections("Sorry, I cannot help with that.")

    def test_raises_when_nothing_usable(self):
        with pytest.raises(ValueError):
            parse_sections("[{}]")


class TestBuildPrompt:
    def test_includes_context_and_truncates_scenario(self):
        prompt = build_prompt("Hokkien", "Advanced", "Bilingual", "Chinese New Year", "ADHD Support", "x" * 10_000)
        assert "Hokkien" in prompt and "Chinese New Year" in prompt
        assert "x" * 6000 in prompt and "x" * 6001 not in prompt

    def test_omits_scenario_block_when_empty(self):
        assert "<scenario>" not in build_prompt("Cantonese", "Beginner", "English", "Kopitiam", "Standard Learning")


class TestHandler:
    def _call(self, body: dict) -> dict:
        return lambda_handler({"body": json.dumps(body)}, None)

    @patch("handler.generate_etiquette")
    def test_success_returns_sections(self, mock_generate):
        mock_generate.return_value = [{"title": "T", "level": "Level 1", "doText": "d", "dontText": "n"}]
        result = self._call({"dialect": "Teochew", "learning_focus": "Hawker centre"})
        assert result["statusCode"] == 200
        assert json.loads(result["body"]) == {"dialect": "Teochew", "sections": mock_generate.return_value}
        assert mock_generate.call_args.kwargs["learning_focus"] == "Hawker centre"

    @patch("handler.generate_etiquette")
    def test_unsupported_dialect_is_400(self, mock_generate):
        result = self._call({"dialect": "Klingon"})
        assert result["statusCode"] == 400
        mock_generate.assert_not_called()

    @patch("handler.generate_etiquette")
    def test_generation_failure_is_502(self, mock_generate):
        mock_generate.side_effect = ValueError("bad JSON")
        assert self._call({"dialect": "Cantonese"})["statusCode"] == 502

    @patch("handler.generate_etiquette")
    def test_function_url_preflight_skips_generation(self, mock_generate):
        result = lambda_handler({"requestContext": {"http": {"method": "OPTIONS"}}}, None)
        assert result["statusCode"] == 200
        assert result["headers"]["Access-Control-Allow-Origin"] == "*"
        mock_generate.assert_not_called()
