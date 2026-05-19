"""Step 1: Podcast Concept Generation (Lambda version)"""

import os
import boto3

REGION   = os.environ.get("AWS_REGION_NAME", "us-east-1")
MODEL_ID = os.environ.get("BEDROCK_MODEL_ID", "apac.amazon.nova-lite-v1:0")

SKILL_GUIDANCE = {
    "beginner":     "Use simple, everyday vocabulary and short sentences. Avoid idioms and slang.",
    "intermediate": "Use natural conversational vocabulary. Mix simple and moderately complex sentences.",
    "advanced":     "Use rich, authentic vocabulary including idioms, slang, and cultural nuances.",
}


def _invoke_bedrock(prompt: str, temperature: float = 0.7, max_tokens: int = 2048) -> str:
    client = boto3.client("bedrock-runtime", region_name=REGION)
    response = client.converse(
        modelId=MODEL_ID,
        messages=[{"role": "user", "content": [{"text": prompt}]}],
        inferenceConfig={"maxTokens": max_tokens, "temperature": temperature},
    )
    return response["output"]["message"]["content"][0]["text"]


def enhance_podcast_content(
    dialect: str = "Cantonese",
    learning_focus: str = "kopitiam culture",
    skill_level: str = "beginner",
) -> str:
    skill_guide = SKILL_GUIDANCE.get(skill_level, SKILL_GUIDANCE["intermediate"])

    prompt = f"""
    You are creating a dialect immersion podcast episode for a language learning app.
    This is NOT a language lesson — it is a natural, engaging podcast conversation
    that immerses the listener in authentic {dialect} speech.

    Dialect to learn: {dialect}
    Scenario / Learning Focus: {learning_focus}
    Learner skill level: {skill_level} — {skill_guide}
    Cultural context: Malaysia (Malaysian Chinese community — NOT Hong Kong, Taiwan, or mainland China)

    Create a podcast concept and outline that:
    1. Is set entirely within the scenario: "{learning_focus}" as experienced in Malaysia.
    2. Reflects Malaysian Chinese culture, local customs, and Malaysian expressions — not Hong Kong or Taiwan.
    3. Feels like a real, natural conversation between two Malaysian friends — not a classroom lesson.
    4. Naturally uses vocabulary and expressions relevant to "{learning_focus}" in the Malaysian context.
    5. Matches the {skill_level} level: {skill_guide}
    6. Has a warm, engaging tone.
    7. Includes: a brief introduction, 2-3 main discussion segments about the scenario, and a conclusion.

    The concept MUST be written in {dialect}.
    Keep it concise but detailed enough to generate a full podcast script from.
    """

    print(f"Step 1: [{dialect}] [{learning_focus}] [{skill_level}]")
    return _invoke_bedrock(prompt, temperature=0.7).strip()
