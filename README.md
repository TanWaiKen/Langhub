# LangHub

**Preserve your voice, bridge the generations.** LangHub is an AI-powered web app for learning Chinese
heritage dialects — Cantonese, Hokkien, Hakka, Teochew and Mandarin — through real-life Malaysian scenarios
such as ordering at a kopitiam, chatting with family or haggling at the market.

Instead of drilling vocabulary lists, learners pick a dialect and a situation, and LangHub generates a lesson,
quiz, roleplay conversation, podcast and cultural notes around it, all grounded in a curated knowledge base of
dialect phrasebooks and culture references.

## Features

| Area | What it does |
|------|--------------|
| **Heritage (scenario learning)** | Choose a dialect, level and scenario (or upload your own PDF, text or image reference, up to 10 MB) and get a generated lesson with dialogue, romanisation, translations and vocabulary, with Cantonese pronunciation audio from Amazon Polly. |
| **Scenario quiz** | Auto-generated quiz on the lesson you just studied. |
| **Scenario Q&A chat** | Ask follow-up questions about a scenario; answers are retrieved from the knowledge base. |
| **AI roleplay** | Hold a conversation with an AI character in the dialect, with mission goals to complete, voice input (Amazon Transcribe streaming) and spoken replies. |
| **Character builder game** | Build target phrases from Chinese character tiles, with hints, rounds and scoring. |
| **Culture Hub** | Generated two-host podcasts (audio or video with captions in Chinese and English), cultural etiquette cards and a curated YouTube video feed. |
| **Tutors** | Browse human tutor profiles by dialect, or practise with the AI roleplay tutor. |
| **Dashboard & streaks** | Tracks completed activities, XP, daily streaks and a personalised learning path (stored in the browser). |
| **Responsible AI** | Bedrock Guardrails on the conversational features and AI-generated-content notices in the UI. |

## Architecture

```
React + Vite SPA (Amplify Hosting)
        │  HTTPS (Lambda function URLs)            Cognito guest credentials
        ▼                                                    │
 ┌──────────────────────── AWS Lambda (Python 3.12) ───────┐ ▼
 │ scenario_text · polly_tts · roleplay · scenario_qa      │ Amazon Transcribe
 │ podcast audio/video · cultural_etiquette · videos       │ (streaming voice input)
 └───────┬───────────────┬──────────────┬──────────────────┘
         ▼               ▼              ▼
  Amazon Bedrock     Amazon Polly    Amazon S3 (media, KB documents, cache)
  Nova Pro / Lite    (TTS)               │
  + Guardrails                           ▼
  + Knowledge Base ◄──────────── S3 Vectors index
```

- **Lambda function URLs** are used instead of API Gateway because podcast generation takes 30–90 s,
  longer than API Gateway's ~30 s limit. Each function has a reserved-concurrency cap to bound Bedrock spend.
- **Knowledge base** uses S3 Vectors as the vector store (no always-on OpenSearch cost). Its sources are
  CC BY-SA phrasebooks and articles from Wikivoyage, Wikibooks and Wikipedia.
- **Podcast pipeline**: concept (Nova Lite) → two-host dialect script → Polly TTS per segment → ffmpeg merge
  (optionally over a background video) → S3 presigned URL.
- All infrastructure is defined in one CloudFormation/SAM template, [infra/template.yaml](infra/template.yaml).

## Tech stack

- **Frontend:** React 19, TypeScript, Vite, Tailwind CSS 4, shadcn/ui, Motion, React Router, Recharts, pdf.js, AWS SDK v3
- **Backend:** Python 3.12 on AWS Lambda, Amazon Bedrock (Nova Pro, Nova Lite, Knowledge Bases, Guardrails),
  Amazon Polly, Amazon Transcribe, Amazon S3 / S3 Vectors, Amazon Cognito, YouTube Data API v3
- **Infra:** AWS CloudFormation (SAM), AWS Amplify Hosting, a Python deploy script

## Repository layout

```
.
├── frontend/                 React app
│   └── src/
│       ├── components/       Pages and UI (Heritage, Culture Hub, Roleplay, Games, Dashboard, …)
│       ├── services/         API clients for each backend function + local progress tracking
│       ├── hooks/            Game state, Transcribe streaming
│       └── data/             Roleplay scenarios, character-builder rounds
├── backend/
│   ├── scenario_text/        Lesson, quiz and game content generation (Bedrock)
│   ├── polly_tts/            Pronunciation audio (Polly)
│   ├── roleplay/             AI roleplay conversations (Bedrock + knowledge base + guardrail)
│   ├── scenario_qa/          Knowledge-base Q&A chat
│   ├── podcast/              Podcast audio/video pipeline (lambda_audio.py, lambda_video.py)
│   ├── cultural_etiquette/   Cultural etiquette cards
│   ├── videos/               Culture Hub YouTube feed (cached in S3)
│   └── quiz_text/            Standalone quiz generator (not used by the frontend)
└── infra/                    CloudFormation template + one-command deploy script
```

Most backend folders contain `lambda_deployment/` (the deployed handler, `config/` and `services/`) and,
where present, `local/` scripts for running generation from the command line and `tests/`.

## Getting started

### Prerequisites

- Node.js 20+ and npm
- Python 3.10+
- AWS CLI v2 with a profile that can create IAM roles, and access to Amazon Nova models in Bedrock

### Deploy everything to AWS

One command builds the Lambdas, deploys the stack, loads and ingests the knowledge base, and publishes the
frontend to Amplify:

```powershell
python infra/deploy.py --profile <your-profile> --region us-east-1
```

Useful flags: `--skip-backend`, `--skip-kb`, `--skip-frontend`, `--stack NAME`, and
`--youtube-api-key KEY` to enable the Culture Hub video feed. See [infra/README.md](infra/README.md) for
details and tear-down steps.

### Run the frontend locally

```powershell
cd frontend
npm install
copy .env.local.example .env.local   # then fill in the endpoints from the stack outputs
npm run dev
```

`deploy.py` writes the endpoint values to `frontend/.env.production.local`; copy them into `.env.local`.
Never put AWS access keys in `VITE_*` variables — they are bundled into the public site.

### Tests

```powershell
# Frontend
cd frontend
npx vitest run

# Backend (from a backend feature folder, e.g. backend/roleplay)
python -m pytest tests
```

## Notes

- Learning progress, XP and streaks are stored in the browser's `localStorage`; there is no user database yet.
- Generated lessons, podcasts and roleplay replies are AI-generated and may contain mistakes; the app labels them as such.
- Knowledge-base sources are licensed CC BY-SA 4.0; their list lives in `KB_SOURCES` in [infra/deploy.py](infra/deploy.py).
