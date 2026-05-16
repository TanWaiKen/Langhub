"""
Configuration for the quiz_text Lambda deployment.
Credentials are NOT loaded from .env — Lambda uses its IAM execution role.
All tunables can be overridden via Lambda environment variables.
"""

import os

AWS_ACCESS_KEY        = os.getenv("AWS_ACCESS_KEY")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
AWS_REGION            = os.getenv("AWS_REGION", "us-east-1")

BEDROCK_MODEL_ID = os.getenv("BEDROCK_MODEL_ID", "amazon.nova-pro-v1:0")

MAX_TOKENS    = int(os.getenv("MAX_TOKENS", "4096"))
TEMPERATURE   = float(os.getenv("TEMPERATURE", "0.5"))
NUM_QUESTIONS = int(os.getenv("NUM_QUESTIONS", "3"))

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
