"""
Configuration for the scenario text generation service.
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

# Supported options (for reference / validation)
SUPPORTED_DIALECTS = ["Cantonese", "Hokkien", "Hakka", "Teochew", "Mandarin"]
SUPPORTED_SKILL_LEVELS = ["Beginner", "Intermediate", "Advanced"]
SUPPORTED_LANGUAGES = ["English", "Chinese", "Bilingual"]
SUPPORTED_LEARNING_SUPPORT = [
    "Standard Learning",
    "ADHD Support",
    "Dyslexia Support",
    "Visual Learning Preference",
    "Auditory Learning Preference",
    "Step by Step Processing",
]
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
