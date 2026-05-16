"""
Builds the scenario-text generation prompt from user parameters.
"""


def build_prompt(
    dialect: str = "Cantonese",
    skill_level: str = "Beginner",
    preferred_language: str = "English",
    learning_support: str = "Standard Learning",
    learning_focus: str = "Kopitiam",
    reference_documents: str = "",
) -> str:
    """
    Construct the full prompt string for the dialect learning content generator.

    Args:
        dialect:              The target Malaysian Chinese dialect.
        skill_level:          Learner's proficiency level.
        preferred_language:   Language for explanatory text output.
        learning_support:     Accessibility / learning style preference.
        learning_focus:       The scenario / context to teach.
        reference_documents:  Optional extra reference material to include.

    Returns:
        A fully formatted prompt string ready to send to the model.
    """
    reference_section = (
        f"\n**Reference Materials:** {reference_documents}"
        if reference_documents.strip()
        else "\n**Reference Materials:** None provided"
    )

    prompt = f"""You are an expert teacher of Malaysian Chinese dialects with deep cultural knowledge. \
Based on this scenario image and the selected dialect, create a rich learning context.

**Dialect:** {dialect}
**Skill Level:** {skill_level}
**Learning Focus:** {learning_focus}{reference_section}
**Output Language:** {preferred_language}
**Learning Support:** {learning_support}

IMPORTANT: Generate ALL explanatory text in {preferred_language}. \
If "Chinese", write everything in Chinese (Simplified or Traditional). \
If "English", write in English. \
If "Bilingual", provide both Chinese and English.

ADAPT YOUR FORMAT based on Learning Support Needs:
- If "ADHD Support": Use SHORT bullet points, bold key terms, clear spacing, one concept per section
- If "Dyslexia Support": Use shorter sentences, extra line spacing, phonetic guides in BOLD
- If "Visual Learning Preference": Use emojis, visual markers, color descriptions
- If "Auditory Learning Preference": Emphasize pronunciation, rhythm patterns, sound descriptions
- If "Step by Step Processing": Number everything, break into micro-steps
- If "Standard Learning": Use comprehensive paragraphs

Provide:
1. **Scene Description**: Describe what's happening in a typical Malaysian scenario like this
2. **Key Vocabulary**: List 8-10 essential phrases/words in {dialect} (with romanization) \
that would be used in this context
3. **Cultural Notes**: Explain cultural nuances and when/how these phrases are used
4. **Particle Explanation**: Highlight important dialect particles (e.g., 啦, 啊, 咩, 囉) \
and their subtle meanings in this context

Format with clear sections and use romanization alongside Chinese characters."""

    return prompt
