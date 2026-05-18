"""
High-level text generation service.
Combines prompt building and Bedrock invocation.
"""

from services.prompt_builder import build_prompt
from services.bedrock_client import invoke_nova, invoke_nova_multimodal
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
    image_base64: str | None = None,
    image_mime_type: str | None = None,
) -> str:
    """
    Generate dialect learning content for a given scenario.
    Returns the model's text output as a plain string.

    When image_base64 is provided, uses multimodal invocation to send
    both the text prompt and the image to the model.
    """
    prompt = build_prompt(
        dialect=dialect,
        skill_level=skill_level,
        preferred_language=preferred_language,
        learning_support=learning_support,
        learning_focus=learning_focus,
        reference_documents=reference_documents,
    )

    if image_base64:
        return invoke_nova_multimodal(
            prompt,
            image_base64=image_base64,
            image_mime_type=image_mime_type,
            max_tokens=max_tokens,
            temperature=temperature,
        )

    return invoke_nova(prompt, max_tokens=max_tokens, temperature=temperature)
