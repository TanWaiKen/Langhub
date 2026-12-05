# LangHub infrastructure

Everything the app needs in AWS is defined in [template.yaml](template.yaml) and deployed by
[deploy.py](deploy.py). Nothing has to be created by hand, so a fresh account can be rebuilt with one command.

```powershell
python infra/deploy.py --profile ec1 --region us-east-1
```

Requirements: AWS CLI v2 (with a profile that can create IAM roles), Python 3.10+, Node.js/npm.

| Flag | Use |
|------|-----|
| `--skip-backend` | Frontend/knowledge-base only; reuses the existing stack outputs |
| `--skip-kb` | Skip fetching/uploading/ingesting the knowledge-base documents |
| `--skip-frontend` | Backend only |
| `--stack NAME` | Deploy a second copy (default `langhub`) |
| `--youtube-api-key KEY` | Enable the Culture Hub video feed (or set `$env:YOUTUBE_API_KEY`). Only needed once per stack — later deploys keep the stored key |

## What gets deployed

| Feature | Backend source | AWS |
|---------|----------------|-----|
| Scenario text, quiz, character game | `backend/scenario_text` | Lambda + Bedrock Nova Pro |
| Pronunciation audio | `backend/polly_tts` | Lambda + Polly (Hiujin, Cantonese) |
| Roleplay | `backend/roleplay` | Lambda + Nova Pro + knowledge base + guardrail |
| Scenario Q&A chat | `backend/scenario_qa` | Lambda + knowledge base + Nova Pro + guardrail |
| Podcast audio / video | `backend/podcast` (`lambda_audio.py`, `lambda_video.py`) | Lambda + Nova Lite + Polly + ffmpeg layer + S3 |
| Cultural etiquette cards | `backend/cultural_etiquette` | Lambda + Nova Pro |
| Culture Hub videos (only with a YouTube key) | `backend/videos` | Lambda + YouTube Data API v3, results cached 12 h in S3 |
| Voice input (roleplay) | browser | Transcribe streaming via Cognito guest credentials |
| Website | `frontend/` | Amplify Hosting (manual deploy, no Git connection) |

Each Lambda is exposed through a **function URL** rather than API Gateway, because API Gateway cuts requests
off at ~30 s and podcast generation takes 30-90 s. Function URLs are public with no auth, so every function
has a reserved-concurrency cap to bound Bedrock spend.

The knowledge base uses **S3 Vectors** as its vector store (no always-on OpenSearch cost). Its "textbooks" are
CC BY-SA phrasebooks and articles from Wikivoyage, Wikibooks and Wikipedia, listed in `KB_SOURCES` in
`deploy.py`; edit that list and re-run to change them.

The frontend reads every endpoint from `VITE_*` variables; `deploy.py` writes them to
`frontend/.env.production.local` from the stack outputs. For local development copy those values into
`frontend/.env.local` (see `frontend/.env.local.example`).

## YouTube API key

Without a key the videos function is not created and the Culture Hub shows built-in sample videos.
To get one: Google Cloud Console → create a project → APIs & Services → Library → enable
**YouTube Data API v3** → Credentials → Create credentials → API key, then restrict the key to that API.
The free quota is 10,000 units/day; an uncached feed request costs 200, hence the S3 cache.

## Not included

- `backend/quiz_text` — not called by the frontend (quizzes go through `scenario_text`).
- `backend/podcast/lambda_function.py` — superseded by `lambda_audio.py` / `lambda_video.py`.

## Tear down

```powershell
aws cloudformation delete-stack --stack-name langhub --profile ec1 --region us-east-1
```

Empty the two S3 buckets first (stack outputs `MediaBucketName`, `KnowledgeBucketName`) or the delete will stop on them.
