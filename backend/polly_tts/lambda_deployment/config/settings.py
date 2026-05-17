"""
Configuration for the Polly TTS Lambda.
Uses the Lambda execution role — no hardcoded credentials needed.
"""

import os

AWS_ACCESS_KEY = os.getenv("AWS_ACCESS_KEY")
AWS_SECRET_ACCESS_KEY = os.getenv("AWS_SECRET_ACCESS_KEY")
AWS_REGION = os.getenv("AWS_REGION", "us-east-1")

# Cantonese neural voice
VOICE_ID = os.getenv("POLLY_VOICE_ID", "Hiujin")
ENGINE = os.getenv("POLLY_ENGINE", "neural")
LANGUAGE_CODE = os.getenv("POLLY_LANGUAGE_CODE", "yue-CN")
