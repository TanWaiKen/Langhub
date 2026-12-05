"""
AWS Lambda handler for the Culture Hub video feed.

GET ?dialect=Cantonese&n=5

Response (200 OK):
{
    "dialect": "Cantonese",
    "music":  [{"title": "...", "embed_url": "...", "thumbnail": "...", "channel_title": "..."}, ...],
    "shorts": [...]
}

Results are cached in S3 for CACHE_TTL_SECONDS. If YouTube fails, a stale cache
entry is served when one exists.
"""

import json
import logging
import time

import boto3

from services.youtube_client import search_videos
from config.settings import (
    CACHE_BUCKET,
    CACHE_PREFIX,
    CACHE_TTL_SECONDS,
    DEFAULT_RESULTS,
    DIALECT_QUERIES,
    MAX_RESULTS,
    YOUTUBE_API_KEY,
)

logger = logging.getLogger()
logger.setLevel(logging.INFO)

_s3 = None


def _get_s3():
    global _s3
    if _s3 is None:
        _s3 = boto3.client("s3")
    return _s3


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _cors_headers() -> dict:
    return {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Allow-Methods": "GET,OPTIONS",
    }


def _ok(body: dict) -> dict:
    return {
        "statusCode": 200,
        "headers": {**_cors_headers(), "Cache-Control": "public, max-age=3600"},
        "body": json.dumps(body, ensure_ascii=False),
    }


def _error(status: int, message: str) -> dict:
    return {
        "statusCode": status,
        "headers": _cors_headers(),
        "body": json.dumps({"error": message}, ensure_ascii=False),
    }


def _read_cache(key: str) -> tuple[dict | None, bool]:
    """Return (cached_body, is_fresh). Missing or unreadable cache -> (None, False)."""
    if not CACHE_BUCKET:
        return None, False
    try:
        obj = _get_s3().get_object(Bucket=CACHE_BUCKET, Key=key)
        age = time.time() - obj["LastModified"].timestamp()
        return json.loads(obj["Body"].read()), age < CACHE_TTL_SECONDS
    except Exception:
        return None, False


def _write_cache(key: str, body: dict) -> None:
    if not CACHE_BUCKET:
        return
    try:
        _get_s3().put_object(
            Bucket=CACHE_BUCKET,
            Key=key,
            Body=json.dumps(body, ensure_ascii=False).encode("utf-8"),
            ContentType="application/json",
        )
    except Exception as exc:
        logger.warning("Cache write failed: %s", exc)


# ---------------------------------------------------------------------------
# Handler
# ---------------------------------------------------------------------------

def lambda_handler(event: dict, context) -> dict:
    """
    Main Lambda entry point.
    Handler reference: handler.lambda_handler
    """
    if event.get("httpMethod") == "OPTIONS" or event.get("requestContext", {}).get("http", {}).get("method") == "OPTIONS":
        return _ok({})

    query = event.get("queryStringParameters") or {}
    dialect = query.get("dialect", "Cantonese")
    if dialect not in DIALECT_QUERIES:
        return _error(400, f"Unsupported dialect '{dialect}'. Choose from: {list(DIALECT_QUERIES)}")

    try:
        n = max(1, min(MAX_RESULTS, int(query.get("n", DEFAULT_RESULTS))))
    except ValueError:
        return _error(400, "n must be an integer")

    if not YOUTUBE_API_KEY:
        return _error(503, "YouTube API key is not configured")

    cache_key = f"{CACHE_PREFIX}{dialect.lower()}_{n}.json"
    cached, fresh = _read_cache(cache_key)
    if fresh:
        return _ok(cached)

    terms = DIALECT_QUERIES[dialect]
    try:
        body = {
            "dialect": dialect,
            # videoCategoryId 10 = Music
            "music": search_videos(terms["music"], n, videoCategoryId="10"),
            "shorts": search_videos(terms["shorts"], n, videoDuration="short"),
        }
    except RuntimeError as exc:
        logger.error("YouTube search failed: %s", exc)
        if cached:
            return _ok(cached)
        return _error(502, "Video search failed")

    _write_cache(cache_key, body)
    logger.info("Fetched %d music / %d shorts for %s", len(body["music"]), len(body["shorts"]), dialect)
    return _ok(body)
