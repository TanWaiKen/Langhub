"""Step 4: Audio Post-Processing & Merge via FFmpeg (Lambda version)
FFmpeg binary provided by Lambda Layer at /opt/bin/ffmpeg.
"""

import os
import re
import sys
import subprocess
from pathlib import Path

# FFmpeg from Lambda Layer
FFMPEG = os.environ.get("FFMPEG_PATH", "/opt/bin/ffmpeg")

# Voice configs (locked in from pitch experiments)
# Host 1 = MALE  → -5.5 semitones, 1.1x tempo
# Host 2 = FEMALE → +1 semitone, 1.07x tempo
HOST1_SPEAKER     = "Host 1"
HOST1_PITCH_RATIO = 2 ** (-5.5 / 12)   # ≈ 0.727273
HOST1_TEMPO       = 1.1

HOST2_SPEAKER     = "Host 2"
HOST2_PITCH_RATIO = 2 ** (1.0 / 12)    # ≈ 1.059463
HOST2_TEMPO       = 1.07


def get_duration(file_path: str) -> float:
    cmd = [FFMPEG, "-i", file_path]
    result = subprocess.run(cmd, capture_output=True, text=True)
    match = re.search(r"Duration: (\d{2}):(\d{2}):(\d{2}\.\d+)", result.stderr)
    if match:
        h, m, s = match.groups()
        return int(h) * 3600 + int(m) * 60 + float(s)
    return 0.0


def format_vtt_time(seconds: float) -> str:
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    s = int(seconds % 60)
    ms = int((seconds % 1) * 1000)
    return f"{h:02d}:{m:02d}:{s:02d}.{ms:03d}"


def _apply_voice(input_path: str, output_path: str, pitch_ratio: float, tempo: float) -> bool:
    # Standard FFmpeg fallback since `rubberband` is rarely in Lambda FFmpeg builds.
    # Polly's sample rate is 24000 Hz. asetrate changes pitch and tempo, so we compensate tempo.
    new_rate = int(24000 * pitch_ratio)
    atempo_val = tempo / pitch_ratio
    af = f"asetrate={new_rate},aresample=24000,atempo={atempo_val:.4f}"
    
    cmd = [FFMPEG, "-y", "-i", input_path, "-af", af, "-q:a", "2", output_path]
    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"  FFmpeg error: {result.stderr[-300:]}", file=sys.stderr)
        return False
    return True


def _concat(file_list: list[str], output_path: str) -> bool:
    concat_list = str(Path(output_path).parent / "_concat_list.txt")
    with open(concat_list, "w") as f:
        for p in file_list:
            f.write(f"file '{p}'\n")

    cmd = [FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", concat_list, "-c", "copy", output_path]
    result = subprocess.run(cmd, capture_output=True, text=True)
    Path(concat_list).unlink(missing_ok=True)

    if result.returncode != 0:
        print(f"  FFmpeg concat error: {result.stderr[-300:]}", file=sys.stderr)
        return False
    return True


def process_and_merge(
    script: list[dict],
    audio_dir: str = "/tmp/audio",
    output_path: str = "/tmp/podcast_final.mp3",
    vtt_path: str = "/tmp/podcast_subtitles.vtt",
) -> bool:
    """Pitch-shift each speaker then concatenate into final MP3."""
    audio_dir_path = Path(audio_dir)
    processed: list[str] = []
    total = len(script)

    for i, segment in enumerate(script, start=1):
        speaker      = segment.get("speaker", "").strip()
        safe_speaker = re.sub(r"[^\w\-]", "_", speaker)
        src          = audio_dir_path / f"{i:03d}_{safe_speaker}.mp3"

        if not src.exists():
            print(f"  [{i}/{total}] WARNING: Missing {src}", file=sys.stderr)
            continue

        if "Host 1" in speaker:
            out = str(audio_dir_path / f"{i:03d}_{safe_speaker}_m.mp3")
            ok  = _apply_voice(str(src), out, HOST1_PITCH_RATIO, HOST1_TEMPO)
            print(f"  [{i}/{total}] {speaker} → male (-5.5st, 1.1x)")
        elif "Host 2" in speaker:
            out = str(audio_dir_path / f"{i:03d}_{safe_speaker}_f.mp3")
            ok  = _apply_voice(str(src), out, HOST2_PITCH_RATIO, HOST2_TEMPO)
            print(f"  [{i}/{total}] {speaker} → female (+1st, 1.07x)")
        else:
            out = str(src)
            ok  = True

        processed.append(out if ok else str(src))

    if not processed:
        print("No audio files to merge.", file=sys.stderr)
        return False

    print(f"Step 4: Merging {len(processed)} segments → {output_path}")
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    
    # Generate VTT Subtitles
    current_time = 0.0
    vtt_lines = ["WEBVTT", ""]
    for i, (out_path, segment) in enumerate(zip(processed, script), start=1):
        dur = get_duration(out_path)
        end_time = current_time + dur
        
        start_str = format_vtt_time(current_time)
        end_str = format_vtt_time(end_time)
        speaker = segment.get("speaker", "Host").strip()
        text = segment.get("script", "").strip()
        
        # Inject exact timestamps into the script object so the frontend can use them
        segment["start_time"] = round(current_time, 2)
        segment["end_time"]   = round(end_time, 2)
        
        vtt_lines.append(f"{i}")
        vtt_lines.append(f"{start_str} --> {end_str}")
        vtt_lines.append(f"{speaker}: {text}")
        vtt_lines.append("")
        
        current_time = end_time
        
    with open(vtt_path, "w", encoding="utf-8") as f:
        f.write("\n".join(vtt_lines))

    return _concat(processed, output_path)

def merge_with_video(audio_path: str, video_path: str, output_path: str, vtt_path: str = None) -> bool:
    """Merge final audio with a looping background video, embedding subtitles."""
    cmd = [
        FFMPEG, "-y",
        "-stream_loop", "-1",
        "-i", video_path,
        "-i", audio_path,
    ]
    
    if vtt_path and os.path.exists(vtt_path):
        cmd.extend(["-i", vtt_path])
        cmd.extend([
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "128k",
            "-c:s", "mov_text",
            "-map", "0:v:0",
            "-map", "1:a:0",
            "-map", "2:s:0",
            "-shortest",
            output_path
        ])
    else:
        cmd.extend([
            "-c:v", "copy",
            "-c:a", "aac",
            "-b:a", "128k",
            "-map", "0:v:0",
            "-map", "1:a:0",
            "-shortest",
            output_path
        ])

    result = subprocess.run(cmd, capture_output=True, text=True)
    if result.returncode != 0:
        print(f"  FFmpeg video merge error: {result.stderr[-300:]}", file=sys.stderr)
        return False
    return True
