"""
Lambda — Audio Podcast (MP3 only)
==================================
Handler: lambda_audio.lambda_handler

Returns a presigned MP3 URL. Fast pipeline — no video, no subtitle file.

Event payload:
{
    "learning_focus": "kopitiam culture",  (required)
    "dialect":        "Cantonese",         (optional, default: Cantonese)
    "skill_level":    "beginner"           (optional, default: beginner)
}

Response:
{
    "status":   "success",
    "job_id":   "a3f9c12b8e01",
    "s3_url":   "https://...presigned-mp3...",   (expires 1h)
    "segments": 17
}

Environment variables:
    S3_BUCKET        podcast-langhub
    AWS_REGION_NAME  us-east-1
    BEDROCK_MODEL_ID us.amazon.nova-lite-v1:0
"""

import json
import os
import uuid
import boto3

os.environ["PATH"] = "/opt/bin:" + os.environ.get("PATH", "")

from step1_product_idea import enhance_podcast_content
from step2_script_generation import generate_podcast_script
from step3_tts import generate_audio_from_script
from step4_merge import process_and_merge

S3_BUCKET = os.environ["S3_BUCKET"]
TMP_DIR   = "/tmp"

CORS_HEADERS = {
    "Access-Control-Allow-Origin":  "*",
    "Access-Control-Allow-Headers": "Content-Type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Content-Type":                 "application/json",
}


def _parse_body(event: dict) -> dict:
    """Support both API Gateway proxy (body string) and direct invocation."""
    if isinstance(event.get("body"), str):
        try:
            return json.loads(event["body"])
        except (json.JSONDecodeError, TypeError):
            return {}
    if isinstance(event.get("body"), dict):
        return event["body"]
    return event  # direct invocation — fields at top level


def lambda_handler(event, context):
    # Preflight
    if event.get("httpMethod") == "OPTIONS" or event.get("requestContext", {}).get("http", {}).get("method") == "OPTIONS":
        return {"statusCode": 204, "headers": CORS_HEADERS, "body": ""}

    body          = _parse_body(event)
    learning_focus = body.get("learning_focus")
    dialect        = body.get("dialect", "Cantonese")
    skill_level    = body.get("skill_level", "beginner")

    if not learning_focus:
        return {
            "statusCode": 400,
            "headers": CORS_HEADERS,
            "body": json.dumps({"status": "error", "message": "learning_focus is required"}),
        }

    job_id    = uuid.uuid4().hex[:12]
    audio_dir = f"{TMP_DIR}/{job_id}/audio"
    final_mp3 = f"{TMP_DIR}/{job_id}/podcast_final.mp3"
    os.makedirs(audio_dir, exist_ok=True)

    print(f"[AUDIO][{job_id}] START | dialect={dialect} | focus={learning_focus} | level={skill_level}")

    try:
        # Step 1 — concept
        print(f"[AUDIO][{job_id}] Step 1: concept...")
        concept = enhance_podcast_content(
            dialect=dialect, learning_focus=learning_focus, skill_level=skill_level
        )

        # Step 2 — script
        print(f"[AUDIO][{job_id}] Step 2: script...")
        script = generate_podcast_script(
            podcast_concept=concept, dialect=dialect,
            learning_focus=learning_focus, skill_level=skill_level,
        )
        print(f"[AUDIO][{job_id}] {len(script)} segments")

        # Step 3 — TTS
        print(f"[AUDIO][{job_id}] Step 3: Polly TTS...")
        generate_audio_from_script(script, output_dir=audio_dir, dialect=dialect)

        # Step 4 — merge MP3 (no VTT needed)
        print(f"[AUDIO][{job_id}] Step 4: FFmpeg merge...")
        ok = process_and_merge(script, audio_dir=audio_dir, output_path=final_mp3)
        if not ok:
            raise RuntimeError("FFmpeg merge failed")

        s3 = boto3.client("s3")

        # Upload MP3
        mp3_key = f"podcasts/{job_id}/podcast_final.mp3"
        print(f"[AUDIO][{job_id}] Uploading MP3 → s3://{S3_BUCKET}/{mp3_key}")
        s3.upload_file(final_mp3, S3_BUCKET, mp3_key, ExtraArgs={"ContentType": "audio/mpeg"})

        # Upload script JSON
        script_key = f"podcasts/{job_id}/podcast_script.json"
        s3.put_object(
            Bucket=S3_BUCKET,
            Key=script_key,
            Body=json.dumps(script, ensure_ascii=False, indent=2).encode("utf-8"),
            ContentType="application/json",
        )
        print(f"[AUDIO][{job_id}] Uploaded script → s3://{S3_BUCKET}/{script_key}")

        # Presigned URLs — valid 1 hour
        presigned_audio_url = s3.generate_presigned_url(
            "get_object",
            Params={"Bucket": S3_BUCKET, "Key": mp3_key},
            ExpiresIn=3600,
        )
        presigned_script_url = s3.generate_presigned_url(
            "get_object",
            Params={"Bucket": S3_BUCKET, "Key": script_key},
            ExpiresIn=3600,
        )
        print(f"[AUDIO][{job_id}] DONE")

        return {
            "statusCode": 200,
            "headers": CORS_HEADERS,
            "body": json.dumps({
                "status":     "success",
                "job_id":     job_id,
                "s3_url":     presigned_audio_url,   # MP3 presigned URL — expires 1h
                "script_url": presigned_script_url,  # script JSON presigned URL — expires 1h
                "script":     script,                # full script array inline
                "segments":   len(script),
            }),
        }

    except Exception as e:
        print(f"[AUDIO][{job_id}] ERROR: {e}")
        return {
            "statusCode": 500,
            "headers": CORS_HEADERS,
            "body": json.dumps({"status": "error", "message": str(e)}),
        }
