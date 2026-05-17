# createPodcast API Documentation

**Endpoint:** `https://ivwm64zn4i.execute-api.us-east-1.amazonaws.com/default/createPodcast`  
**Method:** `POST`  
**Content-Type:** `application/json`

---

## Overview

This API generates a language-learning podcast as an MP3 file. It runs a 4-step pipeline:

1. **Concept generation** — Creates a podcast concept using Amazon Bedrock (Nova Lite)
2. **Script generation** — Produces a two-host dialogue script in the target dialect
3. **Text-to-Speech** — Converts each segment to audio via Amazon Polly
4. **Merge** — Pitch-shifts voices (male/female) and concatenates into a final MP3

The final MP3 and script JSON are uploaded to S3. Presigned URLs (valid for 1 hour) are returned, along with the inline script for subtitles.

---

## Request Body

```json
{
  "learning_focus": "kopitiam culture",
  "dialect": "Cantonese",
  "skill_level": "beginner",
  "generate_video": "no"
}
```

### Parameters

| Parameter        | Type   | Required | Default       | Description                                                                                              |
| ---------------- | ------ | -------- | ------------- | -------------------------------------------------------------------------------------------------------- |
| `learning_focus` | string | **Yes**  | —             | The topic/scenario for the podcast (e.g. `"kopitiam culture"`, `"ordering dim sum"`, `"taking the LRT"`) |
| `dialect`        | string | No       | `"Cantonese"` | The dialect to generate. Supported: `"Cantonese"`, `"Mandarin"`                                          |
| `skill_level`    | string | No       | `"beginner"`  | Learner level. Supported: `"beginner"`, `"intermediate"`, `"advanced"`                                   |
| `generate_video` | string | No       | `"no"`        | If `"yes"`, merges the audio with a background video (subway_run.mp4) and returns an MP4                 |

### `learning_focus` examples

- `"kopitiam culture"`
- `"ordering dim sum at a restaurant"`
- `"shopping at a wet market"`
- `"taking the LRT in KL"`
- `"celebrating Chinese New Year"`

---

## Response

### Success — `200 OK`

```json
{
  "status": "success",
  "job_id": "a3f9c12b8e01",
  "s3_url": "https://podcast-langhub.s3.amazonaws.com/podcasts/a3f9c12b8e01/podcast_final.mp3?X-Amz-Algorithm=...",
  "script": [
    {
      "segment": "Introduction",
      "speaker": "Host 1",
      "script": "Let's learn about kopitiam culture!",
      "start_time": 0.0,
      "end_time": 4.5
    }
  ],
  "segments": 17
}
```

| Field      | Type   | Description                                                                                         |
| ---------- | ------ | --------------------------------------------------------------------------------------------------- |
| `status`   | string | `"success"`                                                                                         |
| `job_id`   | string | Unique 12-char hex ID for this generation job                                                       |
| `s3_url`   | string | Presigned URL to stream/download the media (expires in 1h)                                          |
| `script`   | array  | Full script inline (array of objects with `segment`, `speaker`, `script`, `start_time`, `end_time`) |
| `segments` | number | Number of dialogue segments in the podcast                                                          |

### Error — `400 Bad Request`

Returned when `learning_focus` is missing.

```json
{
  "status": "error",
  "message": "learning_focus is required"
}
```

### Error — `500 Internal Server Error`

Returned when the pipeline fails (Bedrock, Polly, or FFmpeg error).

```json
{
  "status": "error",
  "message": "FFmpeg merge failed"
}
```

---

## Notes

- **Generation time:** Expect 30–90 seconds depending on script length. Plan for async handling on the frontend.
- **Dialect support:** Only `"Cantonese"` and `"Mandarin"` are currently supported. Other dialects (Hokkien, Hakka) are not yet available.
- **Cultural context:** All content is generated for the **Malaysian Chinese community** context, not Hong Kong or Taiwan.
- **Voices:** Host 1 is male (pitch-shifted down), Host 2 is female (pitch-shifted up). Both use Amazon Polly neural voices.

---

## Frontend Integration (TypeScript)

### Types

```typescript
// types/podcast.ts

export type Dialect = "Cantonese" | "Mandarin";
export type SkillLevel = "beginner" | "intermediate" | "advanced";

export interface CreatePodcastRequest {
  learning_focus: string;
  dialect?: Dialect;
  skill_level?: SkillLevel;
  generate_video?: "yes" | "no";
}

export interface ScriptSegment {
  segment: string;
  speaker: string;
  script: string;
  start_time: number;
  end_time: number;
}

export interface CreatePodcastResponse {
  status: "success";
  job_id: string;
  s3_url: string;
  script: ScriptSegment[];
  segments: number;
}

export interface CreatePodcastError {
  status: "error";
  message: string;
}
```

### API Client

```typescript
// lib/podcastApi.ts

import type {
  CreatePodcastRequest,
  CreatePodcastResponse,
  CreatePodcastError,
} from "@/types/podcast";

const API_URL =
  "https://ezjwdrguw5.execute-api.us-east-1.amazonaws.com/default/createPodcast";

export async function createPodcast(
  params: CreatePodcastRequest,
): Promise<CreatePodcastResponse> {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(params),
  });

  const data: CreatePodcastResponse | CreatePodcastError =
    await response.json();

  if (!response.ok || data.status === "error") {
    throw new Error((data as CreatePodcastError).message ?? "Unknown error");
  }

  return data as CreatePodcastResponse;
}
```

### React Component Example

```tsx
// components/PodcastGenerator.tsx

import { useState, useRef } from "react";
import { createPodcast } from "@/lib/podcastApi";
import type {
  CreatePodcastRequest,
  CreatePodcastResponse,
  ScriptSegment,
} from "@/types/podcast";

function PlayerWithCaptions({
  url,
  script,
  isVideo,
}: {
  url: string;
  script: ScriptSegment[];
  isVideo: boolean;
}) {
  const [currentTime, setCurrentTime] = useState(0);

  // Find the active caption based on the current video/audio time
  const activeSegment = script.find(
    (s) => currentTime >= s.start_time && currentTime <= s.end_time,
  );

  return (
    <div
      style={{
        position: "relative",
        width: "320px",
        background: "#000",
        borderRadius: "8px",
        overflow: "hidden",
      }}
    >
      {isVideo ? (
        <video
          controls
          src={url}
          width="100%"
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        />
      ) : (
        <audio
          controls
          src={url}
          style={{ width: "100%" }}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        />
      )}

      {/* Dynamic Caption Overlay */}
      {activeSegment && (
        <div
          style={{
            position: "absolute",
            bottom: isVideo ? "60px" : "10px", // Push up above video controls
            left: "5%",
            width: "90%",
            textAlign: "center",
            background: "rgba(0, 0, 0, 0.7)",
            color: "white",
            padding: "8px",
            borderRadius: "4px",
            fontFamily: "sans-serif",
            fontSize: "14px",
            pointerEvents: "none",
          }}
        >
          <strong style={{ color: "#4ade80" }}>{activeSegment.speaker}:</strong>
          <br />
          {activeSegment.script}
        </div>
      )}
    </div>
  );
}

export function PodcastGenerator() {
  const [form, setForm] = useState<CreatePodcastRequest>({
    learning_focus: "",
    dialect: "Cantonese",
    skill_level: "beginner",
    generate_video: "no",
  });
  const [result, setResult] = useState<CreatePodcastResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await createPodcast(form);
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "10px",
          maxWidth: "320px",
        }}
      >
        <input
          type="text"
          placeholder="Learning focus (e.g. kopitiam culture)"
          value={form.learning_focus}
          onChange={(e) => setForm({ ...form, learning_focus: e.target.value })}
          required
        />
        <select
          value={form.dialect}
          onChange={(e) => setForm({ ...form, dialect: e.target.value as any })}
        >
          <option value="Cantonese">Cantonese</option>
          <option value="Mandarin">Mandarin</option>
        </select>
        <select
          value={form.skill_level}
          onChange={(e) =>
            setForm({ ...form, skill_level: e.target.value as any })
          }
        >
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
        <select
          value={form.generate_video}
          onChange={(e) =>
            setForm({ ...form, generate_video: e.target.value as any })
          }
        >
          <option value="no">Audio Only</option>
          <option value="yes">Video (Subway Run)</option>
        </select>
        <button type="submit" disabled={loading}>
          {loading ? "Generating… (this may take ~60s)" : "Generate Podcast"}
        </button>
      </form>

      {error && <p style={{ color: "red" }}>Error: {error}</p>}

      {result && (
        <div style={{ marginTop: "20px" }}>
          <p>✅ Podcast ready! {result.segments} segments</p>

          <PlayerWithCaptions
            url={result.s3_url}
            script={result.script}
            isVideo={form.generate_video === "yes"}
          />

          <div style={{ marginTop: "1rem" }}>
            <a href={result.s3_url} download>
              Download Media
            </a>
          </div>
        </div>
      )}
    </div>
  );
}
```

### Using with React Query (recommended for production)

```typescript
// hooks/usePodcast.ts

import { useMutation } from "@tanstack/react-query";
import { createPodcast } from "@/lib/podcastApi";
import type { CreatePodcastRequest } from "@/types/podcast";

export function useCreatePodcast() {
  return useMutation({
    mutationFn: (params: CreatePodcastRequest) => createPodcast(params),
  });
}
```

```tsx
// Usage in a component
const { mutate, data, isPending, error } = useCreatePodcast();

mutate({
  learning_focus: "ordering dim sum",
  dialect: "Cantonese",
  skill_level: "intermediate",
});
```

---

## CORS

If you hit CORS errors during local development, the API Gateway needs to have CORS headers configured. Contact the backend owner to add:

```
Access-Control-Allow-Origin: *
Access-Control-Allow-Headers: Content-Type
Access-Control-Allow-Methods: POST, OPTIONS
```

As a workaround during development, you can proxy the request through your Next.js/Vite dev server.

---

## Quick Test (curl)

```bash
curl -X POST \
  https://ezjwdrguw5.execute-api.us-east-1.amazonaws.com/default/createPodcast \
  -H "Content-Type: application/json" \
  -d '{"learning_focus": "kopitiam culture", "dialect": "Cantonese", "skill_level": "beginner"}'
```
