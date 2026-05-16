"""
High-level text generation service.
Combines prompt building and Bedrock invocation.
"""

from services.prompt_builder import build_prompt
from services.bedrock_client import invoke_nova
from config.settings import MAX_TOKENS, TEMPERATURE


def generate_scenario_text(
    dialect: str = "Cantonese",
    skill_level: str = "Beginner",
    preferred_language: str = "English",
    learning_support: str = "Standard Learning",
    learning_focus: str = "Kopitiam",
    reference_documents: str = "",
    max_tokens: int = MAX_TOKENS,
    temperature: float = TEMPERATURE,
) -> str:
    """
    Generate dialect learning content for a given scenario.
    Returns the model's text output as a plain string.
    """
    prompt = build_prompt(
        dialect=dialect,
        skill_level=skill_level,
        preferred_language=preferred_language,
        learning_support=learning_support,
        learning_focus=learning_focus,
        reference_documents=reference_documents,
    )
    return invoke_nova(prompt, max_tokens=max_tokens, temperature=temperature)
