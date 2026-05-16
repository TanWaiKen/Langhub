"""
Configuration for the Lambda deployment.
Credentials are NOT loaded from .env — Lambda uses its IAM execution role.
All tunables can be overridden via Lambda environment variables.
"""

import os

# Lambda uses the execution role; no explicit key/secret needed.
# These are kept as None so boto3 falls back to the role automatically.
AWS_ACCESS_KEY = os.getenv("AWS_ACCESS_KEY")          # optional override
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")  # optional override
AWS_REGION = os.getenv("AWS_REGION", "us-east-1")

BEDROCK_MODEL_ID = os.getenv("BEDROCK_MODEL_ID", "amazon.nova-pro-v1:0")

MAX_TOKENS = int(os.getenv("MAX_TOKENS", "2048"))
TEMPERATURE = float(os.getenv("TEMPERATURE", "0.7"))

# Supported options (used for input validation)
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
