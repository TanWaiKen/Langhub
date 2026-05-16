/**
 * Quiz generation service.
 * Uses the scenario_text API to generate dialect quiz questions
 * based on the user's setup context (dialect, skill level, scenario, etc.)
 */

export interface QuizQuestion {
  id: number;
  question: string;
  options: { id: string; text: string; description: string }[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizContext {
  dialect: string;
  skill_level: string;
  preferred_language: string;
  learning_support: string;
  learning_focus: string;
}

/**
 * Retrieve the quiz context stored by ScenarioSetup
 */
export function getQuizContext(): QuizContext | null {
  try {
    const stored = sessionStorage.getItem('langhub-quiz-context');
    return stored ? JSON.parse(stored) : null;
  } catch {
    return null;
  }
}

/**
 * Generate 5 quiz questions by calling the scenario_text API
 * with a reference_documents prompt that instructs the model to produce quiz JSON.
 */
export async function generateQuizQuestions(context: QuizContext): Promise<{ questions?: QuizQuestion[]; error?: string }> {
  const endpoint = 'https://hnzzk8x01l.execute-api.us-east-1.amazonaws.com/default/scenario_text';

  const quizPrompt = `Generate exactly 5 multiple-choice quiz questions to test the user's knowledge of ${context.dialect} dialect in a "${context.learning_focus}" scenario. The user's skill level is "${context.skill_level}". Each question should test vocabulary, phrases, or cultural knowledge relevant to this dialect and scenario. Each question must have exactly 3 options (A, B, C) with one correct answer. Return ONLY valid JSON in this exact format, no markdown, no extra text:
[{"id":1,"question":"...","options":[{"id":"A","text":"...","description":"..."},{"id":"B","text":"...","description":"..."},{"id":"C","text":"...","description":"..."}],"correctAnswer":"A","explanation":"..."}]`;

  const body = {
    dialect: context.dialect,
    skill_level: context.skill_level,
    preferred_language: context.preferred_language,
    learning_support: context.learning_support,
    learning_focus: context.learning_focus,
    reference_documents: quizPrompt,
    temperature: 0.8,
  };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60000);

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

    if (!data.result) {
      return { error: 'No result returned from API' };
    }

    // Parse the JSON from the result — the model may wrap it in markdown code blocks
    const questions = parseQuizJSON(data.result);
    if (!questions) {
      return { error: 'Failed to parse quiz questions from API response' };
    }

    return { questions };
  } catch (e: any) {
    if (e.name === 'AbortError') return { error: 'Request timed out (60s). Please try again.' };
    return { error: e.message || String(e) };
  }
}

/**
 * Attempt to parse quiz JSON from the API result string.
 * The model might return raw JSON or wrap it in ```json ... ``` blocks.
 */
function parseQuizJSON(result: string): QuizQuestion[] | null {
  try {
    // Try direct parse first
    const parsed = JSON.parse(result.trim());
    if (Array.isArray(parsed)) return parsed.slice(0, 5);
    return null;
  } catch {
    // Try extracting from markdown code block
    const jsonMatch = result.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      try {
        const parsed = JSON.parse(jsonMatch[1].trim());
        if (Array.isArray(parsed)) return parsed.slice(0, 5);
      } catch {
        // fall through
      }
    }

    // Try finding array in the text
    const arrayMatch = result.match(/\[[\s\S]*\]/);
    if (arrayMatch) {
      try {
        const parsed = JSON.parse(arrayMatch[0]);
        if (Array.isArray(parsed)) return parsed.slice(0, 5);
      } catch {
        // fall through
      }
    }

    return null;
  }
}
