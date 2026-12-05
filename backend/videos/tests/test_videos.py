"""
Unit tests for the Videos Lambda (YouTube mapping, caching, handler).
Run from backend/videos:  python -m pytest tests
"""

import io
import json
import os
import sys
from datetime import datetime, timedelta, timezone
from unittest.mock import MagicMock, patch

import pytest

# Add lambda_deployment to path so imports work as they do in Lambda
sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "lambda_deployment"))

# Mock boto3 before importing handler (S3 calls are patched per test)
sys.modules["boto3"] = MagicMock()

import handler  # noqa: E402
from services import youtube_client  # noqa: E402

SAMPLE = {"dialect": "Cantonese", "music": [{"title": "Song"}], "shorts": []}


def _search_response(items: list) -> io.BytesIO:
    return io.BytesIO(json.dumps({"items": items}).encode())


class TestSearchVideos:
    @patch("services.youtube_client.urllib.request.urlopen")
    def test_maps_items_and_unescapes_titles(self, mock_urlopen):
        mock_urlopen.return_value.__enter__.return_value = _search_response([
            {
                "id": {"videoId": "abc123"},
                "snippet": {
                    "title": "Rock &amp; Roll &#39;MV&#39;",
                    "channelTitle": "A &amp; B",
                    "thumbnails": {"medium": {"url": "https://img/m.jpg"}},
                },
            },
            {"id": {"channelId": "skip-me"}, "snippet": {}},
        ])
        videos = youtube_client.search_videos("粵語歌", 5, videoCategoryId="10")
        assert videos == [{
            "title": "Rock & Roll 'MV'",
            "embed_url": "https://www.youtube.com/embed/abc123",
            "thumbnail": "https://img/m.jpg",
            "channel_title": "A & B",
        }]
        url = mock_urlopen.call_args.args[0]
        assert "videoCategoryId=10" in url and "safeSearch=strict" in url and "videoEmbeddable=true" in url

    @patch("services.youtube_client.urllib.request.urlopen", side_effect=OSError("network down"))
    def test_network_failure_raises_runtime_error(self, _):
        with pytest.raises(RuntimeError):
            youtube_client.search_videos("q", 5)


@pytest.fixture
def configured():
    with patch.object(handler, "YOUTUBE_API_KEY", "test-key"), patch.object(handler, "CACHE_BUCKET", "bucket"):
        yield


def _cache_object(body: dict, age: timedelta) -> dict:
    return {
        "LastModified": datetime.now(timezone.utc) - age,
        "Body": io.BytesIO(json.dumps(body).encode()),
    }


def _get(params: dict) -> dict:
    return handler.lambda_handler({"queryStringParameters": params}, None)


class TestHandler:
    def test_unsupported_dialect_is_400(self, configured):
        assert _get({"dialect": "Klingon"})["statusCode"] == 400

    def test_missing_key_is_503(self):
        with patch.object(handler, "YOUTUBE_API_KEY", ""):
            assert _get({"dialect": "Cantonese"})["statusCode"] == 503

    @patch("handler.search_videos")
    @patch("handler._get_s3")
    def test_fresh_cache_skips_youtube(self, mock_s3, mock_search, configured):
        mock_s3.return_value.get_object.return_value = _cache_object(SAMPLE, timedelta(hours=1))
        result = _get({"dialect": "Cantonese", "n": "5"})
        assert result["statusCode"] == 200
        assert json.loads(result["body"]) == SAMPLE
        mock_search.assert_not_called()

    @patch("handler.search_videos")
    @patch("handler._get_s3")
    def test_cache_miss_fetches_and_writes_cache(self, mock_s3, mock_search, configured):
        mock_s3.return_value.get_object.side_effect = Exception("NoSuchKey")
        mock_search.side_effect = [[{"title": "m"}], [{"title": "s"}]]
        result = _get({"dialect": "Hakka", "n": "50"})
        body = json.loads(result["body"])
        assert body == {"dialect": "Hakka", "music": [{"title": "m"}], "shorts": [{"title": "s"}]}
        assert mock_search.call_args_list[0].args[1] == 10  # n is capped
        put = mock_s3.return_value.put_object.call_args.kwargs
        assert put["Key"] == "cache/videos/hakka_10.json"

    @patch("handler.search_videos", side_effect=RuntimeError("quota exceeded"))
    @patch("handler._get_s3")
    def test_youtube_failure_serves_stale_cache(self, mock_s3, _, configured):
        mock_s3.return_value.get_object.return_value = _cache_object(SAMPLE, timedelta(days=3))
        result = _get({"dialect": "Cantonese"})
        assert result["statusCode"] == 200
        assert json.loads(result["body"]) == SAMPLE

    @patch("handler.search_videos", side_effect=RuntimeError("quota exceeded"))
    @patch("handler._get_s3")
    def test_youtube_failure_without_cache_is_502(self, mock_s3, _, configured):
        mock_s3.return_value.get_object.side_effect = Exception("NoSuchKey")
        assert _get({"dialect": "Cantonese"})["statusCode"] == 502
