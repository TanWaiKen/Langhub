/**
 * Character Builder Game - Round Data
 *
 * Hardcoded game data for the Cantonese character-building word game.
 * Structured for future dialect extensibility via dialect and romanizationSystem fields.
 */

/** Represents a single tile (correct answer or distractor) */
export interface TileData {
  character: string;
  romanization: string;
  romanizationSystem: string;
  dialect: string;
  isCorrect: boolean;
  answerPosition?: number;
}

/** Represents a correct answer tile with its position in the answer sequence */
export interface AnswerTile {
  character: string;
  romanization: string;
  position: number;
}

/** Represents a distractor tile */
export interface DistractorTile {
  character: string;
  romanization: string;
}

/** Represents a single round of the game */
export interface RoundData {
  targetPhrase: string;
  correctAnswer: AnswerTile[];
  distractors: DistractorTile[];
  dialect: string;
  romanizationSystem: string;
}

/** The 5 hardcoded rounds for the Character Builder game */
export const ROUNDS_DATA: RoundData[] = [
  {
    targetPhrase: "Good morning",
    correctAnswer: [
      { character: "早", romanization: "zou2", position: 0 },
      { character: "晨", romanization: "san4", position: 1 },
    ],
    distractors: [
      { character: "午", romanization: "ng5" },
      { character: "夜", romanization: "je6" },
      { character: "天", romanization: "tin1" },
      { character: "明", romanization: "ming4" },
      { character: "日", romanization: "jat6" },
      { character: "光", romanization: "gwong1" },
      { character: "星", romanization: "sing1" },
    ],
    dialect: "Cantonese",
    romanizationSystem: "Jyutping",
  },
  {
    targetPhrase: "Thank you",
    correctAnswer: [
      { character: "多", romanization: "do1", position: 0 },
      { character: "謝", romanization: "ze6", position: 1 },
    ],
    distractors: [
      { character: "唔", romanization: "m4" },
      { character: "該", romanization: "goi1" },
      { character: "請", romanization: "cing2" },
      { character: "你", romanization: "nei5" },
      { character: "好", romanization: "hou2" },
      { character: "係", romanization: "hai6" },
      { character: "嘅", romanization: "ge3" },
    ],
    dialect: "Cantonese",
    romanizationSystem: "Jyutping",
  },
  {
    targetPhrase: "How much?",
    correctAnswer: [
      { character: "幾", romanization: "gei2", position: 0 },
      { character: "多", romanization: "do1", position: 1 },
      { character: "錢", romanization: "cin2", position: 2 },
    ],
    distractors: [
      { character: "邊", romanization: "bin1" },
      { character: "度", romanization: "dou6" },
      { character: "乜", romanization: "mat1" },
      { character: "嘢", romanization: "je5" },
      { character: "點", romanization: "dim2" },
      { character: "個", romanization: "go3" },
    ],
    dialect: "Cantonese",
    romanizationSystem: "Jyutping",
  },
  {
    targetPhrase: "Delicious",
    correctAnswer: [
      { character: "好", romanization: "hou2", position: 0 },
      { character: "好", romanization: "hou2", position: 1 },
      { character: "食", romanization: "sik6", position: 2 },
    ],
    distractors: [
      { character: "飲", romanization: "jam2" },
      { character: "味", romanization: "mei6" },
      { character: "靚", romanization: "leng3" },
      { character: "大", romanization: "daai6" },
      { character: "細", romanization: "sai3" },
      { character: "甜", romanization: "tim4" },
    ],
    dialect: "Cantonese",
    romanizationSystem: "Jyutping",
  },
  {
    targetPhrase: "Goodbye",
    correctAnswer: [
      { character: "再", romanization: "zoi3", position: 0 },
      { character: "見", romanization: "gin3", position: 1 },
    ],
    distractors: [
      { character: "走", romanization: "zau2" },
      { character: "去", romanization: "heoi3" },
      { character: "返", romanization: "faan1" },
      { character: "嚟", romanization: "lai4" },
      { character: "拜", romanization: "baai3" },
      { character: "安", romanization: "on1" },
      { character: "晚", romanization: "maan5" },
    ],
    dialect: "Cantonese",
    romanizationSystem: "Jyutping",
  },
];
