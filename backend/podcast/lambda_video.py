"""
Lambda — Video Podcast (MP4 + script + subtitles)
==================================================
Handler: lambda_video.lambda_handler

Full pipeline: concept → script → TTS → MP3 → VTT subtitles → MP4 with background video.
Returns presigned MP4 URL + full script array with per-segment timestamps for subtitles.

Event payload:
{
    "learning_focus": "kopitiam culture",  (required)
    "dialect":        "Cantonese",         (optional, default: Cantonese)
    "skill_level":    "beginner"           (optional, default: beginner)
}

Response:
{
    "status":     "success",
    "job_id":     "a3f9c12b8e01",
    "s3_url":     "https://...presigned-mp4...",        (expires 1h)
    "script_url": "https://...presigned-script.json...", (expires 1h)
    "script": [
        {
            "segment":    "Introduction",
            "speaker":    "Host 1",
            "script":     "你好，歡迎收聽...",
            "start_time": 0.0,
            "end_time":   4.32
        },
        ...
    ],
    "segments": 17
}

Environment variables:
    S3_BUCKET            podcast-langhub
    AWS_REGION_NAME      us-east-1
    BEDROCK_MODEL_ID     us.amazon.nova-lite-v1:0
    BACKGROUND_VIDEO_KEY video/subway_run.mp4   (S3 key of background video)
"""

import json
import os
import uuid
import boto3

os.environ["PATH"] = "/opt/bin:" + os.environ.get("PATH", "")

from step1_product_idea import enhance_podcast_content
from step2_script_generation import generate_podcast_script
from step3_tts import generate_audio_from_script
from step4_merge import process_and_merge, merge_with_video

S3_BUCKET            = os.environ["S3_BUCKET"]
BACKGROUND_VIDEO_KEY = os.environ.get("BACKGROUND_VIDEO_KEY", "video/subway_run.mp4")
TMP_DIR              = "/tmp"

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

    body           = _parse_body(event)
    learning_focus = body.get("learning_focus")
    dialect        = body.get("dialect", "Cantonese")
    skill_level    = body.get("skill_level", "beginner")

    if not learning_focus:
        return {
            "statusCode": 400,
            "headers": CORS_HEADERS,
            "body": json.dumps({"status": "error", "message": "learning_focus is required"}),
        }

    job_id     = uuid.uuid4().hex[:12]
    audio_dir  = f"{TMP_DIR}/{job_id}/audio"
    final_mp3  = f"{TMP_DIR}/{job_id}/podcast_final.mp3"
    final_mp4  = f"{TMP_DIR}/{job_id}/podcast_final.mp4"
    final_vtt  = f"{TMP_DIR}/{job_id}/podcast_subtitles.vtt"
    local_bg   = f"{TMP_DIR}/background_video.mp4"
    os.makedirs(audio_dir, exist_ok=True)

    print(f"[VIDEO][{job_id}] START | dialect={dialect} | focus={learning_focus} | level={skill_level}")

    try:
        s3 = boto3.client("s3")

        # Step 1 — concept
        print(f"[VIDEO][{job_id}] Step 1: concept...")
        concept = enhance_podcast_content(
            dialect=dialect, learning_focus=learning_focus, skill_level=skill_level
        )

        # Step 2 — script
        print(f"[VIDEO][{job_id}] Step 2: script...")
        script = generate_podcast_script(
            podcast_concept=concept, dialect=dialect,
            learning_focus=learning_focus, skill_level=skill_level,
        )
        print(f"[VIDEO][{job_id}] {len(script)} segments")

        # Step 3 — TTS
        print(f"[VIDEO][{job_id}] Step 3: Polly TTS...")
        generate_audio_from_script(script, output_dir=audio_dir, dialect=dialect)

        # Step 4 — merge MP3 + generate VTT (timestamps injected into script objects)
        print(f"[VIDEO][{job_id}] Step 4: FFmpeg merge + VTT...")
        ok = process_and_merge(
            script, audio_dir=audio_dir, output_path=final_mp3, vtt_path=final_vtt
        )
        if not ok:
            raise RuntimeError("FFmpeg audio merge failed")

        # Step 5 — download background video from S3 (cached in /tmp across warm starts)
        if not os.path.exists(local_bg):
            print(f"[VIDEO][{job_id}] Step 5: Downloading background video...")
            s3.download_file(S3_BUCKET, BACKGROUND_VIDEO_KEY, local_bg)

        # Step 6 — merge audio + background video → MP4
        print(f"[VIDEO][{job_id}] Step 6: Merging video...")
        video_ok = merge_with_video(final_mp3, local_bg, final_mp4, final_vtt)
        if not video_ok:
            raise RuntimeError("FFmpeg video merge failed")

        # Upload MP4
        mp4_key = f"podcasts/{job_id}/podcast_final.mp4"
        print(f"[VIDEO][{job_id}] Uploading MP4 → s3://{S3_BUCKET}/{mp4_key}")
        s3.upload_file(final_mp4, S3_BUCKET, mp4_key, ExtraArgs={"ContentType": "video/mp4"})

        # Upload script JSON
        script_key = f"podcasts/{job_id}/podcast_script.json"
        s3.put_object(
            Bucket=S3_BUCKET,
            Key=script_key,
            Body=json.dumps(script, ensure_ascii=False, indent=2).encode("utf-8"),
            ContentType="application/json",
        )
        print(f"[VIDEO][{job_id}] Uploaded script → s3://{S3_BUCKET}/{script_key}")

        # Presigned URLs — valid 1 hour
        presigned_video_url = s3.generate_presigned_url(
            "get_object",
            Params={"Bucket": S3_BUCKET, "Key": mp4_key},
            ExpiresIn=3600,
        )
        presigned_script_url = s3.generate_presigned_url(
            "get_object",
            Params={"Bucket": S3_BUCKET, "Key": script_key},
            ExpiresIn=3600,
        )
        print(f"[VIDEO][{job_id}] DONE")

        return {
            "statusCode": 200,
            "headers": CORS_HEADERS,
            "body": json.dumps({
                "status":     "success",
                "job_id":     job_id,
                "s3_url":     presigned_video_url,   # MP4 presigned URL — expires 1h
                "script_url": presigned_script_url,  # script JSON presigned URL — expires 1h
                "script":     script,                # full script with start_time/end_time per segment
                "segments":   len(script),
            }),
        }

    except Exception as e:
        print(f"[VIDEO][{job_id}] ERROR: {e}")
        return {
            "statusCode": 500,
            "headers": CORS_HEADERS,
            "body": json.dumps({"status": "error", "message": str(e)}),
        }
