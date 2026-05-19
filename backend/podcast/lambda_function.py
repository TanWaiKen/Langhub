"""
Lambda Function — Language Learning Podcast Pipeline
=====================================================
Handler: lambda_function.lambda_handler

Event payload:
{
    "dialect":        "Cantonese",        (optional)
    "learning_focus": "kopitiam culture", (required)
    "skill_level":    "beginner",         (optional)
    "generate_video": "no"                (optional)
}

Environment variables (set in Lambda console):
    S3_BUCKET           podcast-langhub
    AWS_REGION_NAME     us-east-1
    BEDROCK_MODEL_ID    apac.amazon.nova-lite-v1:0
    POLLY_VOICE_ID      Hiujin
    POLLY_LANGUAGE_CODE yue-CN
    POLLY_ENGINE        neural
"""

import json
import os
import uuid
import boto3

# Make ffmpeg available from Lambda Layer (/opt/bin/ffmpeg)
os.environ["PATH"] = "/opt/bin:" + os.environ.get("PATH", "")

from step1_product_idea import enhance_podcast_content
from step2_script_generation import generate_podcast_script
from step3_tts import generate_audio_from_script
from step4_merge import process_and_merge

S3_BUCKET = os.environ["S3_BUCKET"]
TMP_DIR   = "/tmp"


def lambda_handler(event, context):
    CORS_HEADERS = {
        "Access-Control-Allow-Origin":  "*",
        "Access-Control-Allow-Headers": "Content-Type,X-Amz-Date,Authorization,X-Api-Key,X-Amz-Security-Token",
        "Access-Control-Allow-Methods": "POST, OPTIONS",
    }

    # Handle OPTIONS preflight request
    if event.get("httpMethod") == "OPTIONS":
        return {
            "statusCode": 204,
            "headers": CORS_HEADERS,
            "body": ""
        }

    print("=== LAMBDA DEBUG ===")
    print(f"Event: {json.dumps(event, indent=2)}")
    print(f"HTTP Method: {event.get('httpMethod')}")
    print(f"Body: {event.get('body')}")
    print(f"Headers: {json.dumps(event.get('headers', {}), indent=2)}")

    # --- Parse input ---
    # Handle both Proxy Integration (event['body']) and Direct/Mapping Template (event as dict)
    body = {}
    if isinstance(event.get("body"), str):
        try:
            body = json.loads(event["body"])
        except:
            pass
    elif isinstance(event.get("body"), dict):
        body = event["body"]
    
    # If body is still empty, fall back to the event itself (non-proxy or direct)
    if not body:
        body = event

    dialect        = body.get("dialect", "Cantonese")
    learning_focus = body.get("learning_focus")
    skill_level    = body.get("skill_level", "beginner")
    generate_video = body.get("generate_video", "no")

    if not learning_focus:
        return {
            "statusCode": 400,
            "headers": CORS_HEADERS,
            "body": json.dumps({"status": "error", "message": "learning_focus is required"})
        }

    job_id    = uuid.uuid4().hex[:12]
    audio_dir = f"{TMP_DIR}/{job_id}/audio"
    final_mp3 = f"{TMP_DIR}/{job_id}/podcast_final.mp3"
    final_vtt = f"{TMP_DIR}/{job_id}/podcast_subtitles.vtt"

    os.makedirs(audio_dir, exist_ok=True)
    print(f"[{job_id}] START | dialect={dialect} | focus={learning_focus} | level={skill_level}")

    try:
        # Step 1
        print(f"[{job_id}] Step 1: concept...")
        concept = enhance_podcast_content(dialect=dialect, learning_focus=learning_focus, skill_level=skill_level)

        # Step 2
        print(f"[{job_id}] Step 2: script...")
        script = generate_podcast_script(podcast_concept=concept, dialect=dialect, learning_focus=learning_focus, skill_level=skill_level)
        print(f"[{job_id}] Script: {len(script)} segments")

        # Step 3
        print(f"[{job_id}] Step 3: Polly TTS...")
        generate_audio_from_script(script, output_dir=audio_dir, dialect=dialect)

        # Step 4
        print(f"[{job_id}] Step 4: FFmpeg merge...")
        ok = process_and_merge(script, audio_dir=audio_dir, output_path=final_mp3, vtt_path=final_vtt)
        if not ok:
            raise RuntimeError("FFmpeg merge failed")

        s3_client = boto3.client("s3")

        final_media = final_mp3
        s3_key = f"podcasts/{job_id}/podcast_final.mp3"
        content_type = "audio/mpeg"

        if generate_video.lower() == "yes":
            print(f"[{job_id}] Step 5: Merging with video...")
            video_s3_key = "video/subway_run.mp4"
            local_video = f"{TMP_DIR}/subway_run.mp4"
            final_mp4 = f"{TMP_DIR}/{job_id}/podcast_final.mp4"
            
            # Download background video if not exists
            if not os.path.exists(local_video):
                s3_client.download_file(S3_BUCKET, video_s3_key, local_video)
            
            from step4_merge import merge_with_video
            video_ok = merge_with_video(final_mp3, local_video, final_mp4, final_vtt)
            if not video_ok:
                raise RuntimeError("FFmpeg video merge failed")
            
            final_media = final_mp4
            s3_key = f"podcasts/{job_id}/podcast_final.mp4"
            content_type = "video/mp4"

        # Upload Media
        print(f"[{job_id}] Uploading media to s3://{S3_BUCKET}/{s3_key}...")
        s3_client.upload_file(
            final_media, S3_BUCKET, s3_key,
            ExtraArgs={"ContentType": content_type}
        )

        # Presigned URL — valid for 1 hour
        presigned_media_url = s3_client.generate_presigned_url(
            "get_object",
            Params={"Bucket": S3_BUCKET, "Key": s3_key},
            ExpiresIn=3600,
        )
        print(f"[{job_id}] DONE → {s3_key}")

        return {
            "statusCode": 200,
            "headers": CORS_HEADERS,
            "body": json.dumps({
                "status":     "success",
                "job_id":     job_id,
                "s3_url":     presigned_media_url,
                "script":     script,
                "segments":   len(script),
            })
        }

    except Exception as e:
        print(f"[{job_id}] ERROR: {e}")
        return {
            "statusCode": 500,
            "headers": CORS_HEADERS,
            "body": json.dumps({"status": "error", "message": str(e)})
        }
