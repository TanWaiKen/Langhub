"""
Knowledge Base retriever for RAG-augmented roleplay.
Uses bedrock-agent-runtime Retrieve API to fetch relevant textbook passages.

Fail-safe design: never raises exceptions. Returns an empty list on any error
(missing config, API failure, timeout, etc.) so that roleplay continues
without knowledge augmentation.
"""

import boto3
from botocore.config import Config
from config.settings import AWS_REGION, KNOWLEDGE_BASE_ID

# 5-second timeout for the Retrieve API call
_BOTO_CONFIG = Config(
    read_timeout=5,
    connect_timeout=5,
    retries={"max_attempts": 0},
)

_client = None


def _get_client():
    """Return a cached bedrock-agent-runtime client."""
    global _client
    if _client is not None:
        return _client

    _client = boto3.client(
        "bedrock-agent-runtime",
        region_name=AWS_REGION,
        config=_BOTO_CONFIG,
    )
    return _client


def retrieve_passages(
    query: str, max_results: int = 3, max_chars: int = 1000
) -> list[str]:
    """
    Retrieve relevant textbook passages from the Bedrock Knowledge Base.

    Args:
        query: The user's last message text used as the retrieval query.
        max_results: Maximum number of passages to return (default 3).
        max_chars: Maximum characters per passage (default 1000).

    Returns:
        A list of passage strings (may be empty). Each passage is truncated
        to max_chars characters.

    Note:
        Returns an empty list on any failure (never raises).
        - If KNOWLEDGE_BASE_ID is not configured, returns [].
        - If the Retrieve API fails or times out, returns [].
        - If no results are returned, returns [].
    """
    try:
        if not KNOWLEDGE_BASE_ID:
            return []

        client = _get_client()

        response = client.retrieve(
            knowledgeBaseId=KNOWLEDGE_BASE_ID,
            retrievalQuery={"text": query},
            retrievalConfiguration={
                "vectorSearchConfiguration": {"numberOfResults": max_results}
            },
        )

        retrieval_results = response.get("retrievalResults", [])

        passages = []
        for result in retrieval_results[:max_results]:
            content = result.get("content", {})
            text = content.get("text", "")
            if text:
                passages.append(text[:max_chars])

        return passages

    except Exception:
        return []
