"""
Builds the etiquette prompt, calls Bedrock and parses the result into the
section shape the frontend renders: {title, level, doText, dontText}.
"""

import json
import re

from services.bedrock_client import invoke_nova
from config.settings import MAX_SCENARIO_CHARS, MAX_TOKENS, NUM_SECTIONS, TEMPERATURE

LANGUAGE_GUIDANCE = {
    "English": "Write every field in English. Chinese characters may appear only for quoted dialect phrases, followed by romanization.",
    "Chinese": "Write every field in Chinese (Traditional characters for Cantonese, Simplified for Mandarin), with romanization for dialect phrases.",
    "Bilingual": "Write each field in English followed by a Chinese translation in brackets.",
}

SUPPORT_GUIDANCE = {
    "ADHD Support": "Keep each field to one short, direct sentence.",
    "Dyslexia Support": "Use short, simple sentences and plain words.",
    "Step by Step Processing": "Phrase each tip as one concrete action.",
}


def build_prompt(
    dialect: str,
    skill_level: str,
    preferred_language: str,
    learning_focus: str,
    learning_support_needs: str,
    scenario_text: str = "",
) -> str:
    scenario_text = scenario_text.strip()[:MAX_SCENARIO_CHARS]
    scenario_block = (
        f"\nThe learner has just studied this scenario — make the advice fit it:\n<scenario>\n{scenario_text}\n</scenario>\n"
        if scenario_text
        else ""
    )
    language_rule = LANGUAGE_GUIDANCE.get(preferred_language, LANGUAGE_GUIDANCE["English"])
    support_rule = SUPPORT_GUIDANCE.get(learning_support_needs, "Keep each field to one or two sentences.")

    return f"""You are an expert on the culture of Malaysian Chinese communities.
Write a cultural etiquette guide for a {skill_level} learner of {dialect} who is about to use it in this situation: "{learning_focus}".
The setting is Malaysia (Malaysian Chinese community — not Hong Kong, Taiwan or mainland China).
{scenario_block}
Give exactly {NUM_SECTIONS} etiquette topics that matter most in this situation, such as greetings and forms of address,
politeness phrases, showing respect to elders, food and drink customs, gifts and money, taboos, or code-switching
between {dialect}, Malay and English. Prefer specific, practical advice over generic advice, and mention the
{dialect} phrase to use where one helps.

For each topic provide:
- "title": a short topic name (2-5 words)
- "do": one thing the learner should do, phrased positively
- "dont": a real mistake to avoid, describing the wrong behaviour itself (start with "Don't" or "Avoid").
  It must not be a disguised "do" — never write "Don't forget to..." or "Avoid not...".

{language_rule}
{support_rule}

Return ONLY a JSON array, no markdown fences and no other text:
[{{"title": "...", "do": "...", "dont": "..."}}]"""


def parse_sections(raw: str) -> list[dict]:
    """
    Parse the model's JSON array into frontend sections.

    Raises:
        ValueError: if no usable sections can be extracted.
    """
    text = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw.strip())
    start, end = text.find("["), text.rfind("]")
    if start == -1 or end == -1:
        raise ValueError(f"Model did not return a JSON array: {raw[:300]}")

    try:
        items = json.loads(text[start : end + 1])
    except json.JSONDecodeError as exc:
        raise ValueError(f"Failed to parse model JSON: {exc}") from exc

    sections = []
    for item in items if isinstance(items, list) else []:
        if not isinstance(item, dict):
            continue
        title, do, dont = (str(item.get(k, "")).strip() for k in ("title", "do", "dont"))
        if title and do and dont:
            sections.append({
                "title": title,
                "level": f"Level {len(sections) + 1}",
                "doText": do,
                "dontText": dont,
            })

    if not sections:
        raise ValueError("Model returned no complete etiquette sections.")
    return sections[:NUM_SECTIONS]


def generate_etiquette(
    dialect: str,
    skill_level: str,
    preferred_language: str,
    learning_focus: str,
    learning_support_needs: str,
    scenario_text: str = "",
) -> list[dict]:
    """
    Raises:
        RuntimeError: on Bedrock API failure.
        ValueError:   if the model response cannot be parsed.
    """
    prompt = build_prompt(
        dialect=dialect,
        skill_level=skill_level,
        preferred_language=preferred_language,
        learning_focus=learning_focus,
        learning_support_needs=learning_support_needs,
        scenario_text=scenario_text,
    )
    return parse_sections(invoke_nova(prompt, max_tokens=MAX_TOKENS, temperature=TEMPERATURE))
