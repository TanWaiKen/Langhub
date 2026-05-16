"""
Configuration for the quiz text generation service.
Loads AWS credentials from the root .env file.
"""

import os
from pathlib import Path
from dotenv import load_dotenv

# Walk up to find the .env at the repo root
_env_path = Path(__file__).resolve().parents[4] / ".env"
load_dotenv(dotenv_path=_env_path)

AWS_ACCESS_KEY = os.getenv("AWS_ACCESS_KEY")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
AWS_REGION = os.getenv("AWS_REGION", "us-east-1")

BEDROCK_MODEL_ID = "amazon.nova-pro-v1:0"

# Quiz-specific defaults
DEFAULT_NUM_QUESTIONS = 5

SUPPORTED_DIALECTS = ["Cantonese", "Hokkien", "Hakka", "Teochew", "Mandarin"]
SUPPORTED_SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced"]
SUPPORTED_LANGUAGES = ["English", "Chinese", "Bilingual"]
SUPPORTED_LEARNING_FOCUS = [
    "Kopitiam",
    "Market / Wet Market",
    "Family Gathering",
    "Workplace",
    "School",
    "Medical Clinic",
    "Public Transport",
    "Night Market (Pasar Malam)",
]
SUPPORTED_QUESTION_TYPES = [
    "multiple_choice",   # 4 options, one correct
    "fill_in_blank",     # complete the sentence
    "true_false",        # true or false statement
    "mixed",             # model picks the best type per question
]
