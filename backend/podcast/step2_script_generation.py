"""Step 2: Podcast Script Generation (Lambda version)"""

import os
import json
import boto3

REGION   = os.environ.get("AWS_REGION_NAME", "us-east-1")
MODEL_ID = os.environ.get("BEDROCK_MODEL_ID", "apac.amazon.nova-lite-v1:0")

SKILL_GUIDANCE = {
    "beginner":     "Use simple, everyday vocabulary and short sentences. Avoid idioms and slang.",
    "intermediate": "Use natural conversational vocabulary. Mix simple and moderately complex sentences.",
    "advanced":     "Use rich, authentic vocabulary including idioms, slang, and cultural nuances.",
}


def _invoke_bedrock(prompt: str, temperature: float = 0.8, max_tokens: int = 4096) -> str:
    client = boto3.client("bedrock-runtime", region_name=REGION)
    response = client.converse(
        modelId=MODEL_ID,
        messages=[{"role": "user", "content": [{"text": prompt}]}],
        inferenceConfig={"maxTokens": max_tokens, "temperature": temperature},
    )
    return response["output"]["message"]["content"][0]["text"]


def _parse_json(text: str) -> list:
    content = text.strip()
    for fence in ["```json", "```"]:
        if content.startswith(fence):
            content = content[len(fence):]
    if content.endswith("```"):
        content = content[:-3]
    return json.loads(content.strip())


def _annotate_with_translations(script: list[dict], dialect: str) -> list[dict]:
    """
    Add a 'script_display' field to each segment.
    Format: each sentence annotated inline with English translation in brackets.
    e.g. "你好吗？(How are you?) 你吃了吗？(Have you eaten?)"

    The 'script' field is left untouched for Polly TTS.
    """
    # Build a compact input so we use one Bedrock call for the whole script
    lines = []
    for i, seg in enumerate(script):
        lines.append(f"{i}|{seg['script']}")

    prompt = f"""
You are a {dialect} language learning assistant.

For each line below, rewrite the text so that EVERY sentence or phrase has its English
translation placed immediately after it in round brackets.

Rules:
- Keep the original {dialect} characters exactly as-is.
- After each sentence/phrase, add (English translation) in round brackets.
- Do NOT translate the whole line at the end — annotate sentence by sentence.
- Do NOT add any extra commentary, notes, or formatting.
- Return ONLY the same numbered lines in the same order, one per line.
- Format: INDEX|annotated text

Example input:
0|你好吗？你吃了吗？
Example output:
0|你好吗？(How are you?) 你吃了吗？(Have you eaten?)

Lines to annotate:
{chr(10).join(lines)}
"""

    print("Step 2b: Annotating script with translations...")
    raw = _invoke_bedrock(prompt, temperature=0.2, max_tokens=4096)

    # Parse the numbered lines back
    annotated = {}
    for line in raw.strip().splitlines():
        line = line.strip()
        if "|" in line:
            idx_str, _, text = line.partition("|")
            try:
                annotated[int(idx_str.strip())] = text.strip()
            except ValueError:
                pass

    # Inject script_display into each segment
    for i, seg in enumerate(script):
        seg["script_display"] = annotated.get(i, seg["script"])

    return script


def generate_podcast_script(
    podcast_concept: str,
    dialect: str = "Cantonese",
    learning_focus: str = "kopitiam culture",
    skill_level: str = "beginner",
) -> list[dict]:
    skill_guide = SKILL_GUIDANCE.get(skill_level, SKILL_GUIDANCE["intermediate"])

    prompt = f"""
        Create a two-host dialect immersion podcast script based on this concept.

        Podcast Concept: {podcast_concept}
        Dialect / Language: {dialect}
        Scenario / Learning Focus: {learning_focus}
        Learner Skill Level: {skill_level} — {skill_guide}
        Cultural context: Malaysia (Malaysian Chinese community — NOT Hong Kong, Taiwan, or mainland China)

        STRICT RULES:
        1. There are EXACTLY two speakers: "Host 1" and "Host 2". No other speaker names allowed.
        2. Host 1 is MALE. Host 2 is FEMALE.
        3. Hosts must NEVER refer to themselves as "Host 1" or "Host 2" in the script content.
        4. The conversation must feel natural — NOT like a language lesson.
           Vocabulary and expressions should arise naturally from the scenario "{learning_focus}"
           as experienced in Malaysia (Malaysian Chinese context).
        5. Match the {skill_level} level: {skill_guide}
        6. Alternate between Host 1 and Host 2 throughout.
        7. The "script" field MUST be written entirely in {dialect}.
        8. Do NOT include sound effects, emotional tags, or stage directions.
        9. Keep each speech turn concise (2-4 sentences max).
        10. Return ONLY a valid JSON array — no markdown, no extra text before or after.
        11. Do not include any english words in the "script" field.

        Output format:
        [
            {{"segment": "Introduction", "speaker": "Host 1", "script": "..."}},
            {{"segment": "Introduction", "speaker": "Host 2", "script": "..."}}
        ]
    """

    print("Step 2: Generating script...")
    script = _parse_json(_invoke_bedrock(prompt))
    print(f"Step 2: {len(script)} segments")

    # Add inline English translations for learners (does not affect 'script' used by Polly)
    script = _annotate_with_translations(script, dialect)

    return script
