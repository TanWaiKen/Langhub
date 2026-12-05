"""
Configuration for the Cultural Etiquette Lambda.
Credentials are NOT loaded from .env — Lambda uses its IAM execution role.
All tunables can be overridden via Lambda environment variables.
"""

import os

AWS_REGION = os.getenv("AWS_REGION", "us-east-1")

BEDROCK_MODEL_ID = os.getenv("BEDROCK_MODEL_ID", "amazon.nova-pro-v1:0")

MAX_TOKENS = int(os.getenv("MAX_TOKENS", "1200"))
TEMPERATURE = float(os.getenv("TEMPERATURE", "0.5"))

# The Scenario page shows at most four etiquette cards
NUM_SECTIONS = 4

# Scenario text is passed in for grounding; keep the prompt bounded
MAX_SCENARIO_CHARS = 6000

SUPPORTED_DIALECTS = ["Cantonese", "Hokkien", "Hakka", "Teochew", "Mandarin"]
SUPPORTED_LANGUAGES = ["English", "Chinese", "Bilingual"]
