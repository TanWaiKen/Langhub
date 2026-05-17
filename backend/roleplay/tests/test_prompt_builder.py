"""
Unit tests for the prompt builder and mission evaluator.
"""

import sys
import os

# Add the lambda_deployment directory to the path so we can import services
sys.path.insert(
    0, os.path.join(os.path.dirname(__file__), "..", "lambda_deployment")
)

from services.prompt_builder import build_system_prompt, evaluate_mission


class TestBuildSystemPrompt:
    """Tests for build_system_prompt function."""

    def test_includes_character_persona(self):
        persona = "You are a friendly Kopitiam Uncle"
        result = build_system_prompt(
            character_persona=persona,
            scenario_context="A busy kopitiam",
            mission_objective="Order food",
            mission_key_phrases=["美祿"],
        )
        assert persona in result

    def test_includes_scenario_context(self):
        context = "A busy morning kopitiam in Penang"
        result = build_system_prompt(
            character_persona="Uncle",
            scenario_context=context,
            mission_objective="Order food",
            mission_key_phrases=["美祿"],
        )
        assert context in result

    def test_includes_mission_objective(self):
        objective = "Order a hot Milo and Toast in Cantonese"
        result = build_system_prompt(
            character_persona="Uncle",
            scenario_context="Kopitiam",
            mission_objective=objective,
            mission_key_phrases=["美祿"],
        )
        assert objective in result

    def test_includes_key_phrases(self):
        phrases = ["美祿", "熱", "多士"]
        result = build_system_prompt(
            character_persona="Uncle",
            scenario_context="Kopitiam",
            mission_objective="Order food",
            mission_key_phrases=phrases,
        )
        for phrase in phrases:
            assert phrase in result

    def test_instructs_cantonese_response(self):
        result = build_system_prompt(
            character_persona="Uncle",
            scenario_context="Kopitiam",
            mission_objective="Order food",
            mission_key_phrases=["美祿"],
        )
        assert "Cantonese" in result

    def test_instructs_english_translations_in_parentheses(self):
        result = build_system_prompt(
            character_persona="Uncle",
            scenario_context="Kopitiam",
            mission_objective="Order food",
            mission_key_phrases=["美祿"],
        )
        assert "English translations" in result
        assert "parentheses" in result

    def test_instructs_under_100_characters(self):
        result = build_system_prompt(
            character_persona="Uncle",
            scenario_context="Kopitiam",
            mission_objective="Order food",
            mission_key_phrases=["美祿"],
        )
        assert "100" in result

    def test_instructs_stay_in_character(self):
        result = build_system_prompt(
            character_persona="Uncle",
            scenario_context="Kopitiam",
            mission_objective="Order food",
            mission_key_phrases=["美祿"],
        )
        assert "character" in result.lower()

    def test_empty_key_phrases_list(self):
        result = build_system_prompt(
            character_persona="Uncle",
            scenario_context="Kopitiam",
            mission_objective="Order food",
            mission_key_phrases=[],
        )
        # Should still produce a valid prompt
        assert "Cantonese" in result


class TestEvaluateMission:
    """Tests for evaluate_mission function."""

    def test_all_phrases_present_returns_true(self):
        messages = [
            {"role": "user", "content": "我想要一杯熱美祿"},
            {"role": "user", "content": "同埋一份多士"},
        ]
        key_phrases = ["美祿", "熱", "多士"]
        assert evaluate_mission(messages, key_phrases) is True

    def test_missing_phrase_returns_false(self):
        messages = [
            {"role": "user", "content": "我想要一杯熱美祿"},
        ]
        key_phrases = ["美祿", "熱", "多士"]
        assert evaluate_mission(messages, key_phrases) is False

    def test_case_insensitive_matching(self):
        messages = [
            {"role": "user", "content": "I want MILO please"},
            {"role": "user", "content": "and some TOAST"},
        ]
        key_phrases = ["milo", "toast"]
        assert evaluate_mission(messages, key_phrases) is True

    def test_case_insensitive_phrases_uppercase(self):
        messages = [
            {"role": "user", "content": "i want milo please"},
        ]
        key_phrases = ["MILO"]
        assert evaluate_mission(messages, key_phrases) is True

    def test_empty_key_phrases_returns_true(self):
        messages = [{"role": "user", "content": "hello"}]
        assert evaluate_mission(messages, []) is True

    def test_empty_messages_returns_false(self):
        key_phrases = ["美祿", "多士"]
        assert evaluate_mission([], key_phrases) is False

    def test_phrases_across_multiple_messages(self):
        messages = [
            {"role": "user", "content": "我要美祿"},
            {"role": "assistant", "content": "好啊"},
            {"role": "user", "content": "仲要多士"},
        ]
        key_phrases = ["美祿", "多士"]
        assert evaluate_mission(messages, key_phrases) is True

    def test_phrases_in_assistant_messages_count(self):
        messages = [
            {"role": "user", "content": "hello"},
            {"role": "assistant", "content": "你要美祿定多士？"},
        ]
        key_phrases = ["美祿", "多士"]
        assert evaluate_mission(messages, key_phrases) is True

    def test_partial_match_returns_false(self):
        messages = [
            {"role": "user", "content": "美祿"},
        ]
        key_phrases = ["美祿", "多士", "熱"]
        assert evaluate_mission(messages, key_phrases) is False

    def test_message_without_content_key(self):
        messages = [
            {"role": "user"},
            {"role": "user", "content": "美祿 多士"},
        ]
        key_phrases = ["美祿", "多士"]
        assert evaluate_mission(messages, key_phrases) is True
