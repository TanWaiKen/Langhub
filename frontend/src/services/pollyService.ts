/**
 * Polly TTS Service
 * Calls the polly-tts Lambda to synthesize Cantonese speech.
 * Returns audio as a playable data URL.
 */

const ENDPOINT = 'https://rfleeate3a.execute-api.us-east-1.amazonaws.com/default/polly-tts';

// Simple in-memory cache to avoid re-fetching the same audio
const audioCache = new Map<string, string>();

/**
 * Synthesize speech for the given Cantonese text.
 * Returns a data URL (audio/mp3) that can be played with `new Audio(url).play()`.
 * Returns null on failure (non-blocking — game continues without audio).
 */
export async function synthesizeSpeech(text: string): Promise<string | null> {
  if (!text.trim()) return null;

  // Check cache first
  const cached = audioCache.get(text);
  if (cached) return cached;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 8000); // 8s timeout

    const resp = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!resp.ok) return null;

    const data = await resp.json();
    if (!data.audio) return null;

    const dataUrl = `data:audio/mp3;base64,${data.audio}`;

    // Cache it
    audioCache.set(text, dataUrl);

    return dataUrl;
  } catch {
    // Non-blocking — just return null, game works without audio
    return null;
  }
}

/**
 * Play Cantonese pronunciation for the given text.
 * Fire-and-forget — does not block the UI.
 */
export function playPronunciation(text: string): void {
  synthesizeSpeech(text).then((url) => {
    if (url) {
      const audio = new Audio(url);
      audio.play().catch(() => {
        // Browser may block autoplay — ignore silently
      });
    }
  });
}
