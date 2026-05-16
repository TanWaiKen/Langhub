"""
High-level quiz generation service.
Combines prompt building and Bedrock invocation.
"""

import json
import re
from services.prompt_builder import build_batch_prompt
from services.bedrock_client import invoke_nova
from config.settings import MAX_TOKENS, TEMPERATURE, NUM_QUESTIONS


def _extract_json_array(raw: str) -> list:
    """
    Parse the model's raw text into a Python list.
    Handles optional markdown code fences as a safety net.

    Raises:
        ValueError: If no valid JSON array can be extracted.
    """
    text = raw.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    text = text.strip()

    start = text.find("[")
    end = text.rfind("]")
    if start == -1 or end == -1:
        raise ValueError(
            f"Model did not return a JSON array. Raw output:\n{raw[:500]}"
        )

    try:
        questions = json.loads(text[start : end + 1])
    except json.JSONDecodeError as exc:
        raise ValueError(
            f"Failed to parse JSON: {exc}\nRaw:\n{text[start:end+1][:500]}"
        ) from exc

    if not isinstance(questions, list):
        raise ValueError("Parsed JSON is not a list.")

    return questions


def generate_quiz(
    scenario_text: str,
    dialect: str = "Cantonese",
    skill_level: str = "Beginner",
    preferred_language: str = "English",
    learning_focus: str = "Kopitiam",
    num_questions: int = NUM_QUESTIONS,
    reference_documents: str = "",
    max_tokens: int = MAX_TOKENS,
    temperature: float = TEMPERATURE,
) -> list:
    """
    Generate a comprehension quiz from a scenario_text result.
    Returns a list of question dicts.

    Raises:
        RuntimeError: On Bedrock API failure.
        ValueError:   If the model response cannot be parsed as JSON.
    """
    prompt = build_batch_prompt(
        scenario_text=scenario_text,
        dialect=dialect,
        skill_level=skill_level,
        preferred_language=preferred_language,
        learning_focus=learning_focus,
        num_questions=num_questions,
        reference_documents=reference_documents,
    )

    raw = invoke_nova(prompt, max_tokens=max_tokens, temperature=temperature)
    return _extract_json_array(raw)
