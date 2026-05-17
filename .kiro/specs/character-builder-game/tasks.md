# Implementation Plan: Character Builder Game

## Overview

Implement a Cantonese character-building word game integrated into the LangHub dashboard. The game page replicates the ScenarioSetup (Heritage) layout pattern — fixed Sidebar, sticky TopAppBar, two-column content area — with the left column hosting game interaction (header, target phrase, tile grid) and the right column serving as a sticky status panel (round progress, score, built display, hint button). All game data is hardcoded (5 rounds, no API calls). State is managed via a single `useReducer` hook, and animations use Framer Motion.

## Tasks

- [x] 1. Set up game data layer and TypeScript interfaces
  - [x] 1.1 Create data models and round data file
    - Create `src/data/characterBuilderRounds.ts`
    - Define `TileData`, `RoundData`, `AnswerTile`, `DistractorTile` interfaces with dialect/romanizationSystem fields for extensibility
    - Implement the `ROUNDS_DATA` constant with all 5 hardcoded rounds (Good morning, Thank you, How much?, Delicious, Goodbye) including correct answer tiles and distractors totaling 9 per round
    - Export all types and data
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 11.1, 11.2_

  - [x] 1.2 Implement tile shuffle utility function
    - Create `src/utils/shuffleTiles.ts`
    - Implement `shuffleTiles(round: RoundData): TileData[]` that combines correct tiles and distractors into 9 `TileData` entries, shuffles with Fisher-Yates, and validates that correct tiles do NOT appear in sequential answer order in the grid's reading order
    - Include re-shuffle logic (max 100 attempts) with fallback manual swap
    - _Requirements: 4.1, 4.2, 4.3_

  - [x]* 1.3 Write property test for round data integrity (Property 1)
    - **Property 1: Round data integrity**
    - Verify that for every round in ROUNDS_DATA, correctAnswer.length + distractors.length === 9, and each entry has dialect, character, romanization, and romanizationSystem fields
    - Use fast-check to generate arbitrary indices into ROUNDS_DATA
    - **Validates: Requirements 3.2, 4.2, 11.1**

  - [x]* 1.4 Write property test for distractor uniqueness (Property 2)
    - **Property 2: Distractor uniqueness**
    - Verify that for every round, all distractor characters are distinct from each other AND distinct from every correct answer character
    - Use fast-check to iterate over all rounds
    - **Validates: Requirements 3.4, 4.2**

  - [x]* 1.5 Write property test for tile shuffle constraint (Property 3)
    - **Property 3: Tile shuffle constraint**
    - Verify that for any shuffled arrangement produced by `shuffleTiles`, the correct answer tiles do NOT appear in their sequential answer order in left-to-right, top-to-bottom reading order
    - Use fast-check to generate arbitrary rounds and run shuffleTiles multiple times
    - **Validates: Requirements 4.3**

- [x] 2. Implement game state reducer and hook
  - [x] 2.1 Create game reducer and types
    - Create `src/hooks/useCharacterBuilderGame.ts`
    - Define `GameState`, `AnimationState`, `GamePhase`, and `GameAction` types as specified in design
    - Implement `gameReducer` function handling: SELECT_TILE (correct/incorrect), USE_HINT, ANIMATION_COMPLETE, NEXT_ROUND, RESTART_GAME
    - SELECT_TILE correct: add to selectedIndices, score += 10, check round completion
    - SELECT_TILE incorrect: increment incorrectCount, set animationState to 'incorrect-feedback'
    - USE_HINT: increment hintsUsed (max 3), set animationState to 'hint-pulse'
    - NEXT_ROUND: advance round, reset per-round state, shuffle new tiles
    - RESTART_GAME: full reset to initial state
    - Guard all actions against non-idle animationState and non-playing gamePhase
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 7.1, 7.2, 7.3, 8.1, 8.2, 8.3, 9.5_

  - [x] 2.2 Create useCharacterBuilderGame custom hook
    - Wrap `useReducer(gameReducer, initialState)` in a custom hook
    - Expose `state`, `dispatch`, and `currentRoundData` (derived from ROUNDS_DATA[state.currentRound])
    - Initialize with shuffled tiles for round 0
    - _Requirements: 6.1, 6.4, 7.1_

  - [x]* 2.3 Write property test for correct tile selection (Property 4)
    - **Property 4: Correct tile selection advances game state**
    - Generate arbitrary valid game states (playing, idle), select the next correct tile, verify selectedIndices grows by 1, score increases by 10, and already-selected tiles are no-ops
    - Use fast-check with custom arbitraries for GameState
    - **Validates: Requirements 5.1, 5.3, 5.4, 7.2**

  - [x]* 2.4 Write property test for incorrect tile selection (Property 5)
    - **Property 5: Incorrect tile selection preserves state**
    - Generate arbitrary valid game states (playing, idle), select a tile that is NOT the next correct character, verify selectedIndices, built display, and score remain unchanged
    - Use fast-check
    - **Validates: Requirements 5.2**

  - [x]* 2.5 Write property test for scoring with perfect round bonus (Property 6)
    - **Property 6: Scoring with perfect round bonus**
    - Simulate completing a round with zero incorrect/hints → verify score increase = (tiles × 10) + 50. Simulate with at least one mistake or hint → verify score increase = (tiles × 10) only
    - Use fast-check
    - **Validates: Requirements 7.2, 7.3, 8.2**

  - [x]* 2.6 Write property test for round transition resets (Property 7)
    - **Property 7: Round transition resets state**
    - After dispatching NEXT_ROUND, verify built display is empty, hintsUsed is 0, incorrectCount is 0, and shuffledTiles correspond to the new round
    - Use fast-check
    - **Validates: Requirements 6.3, 6.4**

  - [x]* 2.7 Write property test for hint limit enforcement (Property 8)
    - **Property 8: Hint limit enforcement**
    - Verify that hintsUsed never exceeds 3, and after 3 hints, USE_HINT has no effect
    - Use fast-check
    - **Validates: Requirements 8.3**

  - [x]* 2.8 Write property test for animation input guard (Property 9)
    - **Property 9: Animation input guard**
    - Generate game states with non-idle animationState, dispatch SELECT_TILE and USE_HINT, verify state is unchanged
    - Use fast-check
    - **Validates: Requirements 9.5**

  - [x]* 2.9 Write property test for dialect-agnostic game logic (Property 10)
    - **Property 10: Dialect-agnostic game logic**
    - Generate round data with arbitrary dialect/romanizationSystem strings, verify reducer processes all actions identically regardless of dialect values
    - Use fast-check
    - **Validates: Requirements 11.3**

- [x] 3. Checkpoint - Core logic verification
  - Ensure all tests pass, ask the user if questions arise.

- [x] 4. Implement navigation integration
  - [x] 4.1 Add Games link to Sidebar and DashboardNavbarLinks
    - Add `Gamepad2` icon import from lucide-react to `src/components/Sidebar.tsx`
    - Add "Games" nav item with `/games` path positioned after "Tutors" in the navItems array
    - Add "Games" link to `src/components/DashboardNavbarLinks.tsx` positioned after "Tutors" in the links array
    - Active styling is already handled by existing isActive logic in both components
    - _Requirements: 1.1, 1.3, 1.4, 1.5_

  - [x] 4.2 Register /games route in App.tsx
    - Import CharacterBuilderGame component in `src/App.tsx`
    - Add `<Route path="/games" element={<CharacterBuilderGame />} />` in the Protected Routes section after the `/tutors` route
    - _Requirements: 1.2, 1.6_

- [x] 5. Build game page layout and sub-components
  - [x] 5.1 Create CharacterBuilderGame page component with layout shell
    - Create `src/components/CharacterBuilderGame.tsx`
    - Replicate ScenarioSetup layout: Sidebar (fixed 256px left), TopAppBar (sticky 64px, with DashboardNavbarLinks), two-column content area offset by sidebar width
    - Left column: flex-1, contains game header, TargetPhraseCard, TileGrid
    - Right column: w-[420px] on lg+, sticky with `top-28` (64px + 48px), contains RoundProgress, ScoreTracker, BuiltDisplay, HintButton
    - Below lg breakpoint: single-column stacked layout (right column below left)
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.6_

  - [x] 5.2 Create TargetPhraseCard component
    - Create `src/components/game/TargetPhraseCard.tsx`
    - Display English target phrase in a visually distinct card with font size at least 1.5× base body text
    - Use `<h2>` with `aria-live="polite"` for screen reader accessibility on round changes
    - Ensure minimum 4.5:1 contrast ratio against background
    - _Requirements: 10.1, 10.2, 10.3_

  - [x] 5.3 Create RoundProgress component
    - Create `src/components/game/RoundProgress.tsx`
    - Display "Round X of 5" format using currentRound (1-indexed) and totalRounds
    - _Requirements: 6.3_

  - [x] 5.4 Create ScoreTracker component
    - Create `src/components/game/ScoreTracker.tsx`
    - Display cumulative score, update within 500ms of score change
    - _Requirements: 7.1, 7.4_

  - [x] 5.5 Create BuiltDisplay component
    - Create `src/components/game/BuiltDisplay.tsx`
    - Show selected characters so far in the current round
    - Reset to empty on new round (handled by reducer state)
    - _Requirements: 5.3, 6.4_

  - [x] 5.6 Create HintButton component
    - Create `src/components/game/HintButton.tsx`
    - Display hint button with usage count (X/3)
    - Disabled when hintsUsed >= 3 or all correct tiles selected
    - On click, dispatch USE_HINT action
    - _Requirements: 8.1, 8.3, 8.4_

- [x] 6. Implement tile grid with animations
  - [x] 6.1 Create Tile component with Framer Motion animations
    - Create `src/components/game/Tile.tsx`
    - Display Cantonese character at larger font size with Jyutping romanization underneath
    - Implement states: idle, correct (green glow, locked), incorrect (shake + red flash 500ms), hinted (pulse 2s)
    - Use Framer Motion for all animations: correct glow (400ms), incorrect shake (500ms), hint pulse (2s)
    - Tiles are focusable and activatable via Enter/Space for keyboard accessibility
    - Respect `prefers-reduced-motion` media query
    - _Requirements: 4.4, 4.5, 5.1, 5.2, 5.4, 8.1, 9.2, 9.3_

  - [x] 6.2 Create TileGrid component with staggered entrance and round transitions
    - Create `src/components/game/TileGrid.tsx`
    - Render 3×3 grid of Tile components
    - Staggered entrance animation: each tile appears with 50-100ms delay, each entrance completes within 300ms
    - Round transition: animate outgoing tiles out and incoming tiles in within 800ms total
    - Block tile selections during entrance/transition animations (animationState gate)
    - Use Framer Motion AnimatePresence for enter/exit transitions
    - _Requirements: 4.1, 9.1, 9.4, 9.5_

  - [x] 6.3 Create GameCompleteSummary component
    - Create `src/components/game/GameCompleteSummary.tsx`
    - Display final score, rounds completed (5 of 5), and "Play Again" button
    - Play Again dispatches RESTART_GAME action
    - _Requirements: 6.2_

- [x] 7. Wire components together and implement game flow
  - [x] 7.1 Integrate all components in CharacterBuilderGame page
    - Connect useCharacterBuilderGame hook to all sub-components
    - Wire tile selection: onTileSelect dispatches SELECT_TILE with tileIndex
    - Wire hint: onHint dispatches USE_HINT
    - Wire round completion: 1500ms celebration delay before dispatching NEXT_ROUND
    - Wire game completion: show GameCompleteSummary when gamePhase is 'game-complete'
    - Wire ANIMATION_COMPLETE dispatch after each animation finishes (via Framer Motion onAnimationComplete)
    - Implement hint highlighting: track hintedTileIndex, pass to TileGrid for pulse animation
    - _Requirements: 5.1, 5.2, 5.3, 6.1, 6.2, 6.4, 8.1, 9.5_

  - [x]* 7.2 Write unit tests for navigation integration
    - Test Sidebar renders "Games" link after "Tutors" with Gamepad2 icon
    - Test DashboardNavbarLinks renders "Games" link after "Tutors"
    - Test active styling applied when on `/games` route
    - Test `/games` route renders CharacterBuilderGame component
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_

  - [x]* 7.3 Write unit tests for game components
    - Test 9 tiles rendered per round
    - Test tile font hierarchy (character larger than Jyutping)
    - Test TargetPhraseCard has appropriate ARIA role/aria-live
    - Test GameCompleteSummary displays after round 5 with correct score
    - Test score starts at 0, round starts at 1
    - Test two-column layout present at large viewport
    - _Requirements: 2.2, 4.1, 4.4, 6.2, 7.1, 10.3_

- [x] 8. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for faster MVP
- Each task references specific requirements for traceability
- Checkpoints ensure incremental validation
- Property tests validate universal correctness properties from the design document using fast-check
- Unit tests validate specific examples and edge cases
- All game data is hardcoded — no API calls or loading states needed
- The layout mirrors the existing ScenarioSetup page pattern (Sidebar + TopAppBar + two-column content)
- Framer Motion is already available in the project as the `motion` package

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2", "1.3", "1.4"] },
    { "id": 2, "tasks": ["1.5", "2.1"] },
    { "id": 3, "tasks": ["2.2", "2.3", "2.4", "2.5", "2.6", "2.7", "2.8", "2.9"] },
    { "id": 4, "tasks": ["4.1", "4.2", "5.2", "5.3", "5.4", "5.5", "5.6"] },
    { "id": 5, "tasks": ["5.1", "6.1"] },
    { "id": 6, "tasks": ["6.2", "6.3"] },
    { "id": 7, "tasks": ["7.1"] },
    { "id": 8, "tasks": ["7.2", "7.3"] }
  ]
}
```
