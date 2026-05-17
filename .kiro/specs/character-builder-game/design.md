# Design Document: Character Builder Game

## Overview

The Character Builder Game is a word-building mini-game integrated into the LangHub dashboard. Players are shown an English target phrase and must select the correct Cantonese character tiles in sequence from a 3×3 grid of scrambled tiles. The game reinforces character recognition, word order, and Jyutping pronunciation through interactive tile selection with animated feedback.

The game page replicates the existing ScenarioSetup (Heritage) page layout — a fixed 256px Sidebar on the left, a sticky 64px TopAppBar, and a two-column content area. The left column hosts the game interaction (header, target phrase, tile grid) while the right column serves as a sticky status panel (round progress, score, built display, hint button).

All game data is hardcoded (5 rounds, Cantonese only, no API calls). The data structure is designed for future dialect extensibility by including dialect and romanization system identifiers per entry.

## Architecture

```mermaid
graph TD
    subgraph "App Router"
        A["/games route"] --> B[CharacterBuilderGame Page]
    end

    subgraph "Page Layout (mirrors ScenarioSetup)"
        B --> C[Sidebar]
        B --> D[TopAppBar + DashboardNavbarLinks]
        B --> E[Main Content Area]
    end

    subgraph "Main Content - Left Column"
        E --> F[GameHeader]
        E --> G[TargetPhraseCard]
        E --> H[TileGrid]
    end

    subgraph "Main Content - Right Column (Sticky Panel)"
        E --> I[RoundProgress]
        E --> J[ScoreTracker]
        E --> K[BuiltDisplay]
        E --> L[HintButton]
    end

    subgraph "Game State (useReducer)"
        M[gameReducer] --> N[currentRound]
        M --> O[score]
        M --> P[selectedIndices]
        M --> Q[hintsUsed]
        M --> R[incorrectCount]
        M --> S[animationState]
        M --> T[gamePhase]
    end

    subgraph "Data Layer"
        U[ROUNDS_DATA constant] --> V[RoundData[]]
    end

    H --> M
    L --> M
    M --> H
    M --> I
    M --> J
    M --> K
```

### State Management

The game uses a single `useReducer` hook for all game state. This keeps state transitions predictable and testable — each action maps to a deterministic state change.

**Design Decision:** `useReducer` over multiple `useState` calls because tile selection, scoring, hint usage, and round progression are interdependent. A reducer ensures atomic state transitions (e.g., selecting a correct tile simultaneously updates score, built display, and checks for round completion).

### Animation Strategy

Framer Motion's `AnimatePresence` and `motion` components handle all animations. An `animationState` field in the reducer gates user input — while any animation is in progress, tile clicks are no-ops.

**Design Decision:** Animation state lives in the reducer (not in component-local state) so that the "input blocked during animation" invariant is enforced at the logic layer, not just the UI layer.

## Components and Interfaces

### Page Component

```typescript
// src/components/CharacterBuilderGame.tsx
// Top-level page component rendered at /games route
// Mirrors ScenarioSetup layout: Sidebar + TopAppBar + two-column content
```

### Game Logic Hook

```typescript
// src/hooks/useCharacterBuilderGame.ts

interface GameState {
  currentRound: number;          // 0-indexed round number
  score: number;                 // cumulative score
  selectedIndices: number[];     // indices into the answer sequence that have been correctly selected
  hintsUsed: number;             // hints used in current round
  incorrectCount: number;        // incorrect selections in current round
  animationState: AnimationState;
  gamePhase: GamePhase;
  shuffledTiles: TileData[];     // current round's tiles in randomized order
}

type AnimationState = 'idle' | 'entering' | 'exiting' | 'correct-feedback' | 'incorrect-feedback' | 'hint-pulse';

type GamePhase = 'playing' | 'round-complete' | 'game-complete';

type GameAction =
  | { type: 'SELECT_TILE'; tileIndex: number }
  | { type: 'USE_HINT' }
  | { type: 'ANIMATION_COMPLETE' }
  | { type: 'NEXT_ROUND' }
  | { type: 'RESTART_GAME' };

function gameReducer(state: GameState, action: GameAction): GameState;
function useCharacterBuilderGame(): {
  state: GameState;
  dispatch: React.Dispatch<GameAction>;
  currentRoundData: RoundData;
};
```

### Sub-Components

```typescript
// TargetPhraseCard — displays English phrase in a visually distinct card
interface TargetPhraseCardProps {
  phrase: string;
}

// TileGrid — 3×3 grid of interactive character tiles
interface TileGridProps {
  tiles: TileData[];
  selectedIndices: number[];
  animationState: AnimationState;
  onTileSelect: (tileIndex: number) => void;
  hintedTileIndex: number | null;
}

// Tile — single interactive character tile
interface TileProps {
  tile: TileData;
  state: 'idle' | 'correct' | 'incorrect' | 'hinted';
  disabled: boolean;
  onSelect: () => void;
  enterDelay: number; // staggered entrance delay in ms
}

// RoundProgress — "Round X of 5" display
interface RoundProgressProps {
  currentRound: number; // 1-indexed for display
  totalRounds: number;
}

// ScoreTracker — cumulative score display
interface ScoreTrackerProps {
  score: number;
}

// BuiltDisplay — shows selected characters so far
interface BuiltDisplayProps {
  characters: string[];
}

// HintButton — triggers hint with usage limit
interface HintButtonProps {
  hintsUsed: number;
  maxHints: number;
  disabled: boolean;
  onHint: () => void;
}

// GameCompleteSummary — end-of-game screen
interface GameCompleteSummaryProps {
  score: number;
  roundsCompleted: number;
  onPlayAgain: () => void;
}
```

## Data Models

```typescript
// src/data/characterBuilderRounds.ts

/** Represents a single tile (correct answer or distractor) */
interface TileData {
  character: string;       // e.g. "早"
  romanization: string;    // e.g. "zou2"
  romanizationSystem: string; // e.g. "Jyutping"
  dialect: string;         // e.g. "Cantonese"
  isCorrect: boolean;      // whether this tile is part of the answer
  answerPosition?: number; // position in the answer sequence (0-indexed), undefined for distractors
}

/** Represents a single round of the game */
interface RoundData {
  targetPhrase: string;           // English meaning, e.g. "Good morning"
  correctAnswer: AnswerTile[];    // ordered correct tiles
  distractors: DistractorTile[];  // distractor tiles
  dialect: string;                // "Cantonese"
  romanizationSystem: string;     // "Jyutping"
}

interface AnswerTile {
  character: string;
  romanization: string;
  position: number; // 0-indexed position in answer sequence
}

interface DistractorTile {
  character: string;
  romanization: string;
}

/** The 5 hardcoded rounds */
const ROUNDS_DATA: RoundData[] = [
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
```

### Tile Shuffling

```typescript
/**
 * Combines correct answer tiles and distractors into a single array of 9 TileData,
 * then shuffles them with the constraint that correct tiles must NOT appear in their
 * sequential answer order within the grid's left-to-right, top-to-bottom reading order.
 */
function shuffleTiles(round: RoundData): TileData[];
```

The shuffle function uses Fisher-Yates and then validates the constraint. If the constraint is violated (correct tiles happen to land in sequential order), it re-shuffles. Given 9 tiles and at most 3 correct tiles, the probability of needing a re-shuffle is low.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Round data integrity

*For any* valid round data entry, the number of correct answer tiles plus the number of distractor tiles SHALL equal exactly 9, and each entry SHALL contain a dialect identifier, character, romanization, and romanization system label.

**Validates: Requirements 3.2, 4.2, 11.1**

### Property 2: Distractor uniqueness

*For any* round data entry, all distractor characters SHALL be distinct from each other AND distinct from every correct answer character in that round.

**Validates: Requirements 3.4, 4.2**

### Property 3: Tile shuffle constraint

*For any* shuffled tile arrangement produced by the shuffle function, the correct answer tiles SHALL NOT appear in their sequential answer order when reading the grid positions left-to-right, top-to-bottom.

**Validates: Requirements 4.3**

### Property 4: Correct tile selection advances game state

*For any* game state where the game phase is 'playing' and animation state is 'idle', selecting the tile that matches the next expected position in the answer sequence SHALL: (a) add that tile's index to selectedIndices, (b) append the character to the built display, and (c) increase the score by 10. Furthermore, a tile already in selectedIndices SHALL NOT respond to further selection attempts.

**Validates: Requirements 5.1, 5.3, 5.4, 7.2**

### Property 5: Incorrect tile selection preserves state

*For any* game state where the game phase is 'playing' and animation state is 'idle', selecting a tile that is NOT the next correct character SHALL NOT modify selectedIndices, the built display, or the score.

**Validates: Requirements 5.2**

### Property 6: Scoring with perfect round bonus

*For any* round that is completed with zero incorrect selections and zero hints used, the total score increase for that round SHALL equal (number_of_correct_tiles × 10) + 50. For any round where at least one incorrect selection or hint was used, the total score increase SHALL equal (number_of_correct_tiles × 10) with no bonus.

**Validates: Requirements 7.2, 7.3, 8.2**

### Property 7: Round transition resets state

*For any* round transition (advancing from round N to round N+1), the built display SHALL be empty, the hints used counter SHALL be zero, the incorrect count SHALL be zero, and the shuffled tiles SHALL correspond to the new round's data.

**Validates: Requirements 6.3, 6.4**

### Property 8: Hint limit enforcement

*For any* round, the number of hints used SHALL never exceed 3. After 3 hints have been used in a round, dispatching a USE_HINT action SHALL have no effect on game state.

**Validates: Requirements 8.3**

### Property 9: Animation input guard

*For any* game state where animationState is NOT 'idle', dispatching a SELECT_TILE or USE_HINT action SHALL have no effect on game state (selectedIndices, score, hintsUsed remain unchanged).

**Validates: Requirements 9.5**

### Property 10: Dialect-agnostic game logic

*For any* valid round data entry regardless of its dialect or romanization system values, the game reducer SHALL process SELECT_TILE, USE_HINT, NEXT_ROUND, and RESTART_GAME actions identically — scoring, progression, and selection logic SHALL not branch on dialect.

**Validates: Requirements 11.3**

## Error Handling

| Scenario | Handling |
|----------|----------|
| Tile click during animation | Ignored — animationState gate in reducer returns current state unchanged |
| Hint click when limit reached | Ignored — reducer checks `hintsUsed >= 3` and returns current state |
| Hint click when round complete | Ignored — reducer checks `gamePhase !== 'playing'` |
| Tile click when round complete | Ignored — reducer checks `gamePhase !== 'playing'` |
| Shuffle produces invalid arrangement | Re-shuffle (loop with max 100 attempts, fallback to manual swap of first two tiles) |
| Play Again from completion screen | Full state reset via RESTART_GAME action — score to 0, round to 0, fresh shuffle |

No network errors are possible since all data is hardcoded. No loading states are needed beyond animation transitions.

## Testing Strategy

### Property-Based Testing

**Library:** [fast-check](https://github.com/dubzzz/fast-check) (JavaScript/TypeScript PBT library)

**Configuration:**
- Minimum 100 iterations per property test
- Each test tagged with: `Feature: character-builder-game, Property {N}: {title}`

Property-based tests target the pure logic layer:
- `gameReducer` function — all state transitions
- `shuffleTiles` function — shuffle constraint
- `ROUNDS_DATA` constant — data integrity invariants

**What to generate:**
- Arbitrary game states (varying `currentRound`, `selectedIndices`, `hintsUsed`, `incorrectCount`, `animationState`)
- Arbitrary tile selection indices (0–8)
- Arbitrary round data entries with varying dialect/romanization values

### Unit Tests (Example-Based)

Unit tests cover specific scenarios and integration points:
- Navigation: Sidebar and DashboardNavbarLinks render "Games" link in correct position
- Active styling: correct link highlighted when on `/games` route
- Layout: two-column structure present at large viewport, single-column below 1024px
- Rendering: 9 tiles rendered per round, correct font hierarchy on tiles
- Accessibility: Target phrase has appropriate ARIA role
- Completion: game summary displays after round 5 with correct score and Play Again button
- Timing: round transition delay of 1500ms, animation durations match spec
- Initial state: score starts at 0, round starts at 1

### Integration Tests

- Full game flow: play through all 5 rounds making correct selections, verify final score
- Hint flow: use hints, verify bonus is not awarded
- Restart flow: complete game, click Play Again, verify full reset

### Accessibility Testing

- Screen reader: target phrase uses `<h2>` with `aria-live="polite"` for round changes
- Keyboard: tiles are focusable and activatable via Enter/Space
- Reduced motion: respect `prefers-reduced-motion` media query by disabling Framer Motion animations
