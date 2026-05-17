/**
 * Roleplay Scenarios - Configuration Data
 *
 * Defines scenario configurations and message types for the voice-driven
 * gamified roleplay AI feature. Scenarios are structured as typed data so
 * that new scenarios can be added by appending entries without modifying
 * game logic.
 */

/** Represents a single message in the roleplay conversation */
export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  audioUrl?: string | null;
}

/** Represents a predefined roleplay scenario configuration */
export interface ScenarioConfig {
  id: string;
  characterName: string;
  characterPersona: string;
  scenarioSetting: string;
  initialGreeting: string;
  missionObjective: string;
  missionKeyPhrases: string[];
  hint?: string;
}

/** Predefined roleplay scenarios */
export const SCENARIOS: ScenarioConfig[] = [
  {
    id: 'cha-chaan-teng-order',
    characterName: 'Cafe Waiter',
    characterPersona:
      'You are a fast-paced, slightly impatient waiter at a traditional Hong Kong Cha Chaan Teng (cafe). You speak purely in Hong Kong Cantonese. You are efficient but expect customers to order quickly. If they struggle, encourage them to order.',
    scenarioSetting:
      'A bustling Cha Chaan Teng in Mong Kok, Hong Kong. Waiters are rushing around taking orders.',
    initialGreeting:
      '靚仔，想食咩啊？快啲落單啦！\n(Handsome, what do you want to eat? Hurry up and order!)',
    missionObjective: 'Order your favorite food or drink in Cantonese',
    missionKeyPhrases: ['要', '想', '唔該', 'yiu', 'seung', 'm4 goi1', '杯', 'bui', '個', 'go'],
    hint: "Hint: Try saying 'Ngo seung yiu yat bui jit naai caa' (I want a cup of hot milk tea)",
  },
];
