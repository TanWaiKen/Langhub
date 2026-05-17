import { useReducer } from "react";
import { ROUNDS_DATA, type TileData, type RoundData } from "@/data/characterBuilderRounds";
import { shuffleTiles } from "@/utils/shuffleTiles";

// ─── Types ───────────────────────────────────────────────────────────────────

export type AnimationState =
  | "idle"
  | "entering"
  | "exiting"
  | "correct-feedback"
  | "incorrect-feedback"
  | "hint-pulse";

export type GamePhase = "playing" | "round-complete" | "game-complete";

export interface GameState {
  currentRound: number; // 0-indexed round number
  score: number; // cumulative score
  selectedIndices: number[]; // indices into shuffledTiles that have been correctly selected
  hintsUsed: number; // hints used in current round
  incorrectCount: number; // incorrect selections in current round
  animationState: AnimationState;
  gamePhase: GamePhase;
  shuffledTiles: TileData[]; // current round's tiles in randomized order
  roundsData: RoundData[]; // the rounds being played (hardcoded or generated)
}

export type GameAction =
  | { type: "SELECT_TILE"; tileIndex: number }
  | { type: "USE_HINT" }
  | { type: "ANIMATION_COMPLETE" }
  | { type: "NEXT_ROUND" }
  | { type: "RESTART_GAME" }
  | { type: "LOAD_ROUNDS"; rounds: RoundData[] };

// ─── Constants ───────────────────────────────────────────────────────────────

const POINTS_PER_CORRECT = 10;
const PERFECT_ROUND_BONUS = 50;
const MAX_HINTS_PER_ROUND = 3;

// ─── Initial State Factory ───────────────────────────────────────────────────

export function createInitialState(): GameState {
  return {
    currentRound: 0,
    score: 0,
    selectedIndices: [],
    hintsUsed: 0,
    incorrectCount: 0,
    animationState: "entering",
    gamePhase: "playing",
    shuffledTiles: shuffleTiles(ROUNDS_DATA[0]),
    roundsData: ROUNDS_DATA,
  };
}

// ─── Reducer ─────────────────────────────────────────────────────────────────

export function gameReducer(state: GameState, action: GameAction): GameState {
  switch (action.type) {
    case "SELECT_TILE": {
      // Guard: only process during idle animation and playing phase
      if (state.animationState !== "idle" || state.gamePhase !== "playing") {
        return state;
      }

      const tile = state.shuffledTiles[action.tileIndex];
      if (!tile) return state;

      const nextExpectedPosition = state.selectedIndices.length;

      // Check if this is the correct next tile in the answer sequence
      if (tile.isCorrect && tile.answerPosition === nextExpectedPosition) {
        // Correct selection
        const newSelectedIndices = [...state.selectedIndices, action.tileIndex];
        let newScore = state.score + POINTS_PER_CORRECT;

        const roundData = state.roundsData[state.currentRound];
        const totalCorrectTiles = roundData.correctAnswer.length;

        // Check if round is complete
        if (newSelectedIndices.length === totalCorrectTiles) {
          // Perfect round bonus: no incorrect selections and no hints used
          if (state.incorrectCount === 0 && state.hintsUsed === 0) {
            newScore += PERFECT_ROUND_BONUS;
          }

          // Determine if game is complete (last round)
          const isLastRound = state.currentRound === state.roundsData.length - 1;
          const newGamePhase: GamePhase = isLastRound
            ? "game-complete"
            : "round-complete";

          return {
            ...state,
            selectedIndices: newSelectedIndices,
            score: newScore,
            animationState: "correct-feedback",
            gamePhase: newGamePhase,
          };
        }

        // Round not yet complete
        return {
          ...state,
          selectedIndices: newSelectedIndices,
          score: newScore,
          animationState: "correct-feedback",
        };
      } else {
        // Incorrect selection
        return {
          ...state,
          incorrectCount: state.incorrectCount + 1,
          animationState: "incorrect-feedback",
        };
      }
    }

    case "USE_HINT": {
      // Guard: only process during idle animation, playing phase, and under hint limit
      if (
        state.animationState !== "idle" ||
        state.gamePhase !== "playing" ||
        state.hintsUsed >= MAX_HINTS_PER_ROUND
      ) {
        return state;
      }

      return {
        ...state,
        hintsUsed: state.hintsUsed + 1,
        animationState: "hint-pulse",
      };
    }

    case "ANIMATION_COMPLETE": {
      return {
        ...state,
        animationState: "idle",
      };
    }

    case "NEXT_ROUND": {
      // Guard: only advance when round is complete
      if (state.gamePhase !== "round-complete") {
        return state;
      }

      const newRound = state.currentRound + 1;

      return {
        ...state,
        currentRound: newRound,
        selectedIndices: [],
        hintsUsed: 0,
        incorrectCount: 0,
        shuffledTiles: shuffleTiles(state.roundsData[newRound]),
        gamePhase: "playing",
        animationState: "entering",
      };
    }

    case "RESTART_GAME": {
      return {
        currentRound: 0,
        score: 0,
        selectedIndices: [],
        hintsUsed: 0,
        incorrectCount: 0,
        shuffledTiles: shuffleTiles(state.roundsData[0]),
        gamePhase: "playing",
        animationState: "entering",
        roundsData: state.roundsData,
      };
    }

    case "LOAD_ROUNDS": {
      // Load new rounds data and reset game to round 0
      return {
        currentRound: 0,
        score: 0,
        selectedIndices: [],
        hintsUsed: 0,
        incorrectCount: 0,
        shuffledTiles: shuffleTiles(action.rounds[0]),
        gamePhase: "playing",
        animationState: "entering",
        roundsData: action.rounds,
      };
    }

    default:
      return state;
  }
}

// ─── Custom Hook ─────────────────────────────────────────────────────────────

export function useCharacterBuilderGame() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialState);
  const currentRoundData = state.roundsData[state.currentRound];
  const totalRounds = state.roundsData.length;

  return { state, dispatch, currentRoundData, totalRounds };
}

// Re-export types needed by consumers
export type { TileData, RoundData };
