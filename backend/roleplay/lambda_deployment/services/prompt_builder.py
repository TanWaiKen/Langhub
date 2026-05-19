"""
Prompt builder and mission evaluator for the Roleplay Lambda.

Constructs system prompts for Bedrock Nova Pro roleplay conversations
and evaluates mission completion based on key phrase coverage.
"""


def build_system_prompt(
    character_persona: str,
    scenario_context: str,
    mission_objective: str,
    mission_key_phrases: list[str],
    textbook_knowledge: str | None = None,
) -> str:
    """
    Construct a system prompt instructing the model to role-play the character,
    respond in Cantonese with optional English translations in parentheses,
    keep responses under 100 Cantonese characters, and stay in character.

    Args:
        character_persona: Description of the AI character's personality and background.
        scenario_context: The setting and situation for the roleplay.
        mission_objective: The user's conversational goal.
        mission_key_phrases: Key phrases that indicate mission progress.
        textbook_knowledge: Optional retrieved textbook passages to prepend
            as a <textbook_knowledge> block before the character persona.

    Returns:
        A formatted system prompt string for Bedrock.
    """
    key_phrases_str = ", ".join(mission_key_phrases)

    # Build the knowledge block prefix if passages were retrieved
    knowledge_block = ""
    if textbook_knowledge:
        knowledge_block = (
            f"<textbook_knowledge>\n"
            f"{textbook_knowledge}\n"
            f"</textbook_knowledge>\n\n"
        )

    prompt = (
        f"{knowledge_block}"
        f"You are role-playing as the following character:\n"
        f"{character_persona}\n\n"
        f"Scenario:\n"
        f"{scenario_context}\n\n"
        f"The user's mission: {mission_objective}\n"
        f"Key phrases to listen for: {key_phrases_str}\n\n"
        f"Rules:\n"
        f"1. Stay in character at all times. Do not break the fourth wall.\n"
        f"2. Respond primarily in Cantonese. You may include English translations "
        f"in parentheses after Cantonese phrases for clarity.\n"
        f"3. Keep each response under 100 Cantonese characters to simulate natural "
        f"spoken dialogue.\n"
        f"4. React naturally to what the user says. Guide the conversation toward "
        f"the mission objective without being obvious about it.\n"
        f"5. Use colloquial Cantonese appropriate for the scenario setting."
    )

    return prompt


def evaluate_mission(messages: list[dict], key_phrases: list[str]) -> bool:
    """
    Check if all key phrases appear in the conversation history.

    Performs case-insensitive matching across all message contents.
    The mission is complete if and only if every key phrase is found
    in at least one message in the conversation.

    Args:
        messages: List of message dicts with at least a 'content' key.
        key_phrases: List of phrases that must all appear in the conversation.

    Returns:
        True if all key phrases are found in the conversation, False otherwise.
    """
    if not key_phrases:
        return True

    # Combine all message content into a single lowercase string for matching
    combined_text = " ".join(
        msg.get("content", "").lower() for msg in messages
    )

    return all(
        phrase.lower() in combined_text
        for phrase in key_phrases
    )
