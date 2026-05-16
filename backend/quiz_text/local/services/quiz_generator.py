"""
High-level quiz generation service.
Calls the model and parses the JSON response.
"""

import json
import re
from services.prompt_builder import build_batch_prompt
from services.bedrock_client import invoke_nova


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
    num_questions: int = 3,
    reference_documents: str = "",
    max_tokens: int = 4096,
    temperature: float = 0.5,
) -> list:
    """
    Generate a comprehension quiz from a scenario_text result.

    Each question has:
      - scenario_description: 2-3 sentence situational context
      - question: "How would you respond appropriately in <dialect>?"
      - options: A, B, C — each with phrase, translation, tone, appropriateness
      - correct_answer: "A", "B", or "C"
      - explanation: cultural + linguistic reasoning

    Args:
        scenario_text:       Markdown text from scenario_text generation.
        dialect:             Target dialect.
        skill_level:         Learner's proficiency level.
        preferred_language:  Language for all explanatory text.
        learning_focus:      Scenario context label.
        num_questions:       Number of questions to generate (default 3).
        reference_documents: Optional extra reference material.
        max_tokens:          Max tokens (higher needed for multiple questions).
        temperature:         Sampling temperature (0.5 balances creativity + consistency).

    Returns:
        A list of question dicts.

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
