"""
Configuration for the Roleplay Lambda deployment.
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

GUARDRAIL_ID = os.getenv("GUARDRAIL_ID")

MAX_TOKENS = int(os.getenv("MAX_TOKENS", "512"))
TEMPERATURE = float(os.getenv("TEMPERATURE", "0.7"))

KNOWLEDGE_BASE_ID = os.getenv("KNOWLEDGE_BASE_ID", "")
