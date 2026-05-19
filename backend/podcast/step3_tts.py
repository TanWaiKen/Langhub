"""Step 3: Text-to-Speech via Amazon Polly (Lambda version)

Dialect-to-voice mapping is hardcoded here for easy expansion.
To add a new dialect, just add an entry to DIALECT_VOICE_MAP.
"""

import os
import re
import sys
import boto3
from pathlib import Path

REGION = os.environ.get("AWS_REGION_NAME", "us-east-1")
ENGINE = "neural"

# ---------------------------------------------------------------------------
# Dialect → Polly voice config
# Add new dialects here as Polly expands support.
# ---------------------------------------------------------------------------
DIALECT_VOICE_MAP = {
    "Cantonese": {
        "voice_id":      "Hiujin",
        "language_code": "yue-CN",
    },
    "Mandarin": {
        "voice_id":      "Zhiyu",
        "language_code": "cmn-CN",
    },
    # Future expansions (add when Polly supports them):
    # "Hokkien": {"voice_id": "...", "language_code": "..."},
    # "Hakka":   {"voice_id": "...", "language_code": "..."},
}

# Fallback if dialect not found in map
DEFAULT_VOICE = DIALECT_VOICE_MAP["Cantonese"]


def _sanitize(name: str) -> str:
    return re.sub(r"[^\w\-]", "_", name)


def generate_audio_from_script(
    script: list[dict],
    output_dir: str = "/tmp/audio",
    dialect: str = "Cantonese",
) -> list[dict]:
    """Generate one MP3 per segment using Polly. All files saved to /tmp."""

    voice_config  = DIALECT_VOICE_MAP.get(dialect, DEFAULT_VOICE)
    voice_id      = voice_config["voice_id"]
    language_code = voice_config["language_code"]

    print(f"Step 3: Polly voice={voice_id}, lang={language_code}, engine={ENGINE}")

    client = boto3.client("polly", region_name=REGION)
    Path(output_dir).mkdir(parents=True, exist_ok=True)

    results = []
    total = len(script)

    for i, segment in enumerate(script, start=1):
        speaker   = segment.get("speaker", f"Speaker_{i}")
        text      = segment.get("script", "").strip()
        seg_label = segment.get("segment", i)

        if not text:
            print(f"  [{i}/{total}] Skipping empty segment")
            results.append({"segment": seg_label, "speaker": speaker, "audio_path": None, "success": False})
            continue

        out_path = str(Path(output_dir) / f"{i:03d}_{_sanitize(speaker)}.mp3")

        try:
            print(f"  [{i}/{total}] {speaker}: {text[:60]}...")
            response = client.synthesize_speech(
                Text=text,
                OutputFormat="mp3",
                VoiceId=voice_id,
                LanguageCode=language_code,
                Engine=ENGINE,
            )
            with open(out_path, "wb") as f:
                f.write(response["AudioStream"].read())
            results.append({"segment": seg_label, "speaker": speaker, "audio_path": out_path, "success": True})

        except Exception as e:
            print(f"  [{i}/{total}] Polly error: {e}", file=sys.stderr)
            results.append({"segment": seg_label, "speaker": speaker, "audio_path": None, "success": False})

    print(f"Step 3: {sum(1 for r in results if r['success'])}/{total} segments generated")
    return results
