/**
 * Character Builder Game — Dynamic Round Generation Service
 *
 * Calls the existing scenario_text Lambda endpoint with a specialized prompt
 * to generate character builder rounds via Bedrock (Nova Pro).
 * Falls back to hardcoded ROUNDS_DATA if generation fails.
 */

import { ROUNDS_DATA, type RoundData } from '@/data/characterBuilderRounds';

const ENDPOINT = 'https://hnzzk8x01l.execute-api.us-east-1.amazonaws.com/default/scenario_text';

/**
 * The prompt instructs the model to generate 5 rounds of character builder data.
 * Each round has a target English phrase, correct Cantonese characters with Jyutping,
 * and distractor characters with Jyutping.
 */
function buildPrompt(dialect: string = 'Cantonese', skillLevel: string = 'Beginner'): string {
  // Skill-specific instructions
  const skillInstructions: Record<string, string> = {
    'Beginner': `DIFFICULTY: Beginner
- Use only 2-character phrases (simple greetings, basic words)
- Examples of appropriate difficulty: 你好 (hello), 食飯 (eat rice), 飲水 (drink water), 行路 (walk)
- Distractors should be visually distinct common characters`,
    'Intermediate': `DIFFICULTY: Intermediate
- Use 3-character phrases (short expressions, common verb phrases)
- Examples of appropriate difficulty: 唔該晒 (thanks a lot), 去邊度 (go where), 食咗未 (eaten yet), 幾點鐘 (what time)
- Distractors should include characters that look similar or are commonly confused`,
    'Advanced': `DIFFICULTY: Advanced — DO NOT use simple greetings or basic words!
- Use 3-4 character phrases: idioms, proverbs, formal expressions, slang
- Examples of appropriate difficulty: 唔好意思 (excuse me/sorry), 冇所謂啦 (doesn't matter), 搞掂晒啦 (all done), 識少少扮代表 (a little knowledge is dangerous)
- Phrases must require cultural knowledge to understand
- Distractors should be characters commonly confused with the answer`,
  };

  const skillBlock = skillInstructions[skillLevel] || skillInstructions['Intermediate'];

  return `Generate a JSON array for a ${dialect} character-building word game. Output ONLY raw JSON — no markdown, no explanation.

${skillBlock}

RULES:
- 5 rounds total
- targetPhrase MUST be the English translation ONLY (no Chinese characters).
- Each character is a SEPARATE object in correctAnswer array
- correctAnswer + distractors must total EXACTLY 9 objects per round
- 2-char answer = 7 distractors, 3-char answer = 6 distractors, 4-char answer = 5 distractors
- All distractors must differ from correct answer characters
- Jyutping must include tone numbers (1-6)
- Do NOT use the exact examples provided above. Be creative!
- Do NOT use: 早晨, 多謝, 幾多錢, 好好食, 再見, 你好, 食飯, 飲水, 行路

EXACT FORMAT (copy this structure):
[{"targetPhrase":"Hello","correctAnswer":[{"character":"你","romanization":"nei5","position":0},{"character":"好","romanization":"hou2","position":1}],"distractors":[{"character":"唔","romanization":"m4"},{"character":"係","romanization":"hai6"},{"character":"冇","romanization":"mou5"},{"character":"嘅","romanization":"ge3"},{"character":"個","romanization":"go3"},{"character":"嗰","romanization":"go2"},{"character":"啊","romanization":"aa3"}],"dialect":"${dialect}","romanizationSystem":"Jyutping"}]

Generate 5 rounds (different from the example, matching the difficulty above) as a JSON array:`;
}

/**
 * Validate and fix a single round from the LLM response.
 * If tile count is slightly off (8-10), trims or pads distractors to make exactly 9.
 * Returns the fixed round or null if unfixable.
 */
function validateAndFixRound(round: any): RoundData | null {
  if (!round || typeof round !== 'object') return null;
  if (typeof round.targetPhrase !== 'string' || !round.targetPhrase.trim()) return null;
  if (!Array.isArray(round.correctAnswer) || round.correctAnswer.length === 0) return null;
  if (!Array.isArray(round.distractors)) return null;

  // Validate each correct answer tile
  for (let i = 0; i < round.correctAnswer.length; i++) {
    const tile = round.correctAnswer[i];
    if (!tile.character || !tile.romanization) return null;
    // Fix missing position
    if (typeof tile.position !== 'number') {
      tile.position = i;
    }
  }

  // Validate each distractor tile
  for (const tile of round.distractors) {
    if (!tile.character || !tile.romanization) return null;
  }

  // Remove duplicate distractors and distractors that match correct answer chars
  const uniqueCorrectChars = new Set(round.correctAnswer.map((t: any) => t.character));
  const seenDistractors = new Set<string>();
  const cleanDistractors = round.distractors.filter((d: any) => {
    if (uniqueCorrectChars.has(d.character)) return false;
    if (seenDistractors.has(d.character)) return false;
    seenDistractors.add(d.character);
    return true;
  });

  // Calculate needed distractors
  const needed = 9 - round.correctAnswer.length;

  if (cleanDistractors.length >= needed) {
    // Trim to exactly what we need
    round.distractors = cleanDistractors.slice(0, needed);
  } else {
    // Not enough valid distractors — can't fix this round
    return null;
  }

  // Final check
  const totalTiles = round.correctAnswer.length + round.distractors.length;
  if (totalTiles !== 9) return null;

  return round as RoundData;
}

/**
 * Parse the raw LLM response into RoundData array.
 */
function parseRoundsJSON(raw: string): RoundData[] | null {
  let text = raw.trim();
  
  // Strip markdown code fences if present
  text = text.replace(/^```(?:json)?\s*/m, '').replace(/\s*```\s*$/m, '').trim();

  const start = text.indexOf('[');
  const end = text.lastIndexOf(']');
  if (start === -1 || end === -1) return null;

  try {
    const parsed = JSON.parse(text.slice(start, end + 1));
    if (!Array.isArray(parsed)) return null;

    // Validate and fix each round
    const validRounds: RoundData[] = [];
    for (const round of parsed) {
      // Add dialect/romanizationSystem defaults if missing
      if (!round.dialect) round.dialect = 'Cantonese';
      if (!round.romanizationSystem) round.romanizationSystem = 'Jyutping';

      const fixed = validateAndFixRound(round);
      if (fixed) {
        validRounds.push(fixed);
      }
    }

    // Need at least 5 valid rounds
    if (validRounds.length >= 5) return validRounds.slice(0, 5);
    
    // If we got at least 3, pad with hardcoded rounds to reach 5
    if (validRounds.length >= 3) {
      const padded = [...validRounds];
      let i = 0;
      while (padded.length < 5 && i < ROUNDS_DATA.length) {
        padded.push(ROUNDS_DATA[i]);
        i++;
      }
      return padded.slice(0, 5);
    }

    return null;
  } catch {
    return null;
  }
}

export interface GenerateRoundsResult {
  rounds?: RoundData[];
  error?: string;
  isGenerated: boolean; // true if from Bedrock, false if fallback
}

/**
 * Generate dynamic rounds via Bedrock. Falls back to hardcoded data on failure.
 */
export async function generateRounds(
  dialect: string = 'Cantonese',
  skillLevel: string = 'Beginner'
): Promise<GenerateRoundsResult> {
  const prompt = buildPrompt(dialect, skillLevel);

  const body = {
    dialect,
    skill_level: skillLevel,
    preferred_language: 'English',
    learning_support: 'Standard Learning',
    learning_focus: 'Character Builder Game',
    reference_documents: prompt,
    max_tokens: 4000,
    temperature: 0.6,
  };

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000); // 45s timeout

    const resp = await fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!resp.ok) {
      console.warn('[CharacterBuilder] API returned non-OK, falling back to hardcoded data');
      return { rounds: ROUNDS_DATA, isGenerated: false };
    }

    const data = await resp.json();

    if (!data.result) {
      console.warn('[CharacterBuilder] No result in response, falling back');
      return { rounds: ROUNDS_DATA, isGenerated: false };
    }

    const rounds = parseRoundsJSON(data.result);
    if (!rounds) {
      console.warn('[CharacterBuilder] Failed to parse generated rounds, falling back');
      return { rounds: ROUNDS_DATA, isGenerated: false };
    }

    return { rounds, isGenerated: true };
  } catch (e: any) {
    if (e.name === 'AbortError') {
      console.warn('[CharacterBuilder] Request timed out, falling back');
      return { rounds: ROUNDS_DATA, isGenerated: false, error: 'Generation timed out — using practice rounds.' };
    }
    console.warn('[CharacterBuilder] Fetch error, falling back:', e.message);
    return { rounds: ROUNDS_DATA, isGenerated: false };
  }
}
