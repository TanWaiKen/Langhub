"""
Configuration for the Videos Lambda (YouTube search for the Culture Hub).
All values come from Lambda environment variables.
"""

import os

YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY", "")

# Search results are cached in S3: each uncached request costs 200 of the
# 10,000 free daily YouTube quota units (two search.list calls).
CACHE_BUCKET = os.getenv("CACHE_BUCKET", "")
CACHE_PREFIX = "cache/videos/"
CACHE_TTL_SECONDS = int(os.getenv("CACHE_TTL_SECONDS", str(12 * 3600)))

DEFAULT_RESULTS = 5
MAX_RESULTS = 10

# Search terms per dialect. Native-script queries return far more relevant results.
DIALECT_QUERIES = {
    "Cantonese": {"music": "粵語歌 MV", "shorts": "學廣東話 #shorts"},
    "Hokkien": {"music": "福建歌 Hokkien song", "shorts": "learn Hokkien #shorts"},
    "Hakka": {"music": "客家歌 Hakka song", "shorts": "learn Hakka #shorts"},
    "Teochew": {"music": "潮州歌 Teochew song", "shorts": "learn Teochew #shorts"},
    "Mandarin": {"music": "华语歌曲 MV", "shorts": "学中文 #shorts"},
}
