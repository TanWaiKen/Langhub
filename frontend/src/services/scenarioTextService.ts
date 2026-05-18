export async function generateScenarioText(options: {
  dialect?: string;
  skill_level?: string;
  preferred_language?: string;
  learning_support?: string;
  learning_focus?: string;
  reference_documents?: string;
  image_payload?: {
    base64: string;
    mime_type: 'image/png' | 'image/jpeg';
  };
} = {}): Promise<{ result?: string; error?: string }>{
  const endpoint = 'https://hnzzk8x01l.execute-api.us-east-1.amazonaws.com/default/scenario_text';

  // Build body with provided options
  const body: any = {};
  if (options.dialect) body.dialect = options.dialect;
  if (options.skill_level) body.skill_level = options.skill_level;
  if (options.preferred_language) body.preferred_language = options.preferred_language;
  if (options.learning_support) body.learning_support = options.learning_support;
  if (options.learning_focus) body.learning_focus = options.learning_focus;
  if (options.reference_documents && options.reference_documents.trim()) body.reference_documents = options.reference_documents;
  if (options.image_payload) body.image_payload = options.image_payload;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000); // 60s timeout (AI generation takes 10-20s)

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      return { error: err?.error || `HTTP ${resp.status}` };
    }

    const data = await resp.json();
    return { result: data.result };
  } catch (e: any) {
    if (e.name === 'AbortError') return { error: 'Request timed out (60s). The AI model may be under heavy load — please try again.' };
    return { error: e.message || String(e) };
  }
}
