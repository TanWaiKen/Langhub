"""
Minimal YouTube Data API v3 client (search.list) using only the standard library.
"""

import html
import json
import urllib.error
import urllib.parse
import urllib.request

from config.settings import YOUTUBE_API_KEY

SEARCH_URL = "https://www.googleapis.com/youtube/v3/search"


def search_videos(query: str, max_results: int, **filters: str) -> list[dict]:
    """
    Search embeddable, safe-search videos and map them to the frontend VideoItem shape
    (without the "id" field, which the frontend assigns).

    Raises:
        RuntimeError: on any API or network failure.
    """
    params = {
        "part": "snippet",
        "type": "video",
        "q": query,
        "maxResults": max_results,
        "videoEmbeddable": "true",
        "safeSearch": "strict",
        "key": YOUTUBE_API_KEY,
        **filters,
    }
    url = f"{SEARCH_URL}?{urllib.parse.urlencode(params)}"

    try:
        with urllib.request.urlopen(url, timeout=8) as response:
            data = json.load(response)
    except urllib.error.HTTPError as exc:
        detail = exc.read().decode("utf-8", "replace")[:300]
        raise RuntimeError(f"YouTube API error {exc.code}: {detail}") from exc
    except Exception as exc:
        raise RuntimeError(f"YouTube API request failed: {exc}") from exc

    videos = []
    for item in data.get("items", []):
        video_id = item.get("id", {}).get("videoId")
        snippet = item.get("snippet", {})
        if not video_id:
            continue
        thumbnails = snippet.get("thumbnails", {})
        thumbnail = next(
            (thumbnails[size]["url"] for size in ("high", "medium", "default") if size in thumbnails),
            f"https://i.ytimg.com/vi/{video_id}/hqdefault.jpg",
        )
        videos.append({
            # search.list returns HTML-escaped titles (e.g. &#39;)
            "title": html.unescape(snippet.get("title", "")),
            "embed_url": f"https://www.youtube.com/embed/{video_id}",
            "thumbnail": thumbnail,
            "channel_title": html.unescape(snippet.get("channelTitle", "")),
        })
    return videos
