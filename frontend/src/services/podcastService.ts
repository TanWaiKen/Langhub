/**
 * podcastApi.ts
 * ─────────────────────────────────────────────────────────────
 * Client for the createPodcast API.
 *
 * Usage (copy this file into your project):
 *
 *   import { createPodcast } from "./podcastApi";
 *
 *   const result = await createPodcast({
 *     learning_focus: "ordering dim sum",
 *     dialect: "Cantonese",
 *     skill_level: "intermediate",
 *   });
 *
 *   console.log(result.s3_url);   // presigned MP3 URL (valid 1 hour)
 *   console.log(result.segments); // number of dialogue segments
 *
 * No dependencies required — uses the native fetch API.
 * ─────────────────────────────────────────────────────────────
 */

const API_URL_AUDIO =
  "https://ti2eym52qe.execute-api.us-east-1.amazonaws.com/default/createPodcast";

const API_URL_VIDEO =
  "https://ygeprkqyff.execute-api.us-east-1.amazonaws.com/default/createVideo";

// ── Types ─────────────────────────────────────────────────────────────────────

export type Dialect    = "Cantonese" | "Mandarin";
export type SkillLevel = "beginner"  | "intermediate" | "advanced";

export interface CreatePodcastRequest {
  /** Topic / scenario for the podcast. e.g. "kopitiam culture"  (REQUIRED) */
  learning_focus: string;
  /** Dialect to generate. Defaults to "Cantonese" */
  dialect?: Dialect;
  /** Learner level. Defaults to "beginner" */
  skill_level?: SkillLevel;
  /** Whether to generate a video by merging with background video. Defaults to "no" */
  generate_video?: "yes" | "no";
}

/** A single dialogue segment — use this to build subtitles */
export interface ScriptSegment {
  segment:        string;  // section label e.g. "Introduction", "Main Discussion"
  speaker:        string;  // "Host 1" (male) or "Host 2" (female)
  script:         string;  // clean Chinese text (no translation)
  script_display: string;  // Chinese + English translation e.g. "你好 (Hello)"
  start_time:     number;  // precise start timestamp in seconds
  end_time:       number;  // precise end timestamp in seconds
}

export interface CreatePodcastSuccess {
  status:   "success";
  job_id:   string;          // unique 12-char hex ID
  s3_url:   string;          // presigned media URL — valid for 1 hour
  script:   ScriptSegment[]; // full script array with timestamps
  segments: number;          // number of dialogue segments
}

export interface CreatePodcastError {
  status:  "error";
  message: string;
}

export type CreatePodcastResponse = CreatePodcastSuccess | CreatePodcastError;

// ── Main function ─────────────────────────────────────────────────────────────

/**
 * Generate a language-learning podcast via the createPodcast API.
 *
 * @param params  - Request parameters (learning_focus is required)
 * @param timeout - Request timeout in milliseconds (default: 120 000 ms / 2 min)
 * @returns       - Resolves with CreatePodcastSuccess on success
 * @throws        - Throws an Error with a message on failure
 *
 * Note: Generation typically takes 30–90 seconds.
 */
export async function createPodcast(
  params: CreatePodcastRequest,
  timeout = 120_000
): Promise<CreatePodcastSuccess> {
  if (!params.learning_focus?.trim()) {
    throw new Error("learning_focus is required and cannot be empty.");
  }

  // Use separate endpoints for audio vs video
  const isVideo = params.generate_video === 'yes';
  const apiUrl = isVideo ? API_URL_VIDEO : API_URL_AUDIO;

  // Build request body — video endpoint doesn't need generate_video flag
  const body: any = {
    learning_focus: params.learning_focus,
    dialect: params.dialect || 'Cantonese',
    skill_level: params.skill_level || 'beginner',
  };

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  let response: Response;
  try {
    response = await fetch(apiUrl, {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify(body),
      signal:  controller.signal,
    });
  } catch (err) {
    if ((err as Error).name === "AbortError") {
      throw new Error(`Request timed out after ${timeout / 1000}s`);
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }

  const data: CreatePodcastResponse = await response.json();

  if (data.status === "error") {
    throw new Error(data.message);
  }

  return data;
}
