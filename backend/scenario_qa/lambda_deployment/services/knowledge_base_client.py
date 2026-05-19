"""
Hybrid QA client for Scenario QA.

Uses a two-step approach:
1. Retrieve relevant passages from the Bedrock Knowledge Base (RAG)
2. Call the model directly with BOTH the scenario context AND retrieved passages

This ensures the AI always knows about the generated scenario (which isn't
in the KB) while also supplementing with textbook knowledge from the KB.
"""

import json
import boto3
from botocore.config import Config
from config.settings import (
    AWS_REGION,
    KNOWLEDGE_BASE_ID,
    KB_MODEL_ARN,
    GUARDRAIL_ID,
)

# Timeout configuration
_AGENT_CONFIG = Config(
    read_timeout=10,
    connect_timeout=5,
    retries={"max_attempts": 1},
)

_RUNTIME_CONFIG = Config(
    read_timeout=30,
    connect_timeout=5,
    retries={"max_attempts": 1},
)

_agent_client = None
_runtime_client = None


def _get_agent_client():
    """Return a cached bedrock-agent-runtime client (for KB retrieval)."""
    global _agent_client
    if _agent_client is not None:
        return _agent_client

    _agent_client = boto3.client(
        "bedrock-agent-runtime",
        region_name=AWS_REGION,
        config=_AGENT_CONFIG,
    )
    return _agent_client


def _get_runtime_client():
    """Return a cached bedrock-runtime client (for model invocation)."""
    global _runtime_client
    if _runtime_client is not None:
        return _runtime_client

    _runtime_client = boto3.client(
        "bedrock-runtime",
        region_name=AWS_REGION,
        config=_RUNTIME_CONFIG,
    )
    return _runtime_client


def _retrieve_passages(query: str, max_results: int = 3) -> list[dict]:
    """
    Retrieve relevant passages from the Knowledge Base.
    Returns a list of {"text": str, "source_uri": str} dicts.
    Returns empty list on any failure (fail-safe for retrieval step).
    """
    try:
        client = _get_agent_client()

        response = client.retrieve(
            knowledgeBaseId=KNOWLEDGE_BASE_ID,
            retrievalQuery={"text": query},
            retrievalConfiguration={
                "vectorSearchConfiguration": {"numberOfResults": max_results}
            },
        )

        passages = []
        for result in response.get("retrievalResults", [])[:max_results]:
            content = result.get("content", {})
            text = content.get("text", "")
            location = result.get("location", {})
            s3_location = location.get("s3Location", {})
            source_uri = s3_location.get("uri", "")

            if text:
                passages.append({
                    "text": text[:1500],
                    "source_uri": source_uri,
                })

        return passages

    except Exception:
        return []


def retrieve_and_generate(
    question: str, scenario_context: str | None = None
) -> dict:
    """
    Answer a question using both the scenario context and KB knowledge.

    Hybrid approach:
    1. Retrieve relevant passages from KB based on the question
    2. Call the model with a system prompt containing the scenario + KB passages
    3. The model can answer questions about the scenario AND supplement with KB knowledge

    Args:
        question: User's follow-up question (1-1000 chars).
        scenario_context: The generated scenario text for grounding.

    Returns:
        {"answer": str, "citations": [{"source_uri": str, "text_excerpt": str}]}

    Raises:
        RuntimeError: On model invocation failure.
    """
    try:
        # Step 1: Retrieve relevant KB passages (fail-safe)
        kb_passages = _retrieve_passages(question)

        # Step 2: Build the system prompt with scenario + KB knowledge
        system_parts = []

        system_parts.append(
            "You are a helpful dialect learning assistant. "
            "Answer the user's question based on the provided context. "
            "Be concise and informative. If the question is about the scenario, "
            "use the scenario context to answer. If it's about dialect/language knowledge, "
            "use the textbook knowledge. You can combine both when relevant."
        )

        if scenario_context:
            # Truncate scenario to avoid exceeding context limits
            truncated_scenario = scenario_context[:4000]
            system_parts.append(
                f"\n\n<scenario_context>\n{truncated_scenario}\n</scenario_context>"
            )

        if kb_passages:
            passages_text = "\n\n".join(
                f"[Source: {p['source_uri']}]\n{p['text']}" for p in kb_passages
            )
            system_parts.append(
                f"\n\n<textbook_knowledge>\n{passages_text}\n</textbook_knowledge>"
            )

        system_prompt = "".join(system_parts)

        # Step 3: Call the model directly
        client = _get_runtime_client()

        body = {
            "system": [{"text": system_prompt}],
            "messages": [
                {"role": "user", "content": [{"text": question}]}
            ],
            "inferenceConfig": {
                "maxTokens": 512,
                "temperature": 0.3,
            },
        }

        invoke_kwargs = {
            "modelId": KB_MODEL_ARN,
            "body": json.dumps(body),
            "contentType": "application/json",
            "accept": "application/json",
        }

        if GUARDRAIL_ID:
            invoke_kwargs["guardrailIdentifier"] = GUARDRAIL_ID
            invoke_kwargs["guardrailVersion"] = "1"

        response = client.invoke_model(**invoke_kwargs)
        result = json.loads(response["body"].read())
        answer = result["output"]["message"]["content"][0]["text"]

        # Build citations from retrieved passages
        citations = [
            {"source_uri": p["source_uri"], "text_excerpt": p["text"][:200]}
            for p in kb_passages
            if p["source_uri"]
        ]

        return {"answer": answer, "citations": citations}

    except Exception as e:
        raise RuntimeError(f"Knowledge base query failed: {e}") from e
