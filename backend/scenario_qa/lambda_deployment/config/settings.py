"""
Configuration for the Scenario QA Lambda.
Reads Knowledge Base settings from environment variables at module level.
"""

import os

AWS_REGION = os.getenv("AWS_REGION", "us-east-1")
KNOWLEDGE_BASE_ID = os.getenv("KNOWLEDGE_BASE_ID", "")
KB_MODEL_ARN = os.getenv(
    "KB_MODEL_ARN",
    "arn:aws:bedrock:us-east-1::foundation-model/amazon.nova-pro-v1:0",
)
GUARDRAIL_ID = os.getenv("GUARDRAIL_ID", "")
