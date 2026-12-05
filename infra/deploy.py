"""
Deploy LangHub to AWS: backend stack, knowledge-base documents and the frontend.

    python infra/deploy.py --profile ec1 --region us-east-1

Every step is idempotent, so re-running after a sandbox reset rebuilds everything:
  1. Stage Lambda sources from backend/ into infra/.build/functions
  2. Build the ffmpeg Lambda layer (downloaded once, cached in infra/.build)
  3. Package + deploy infra/template.yaml with CloudFormation
  4. Fetch knowledge-base documents, upload them and run an ingestion job
  5. Upload the podcast background video
  6. Build the frontend against the stack's endpoints and publish it to Amplify

Requirements: AWS CLI v2, Python 3.10+, Node.js/npm.
"""

import argparse
import json
import os
import re
import shutil
import stat
import subprocess
import sys
import tarfile
import time
import urllib.parse
import urllib.request
import zipfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
INFRA = ROOT / "infra"
BUILD = INFRA / ".build"
BACKEND = ROOT / "backend"
FRONTEND = ROOT / "frontend"

FFMPEG_URL = "https://johnvansickle.com/ffmpeg/releases/ffmpeg-release-amd64-static.tar.xz"
USER_AGENT = "LangHub-deploy/1.0 (https://github.com/TanWaiKen/Langhub)"

# Standard Lambda layout: handler.py + config/ + services/
LAMBDA_DIRS = {
    "scenario_text": BACKEND / "scenario_text" / "lambda_deployment",
    "polly_tts": BACKEND / "polly_tts" / "lambda_deployment",
    "roleplay": BACKEND / "roleplay" / "lambda_deployment",
    "scenario_qa": BACKEND / "scenario_qa" / "lambda_deployment",
    "cultural_etiquette": BACKEND / "cultural_etiquette" / "lambda_deployment",
    "videos": BACKEND / "videos" / "lambda_deployment",
}
PODCAST_FILES = [
    "lambda_audio.py",
    "lambda_video.py",
    "step1_product_idea.py",
    "step2_script_generation.py",
    "step3_tts.py",
    "step4_merge.py",
]

# Freely licensed (CC BY-SA 4.0) references used as the knowledge base "textbooks".
KB_SOURCES = [
    ("en.wikivoyage.org", "Cantonese phrasebook"),
    ("en.wikivoyage.org", "Minnan phrasebook"),
    ("en.wikivoyage.org", "Hakka phrasebook"),
    ("en.wikivoyage.org", "Teochew phrasebook"),
    ("en.wikivoyage.org", "Chinese phrasebook"),
    ("en.wikibooks.org", "Cantonese/Lesson 1"),
    ("en.wikipedia.org", "Malaysian Cantonese"),
    ("en.wikipedia.org", "Penang Hokkien"),
    ("en.wikipedia.org", "Southern Peninsular Malaysian Hokkien"),
    ("en.wikipedia.org", "Malaysian Mandarin"),
    ("en.wikipedia.org", "Hakka Chinese"),
    ("en.wikipedia.org", "Teochew Min"),
    ("en.wikipedia.org", "Cantonese grammar"),
    ("en.wikipedia.org", "Jyutping"),
    ("en.wikipedia.org", "Kopitiam"),
    ("en.wikipedia.org", "Malaysian Chinese"),
    ("en.wikipedia.org", "Chinese honorifics"),
]

# Stack output -> frontend build variable (outputs missing from the stack are left unset)
FRONTEND_ENV = {
    "TranscribeIdentityPoolId": "VITE_COGNITO_IDENTITY_POOL_ID",
    "ScenarioTextUrl": "VITE_SCENARIO_TEXT_ENDPOINT",
    "PollyTtsUrl": "VITE_POLLY_TTS_ENDPOINT",
    "RoleplayUrl": "VITE_ROLEPLAY_ENDPOINT",
    "ScenarioQaUrl": "VITE_SCENARIO_QA_ENDPOINT",
    "PodcastAudioUrl": "VITE_PODCAST_AUDIO_ENDPOINT",
    "PodcastVideoUrl": "VITE_PODCAST_VIDEO_ENDPOINT",
    "EtiquetteUrl": "VITE_ETIQUETTE_ENDPOINT",
    "VideosUrl": "VITE_VIDEOS_ENDPOINT",
}


class Aws:
    def __init__(self, profile: str, region: str):
        self.base = ["--region", region] + (["--profile", profile] if profile else [])
        self.region = region

    def run(self, *args: str, check: bool = True, stream: bool = False):
        cmd = ["aws", *args, *self.base]
        if stream:
            result = subprocess.run(cmd)
            if check and result.returncode != 0:
                sys.exit(f"Command failed: aws {' '.join(args)}")
            return result.returncode == 0
        result = subprocess.run(cmd + ["--output", "json"], capture_output=True, text=True, encoding="utf-8")
        if result.returncode != 0:
            if check:
                sys.exit(f"Command failed: aws {' '.join(args)}\n{result.stderr}")
            return None
        return json.loads(result.stdout) if result.stdout.strip() else {}


def step(title: str) -> None:
    print(f"\n=== {title} ===", flush=True)


def download(url: str, dest: Path) -> None:
    print(f"Downloading {url}", flush=True)
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    tmp = dest.with_suffix(dest.suffix + ".part")
    with urllib.request.urlopen(request, timeout=300) as response, open(tmp, "wb") as out:
        shutil.copyfileobj(response, out)
    tmp.replace(dest)


def zip_directory(src: Path, dest: Path) -> None:
    with zipfile.ZipFile(dest, "w", zipfile.ZIP_DEFLATED) as zf:
        for path in sorted(src.rglob("*")):
            if path.is_file():
                zf.write(path, path.relative_to(src).as_posix())


# ---------------------------------------------------------------------------
# Backend
# ---------------------------------------------------------------------------

def stage_functions() -> None:
    step("Staging Lambda sources")
    functions_dir = BUILD / "functions"
    shutil.rmtree(functions_dir, ignore_errors=True)
    ignore = shutil.ignore_patterns("__pycache__", "*.pyc")

    for name, src in LAMBDA_DIRS.items():
        dest = functions_dir / name
        dest.mkdir(parents=True)
        shutil.copy2(src / "handler.py", dest)
        for package in ("config", "services"):
            if (src / package).is_dir():
                shutil.copytree(src / package, dest / package, ignore=ignore)
        print(f"  {name}")

    podcast = functions_dir / "podcast"
    podcast.mkdir(parents=True)
    for filename in PODCAST_FILES:
        shutil.copy2(BACKEND / "podcast" / filename, podcast)
    print("  podcast")


def build_ffmpeg_layer() -> None:
    step("ffmpeg layer")
    layer_zip = BUILD / "ffmpeg-layer.zip"
    if layer_zip.exists():
        print(f"  Using cached {layer_zip.relative_to(ROOT)}")
        return

    archive = BUILD / "ffmpeg-static.tar.xz"
    if not archive.exists():
        download(FFMPEG_URL, archive)

    with tarfile.open(archive) as tar:
        member = next(m for m in tar.getmembers() if m.isfile() and m.name.endswith("/ffmpeg"))
        binary = tar.extractfile(member).read()

    # Mark the entry as a Unix executable; zips written on Windows otherwise lose the exec bit.
    info = zipfile.ZipInfo("bin/ffmpeg", date_time=time.localtime()[:6])
    info.create_system = 3
    info.external_attr = (stat.S_IFREG | 0o755) << 16
    info.compress_type = zipfile.ZIP_DEFLATED
    with zipfile.ZipFile(layer_zip, "w") as zf:
        zf.writestr(info, binary)
    print(f"  Built {layer_zip.relative_to(ROOT)} ({layer_zip.stat().st_size / 1e6:.1f} MB)")


def deploy_stack(aws: Aws, stack: str, youtube_api_key: str | None) -> dict:
    account = aws.run("sts", "get-caller-identity")["Account"]
    artifacts = f"{stack}-artifacts-{account}-{aws.region}"

    step(f"Artifacts bucket s3://{artifacts}")
    if aws.run("s3api", "head-bucket", "--bucket", artifacts, check=False) is None:
        args = ["s3api", "create-bucket", "--bucket", artifacts]
        if aws.region != "us-east-1":
            args += ["--create-bucket-configuration", f"LocationConstraint={aws.region}"]
        aws.run(*args)
        print("  Created")

    step("Packaging template")
    packaged = BUILD / "packaged.yaml"
    aws.run(
        "cloudformation", "package",
        "--template-file", str(INFRA / "template.yaml"),
        "--s3-bucket", artifacts,
        "--s3-prefix", stack,
        "--output-template-file", str(packaged),
        stream=True,
    )

    step(f"Deploying stack {stack}")
    # Parameters left out keep their previous value on an existing stack
    overrides = ["--parameter-overrides", f"YouTubeApiKey={youtube_api_key}"] if youtube_api_key else []
    aws.run(
        "cloudformation", "deploy",
        "--template-file", str(packaged),
        "--stack-name", stack,
        "--capabilities", "CAPABILITY_IAM", "CAPABILITY_AUTO_EXPAND",
        "--no-fail-on-empty-changeset",
        *overrides,
        stream=True,
    )
    return stack_outputs(aws, stack)


def stack_outputs(aws: Aws, stack: str) -> dict:
    stacks = aws.run("cloudformation", "describe-stacks", "--stack-name", stack)["Stacks"]
    return {o["OutputKey"]: o["OutputValue"] for o in stacks[0].get("Outputs", [])}


# ---------------------------------------------------------------------------
# Knowledge base + media
# ---------------------------------------------------------------------------

def fetch_kb_docs() -> Path:
    step("Fetching knowledge-base documents")
    out_dir = BUILD / "kb-docs"
    out_dir.mkdir(parents=True, exist_ok=True)

    for host, title in KB_SOURCES:
        slug = re.sub(r"[^A-Za-z0-9]+", "_", f"{host.split('.')[1]}_{title}").strip("_").lower()
        path = out_dir / f"{slug}.md"
        if path.exists():
            continue

        query = urllib.parse.urlencode({
            "action": "query", "prop": "extracts", "explaintext": 1, "exsectionformat": "wiki",
            "redirects": 1, "titles": title, "format": "json", "formatversion": 2,
        })
        request = urllib.request.Request(f"https://{host}/w/api.php?{query}", headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(request, timeout=60) as response:
            page = json.load(response)["query"]["pages"][0]

        text = page.get("extract", "").strip()
        if not text:
            print(f"  SKIP {host} / {title} (no content)")
            continue

        # "== Heading ==" -> "## Heading" so the chunker sees document structure
        text = re.sub(r"^(=+)\s*(.*?)\s*\1\s*$", lambda m: "#" * len(m.group(1)) + " " + m.group(2), text, flags=re.M)
        source_url = f"https://{host}/wiki/{urllib.parse.quote(page['title'].replace(' ', '_'))}"
        header = (
            f"# {page['title']}\n\n"
            f"Source: {source_url}\n"
            f"License: CC BY-SA 4.0 - text by Wikimedia contributors\n\n"
        )
        path.write_text(header + text + "\n", encoding="utf-8")
        print(f"  {path.name} ({len(text):,} chars)")
        time.sleep(0.5)  # be polite to the Wikimedia API

    return out_dir


def sync_knowledge_base(aws: Aws, outputs: dict) -> None:
    docs = fetch_kb_docs()

    step("Uploading knowledge-base documents")
    aws.run("s3", "sync", str(docs), f"s3://{outputs['KnowledgeBucketName']}/", "--delete", stream=True)

    step("Ingesting knowledge base")
    job = aws.run(
        "bedrock-agent", "start-ingestion-job",
        "--knowledge-base-id", outputs["KnowledgeBaseId"],
        "--data-source-id", outputs["KnowledgeDataSourceId"],
    )["ingestionJob"]
    while job["status"] in ("STARTING", "IN_PROGRESS"):
        time.sleep(10)
        job = aws.run(
            "bedrock-agent", "get-ingestion-job",
            "--knowledge-base-id", outputs["KnowledgeBaseId"],
            "--data-source-id", outputs["KnowledgeDataSourceId"],
            "--ingestion-job-id", job["ingestionJobId"],
        )["ingestionJob"]
        print(f"  {job['status']}", flush=True)
    print(f"  Statistics: {json.dumps(job.get('statistics', {}))}")
    if job["status"] != "COMPLETE":
        sys.exit(f"Ingestion failed: {job.get('failureReasons')}")


def upload_media(aws: Aws, outputs: dict) -> None:
    # 720p H.264 copy of assets/videoplayback.mp4 (the AV1 original doesn't play on older
    # Apple devices, and lambda_video stream-copies the background into every podcast)
    step("Uploading podcast background video")
    aws.run(
        "s3", "cp", str(INFRA / "assets" / "videoplayback_720p.mp4"),
        f"s3://{outputs['MediaBucketName']}/video/videoplayback.mp4",
        "--content-type", "video/mp4",
        stream=True,
    )


# ---------------------------------------------------------------------------
# Frontend
# ---------------------------------------------------------------------------

def deploy_frontend(aws: Aws, outputs: dict) -> None:
    step("Building frontend")
    env_lines = [f"VITE_AWS_REGION={aws.region}"]
    env_lines += [f"{var}={outputs[key]}" for key, var in FRONTEND_ENV.items() if key in outputs]
    env_file = FRONTEND / ".env.production.local"
    env_file.write_text("# Generated by infra/deploy.py - do not edit\n" + "\n".join(env_lines) + "\n", encoding="utf-8")
    print(f"  Wrote {env_file.relative_to(ROOT)}")

    npm = shutil.which("npm") or sys.exit("npm not found on PATH")
    if not (FRONTEND / "node_modules").is_dir():
        subprocess.run([npm, "ci"], cwd=FRONTEND, check=True)
    subprocess.run([npm, "run", "build"], cwd=FRONTEND, check=True)

    step("Publishing to Amplify")
    site_zip = BUILD / "frontend.zip"
    zip_directory(FRONTEND / "dist", site_zip)

    app_id = outputs["WebAppId"]
    deployment = aws.run("amplify", "create-deployment", "--app-id", app_id, "--branch-name", "main")
    upload = urllib.request.Request(
        deployment["zipUploadUrl"], data=site_zip.read_bytes(), method="PUT",
        headers={"Content-Type": "application/zip"},
    )
    urllib.request.urlopen(upload, timeout=300).close()
    aws.run("amplify", "start-deployment", "--app-id", app_id, "--branch-name", "main", "--job-id", deployment["jobId"])

    status = "PENDING"
    while status in ("PENDING", "PROVISIONING", "RUNNING", "CREATED"):
        time.sleep(5)
        status = aws.run(
            "amplify", "get-job", "--app-id", app_id, "--branch-name", "main", "--job-id", deployment["jobId"],
        )["job"]["summary"]["status"]
        print(f"  {status}", flush=True)
    if status != "SUCCEED":
        sys.exit(f"Amplify deployment finished with status {status}")


# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--profile", default="ec1", help="AWS CLI profile (default: ec1)")
    parser.add_argument("--region", default="us-east-1", help="AWS region (default: us-east-1)")
    parser.add_argument("--stack", default="langhub", help="CloudFormation stack name (default: langhub)")
    parser.add_argument(
        "--youtube-api-key", default=os.environ.get("YOUTUBE_API_KEY"),
        help="YouTube Data API v3 key for the video feed (default: $YOUTUBE_API_KEY; omit to keep the current one)",
    )
    parser.add_argument("--skip-backend", action="store_true", help="Reuse the existing stack outputs")
    parser.add_argument("--skip-kb", action="store_true", help="Skip knowledge-base upload/ingestion")
    parser.add_argument("--skip-frontend", action="store_true", help="Skip the frontend build/publish")
    args = parser.parse_args()

    aws = Aws(args.profile, args.region)
    BUILD.mkdir(parents=True, exist_ok=True)

    if args.skip_backend:
        outputs = stack_outputs(aws, args.stack)
    else:
        stage_functions()
        build_ffmpeg_layer()
        outputs = deploy_stack(aws, args.stack, args.youtube_api_key)
        upload_media(aws, outputs)

    if not args.skip_kb:
        sync_knowledge_base(aws, outputs)

    if not args.skip_frontend:
        deploy_frontend(aws, outputs)

    step("Done")
    print(f"  Website: {outputs['WebUrl']}")


if __name__ == "__main__":
    main()
