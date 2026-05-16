"""
Builds the quiz generation prompt.

Each call generates ONE scenario-based comprehension question with three
response options (A, B, C). The model returns ONLY a valid JSON object —
no markdown, no prose.

Output schema per question:
{
  "id": 1,
  "scenario_description": "...",
  "question": "How would you respond appropriately in Cantonese?",
  "options": {
    "A": {
      "phrase": "唔該 (m̀h-gōi)",
      "translation": "Excuse me / Thank you",
      "tone": "Polite and practical",
      "appropriateness": "CORRECT"
    },
    "B": { ... "appropriateness": "INCORRECT" },
    "C": { ... "appropriateness": "INCORRECT" }
  },
  "correct_answer": "A",
  "explanation": "..."
}
"""


def build_prompt(
    scenario_text: str,
    dialect: str = "Cantonese",
    skill_level: str = "Beginner",
    preferred_language: str = "English",
    learning_focus: str = "Kopitiam",
    question_id: int = 1,
    reference_documents: str = "",
) -> str:
    """
    Build a prompt that generates ONE comprehension quiz question as a JSON object.

    Args:
        scenario_text:       The full text output from scenario_text generation.
        dialect:             The target dialect.
        skill_level:         Learner's proficiency level.
        preferred_language:  Language for all explanatory text.
        learning_focus:      The scenario context label.
        question_id:         The id value to embed in the JSON (for ordering).
        reference_documents: Optional extra reference material.

    Returns:
        A prompt string that instructs the model to return a single JSON object.
    """
    reference_section = (
        f"\n**Reference Materials:** {reference_documents}"
        if reference_documents.strip()
        else ""
    )

    prompt = f"""You are creating a comprehension quiz for {dialect} at {skill_level} level.

**Main Learning Context:** The lesson below is your ONLY source of truth.
**Learning Focus:** {learning_focus}{reference_section}
**Output Language:** {preferred_language}

--- LESSON START ---
{scenario_text}
--- LESSON END ---

IMPORTANT: Generate ALL explanatory text (scenario description, translations, tone descriptions, explanations) in {preferred_language}.
If "Chinese", write everything except dialect phrases in Chinese.
If "English", write in English.
If "Bilingual", provide both.

Generate ONE quiz scenario with THREE response options based on the lesson above.

STRICT OUTPUT RULES:
1. Output ONLY a valid JSON object. No markdown, no code fences, no explanation text outside the JSON.
2. Start your response with {{ and end with }}. Nothing before or after.
3. Mark ONLY ONE option as CORRECT based on Malaysian cultural appropriateness.
4. The other two options must be marked INCORRECT.
5. Use this EXACT schema:

{{
  "id": {question_id},
  "scenario_description": "2-3 sentences describing the situation. What is happening? What social interaction is taking place?",
  "question": "How would you respond appropriately in {dialect}?",
  "options": {{
    "A": {{
      "phrase": "Chinese characters (romanization)",
      "translation": "Translation in {preferred_language}",
      "tone": "Tone description in {preferred_language}, e.g. polite/formal, casual/friendly, direct/informal",
      "appropriateness": "CORRECT"
    }},
    "B": {{
      "phrase": "Chinese characters (romanization)",
      "translation": "Translation in {preferred_language}",
      "tone": "Tone description in {preferred_language}",
      "appropriateness": "INCORRECT"
    }},
    "C": {{
      "phrase": "Chinese characters (romanization)",
      "translation": "Translation in {preferred_language}",
      "tone": "Tone description in {preferred_language}",
      "appropriateness": "INCORRECT"
    }}
  }},
  "correct_answer": "A",
  "explanation": "Explain in {preferred_language} why the correct answer is the best choice. Discuss cultural context, dialect particles, relationship dynamics, and when the other options might be acceptable or problematic."
}}

Generate the JSON object now:"""

    return prompt


def build_batch_prompt(
    scenario_text: str,
    dialect: str = "Cantonese",
    skill_level: str = "Beginner",
    preferred_language: str = "English",
    learning_focus: str = "Kopitiam",
    num_questions: int = 3,
    reference_documents: str = "",
) -> str:
    """
    Build a prompt that generates MULTIPLE comprehension quiz questions as a JSON array.

    Each question follows the same schema as build_prompt but the model returns
    an array of num_questions objects in one call.
    """
    reference_section = (
        f"\n**Reference Materials:** {reference_documents}"
        if reference_documents.strip()
        else ""
    )

    prompt = f"""You are creating a comprehension quiz for {dialect} at {skill_level} level.

**Main Learning Context:** The lesson below is your ONLY source of truth.
**Learning Focus:** {learning_focus}{reference_section}
**Output Language:** {preferred_language}

--- LESSON START ---
{scenario_text}
--- LESSON END ---

IMPORTANT: Generate ALL explanatory text (scenario description, translations, tone descriptions, explanations) in {preferred_language}.
If "Chinese", write everything except dialect phrases in Chinese.
If "English", write in English.
If "Bilingual", provide both.

Generate exactly {num_questions} quiz scenarios, each with THREE response options, based on the lesson above.
Each scenario must test a DIFFERENT situation or vocabulary item from the lesson.

STRICT OUTPUT RULES:
1. Output ONLY a valid JSON array. No markdown, no code fences, no explanation text.
2. Start your response with [ and end with ]. Nothing before or after.
3. For each question, mark ONLY ONE option as CORRECT based on Malaysian cultural appropriateness.
4. The other two options must be marked INCORRECT.
5. Use this EXACT schema for each object in the array:

{{
  "id": <number starting from 1>,
  "scenario_description": "2-3 sentences describing the situation. What is happening? What social interaction is taking place?",
  "question": "How would you respond appropriately in {dialect}?",
  "options": {{
    "A": {{
      "phrase": "Chinese characters (romanization)",
      "translation": "Translation in {preferred_language}",
      "tone": "Tone description in {preferred_language}, e.g. polite/formal, casual/friendly, direct/informal",
      "appropriateness": "CORRECT"
    }},
    "B": {{
      "phrase": "Chinese characters (romanization)",
      "translation": "Translation in {preferred_language}",
      "tone": "Tone description in {preferred_language}",
      "appropriateness": "INCORRECT"
    }},
    "C": {{
      "phrase": "Chinese characters (romanization)",
      "translation": "Translation in {preferred_language}",
      "tone": "Tone description in {preferred_language}",
      "appropriateness": "INCORRECT"
    }}
  }},
  "correct_answer": "A or B or C",
  "explanation": "Explain in {preferred_language} why the correct answer is the best choice. Discuss cultural context, dialect particles, relationship dynamics, and when the other options might be acceptable or problematic."
}}

Vary which option (A, B, or C) is CORRECT across questions — do not always make A correct.

Generate the JSON array now:"""

    return prompt
