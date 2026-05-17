/**
 * Roleplay Service
 * Calls the Roleplay Lambda to generate AI character responses
 * for the voice-driven gamified roleplay feature.
 */

import type { Message } from '../data/roleplayScenarios';

const ENDPOINT = 'https://yv65hg5ejd.execute-api.us-east-1.amazonaws.com/default/roleplay';

/** Request payload sent to the Roleplay Lambda */
export interface RoleplayRequest {
  messages: Message[];
  missionObjective: string;
  characterPersona: string;
  scenarioContext: string;
  missionKeyPhrases: string[];
}

/** Response received from the Roleplay Lambda */
export interface RoleplayResponse {
  reply: string;
  missionComplete: boolean;
  error?: string;
}

/**
 * Send a roleplay message to the Roleplay Lambda for AI character response.
 * Includes a 30-second timeout via AbortController.
 * Returns a RoleplayResponse with the AI reply and mission completion status,
 * or a descriptive error message on failure.
 */
export async function sendRoleplayMessage(request: RoleplayRequest): Promise<RoleplayResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000); // 30s timeout

  try {
    const resp = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: request.messages
          .filter((msg) => msg.role === 'user' || msg.role === 'assistant')
          .map((msg) => ({
            role: msg.role,
            content: msg.content,
          })),
        mission_objective: request.missionObjective,
        character_persona: request.characterPersona,
        scenario_context: request.scenarioContext,
        mission_key_phrases: request.missionKeyPhrases,
      }),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!resp.ok) {
      const errorData = await resp.json().catch(() => ({}));
      const errorMessage = errorData?.error || `Request failed with status ${resp.status}`;
      return { reply: '', missionComplete: false, error: errorMessage };
    }

    const data = await resp.json();
    return {
      reply: data.reply,
      missionComplete: data.mission_complete ?? false,
    };
  } catch (e: unknown) {
    clearTimeout(timeout);
    if (e instanceof Error && e.name === 'AbortError') {
      return {
        reply: '',
        missionComplete: false,
        error: 'Request timed out (30s). The AI may be under heavy load — please try again.',
      };
    }
    const message = e instanceof Error ? e.message : String(e);
    return {
      reply: '',
      missionComplete: false,
      error: `Network error: ${message}`,
    };
  }
}
