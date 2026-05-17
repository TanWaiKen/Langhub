# Requirements Document

## Introduction

Character Builder is a word game for the LangHub Cantonese language learning app. Players are shown a target English phrase and must select the correct Cantonese character tiles in order from a 3×3 grid of scrambled tiles (correct characters plus distractors). The game reinforces character-to-meaning associations, word order, and Jyutping pronunciation through interactive tile selection with animated feedback. The game consists of 5 hardcoded rounds using common Cantonese phrases, requires no backend services, and integrates into the existing dashboard navigation.

## Glossary

- **Game_Page**: The React page component rendered at the `/games` route that hosts the Character Builder game
- **Tile_Grid**: A 3×3 grid of 9 interactive character tiles displayed to the player each round
- **Tile**: A single interactive element in the Tile_Grid displaying a Cantonese character and its Jyutping romanization
- **Target_Phrase**: The English meaning displayed to the player that they must construct in Cantonese
- **Round**: A single challenge consisting of a Target_Phrase, correct answer tiles, and distractor tiles
- **Distractor_Tile**: A tile containing a common Cantonese character that is not part of the correct answer for the current round
- **Jyutping**: The romanization system for Cantonese pronunciation displayed beneath each character tile
- **Score_Tracker**: The component that calculates and displays the player's cumulative score
- **Round_Progress**: The component indicating which round the player is on out of 5 total
- **Built_Display**: The component showing the Cantonese characters the player has selected so far in the current round
- **Sidebar_Navigation**: The fixed left sidebar containing navigation links to app sections
- **Top_App_Bar**: The sticky top header bar containing the DashboardNavbarLinks component

## Requirements

### Requirement 1: Game Page Navigation Integration

**User Story:** As a learner, I want to access the Character Builder game from the sidebar and top navigation, so that I can easily find and play the game.

#### Acceptance Criteria

1. THE Sidebar_Navigation SHALL display a "Games" link with a Gamepad2 icon positioned after the "Tutors" link in the navigation items list
2. WHEN the player clicks the "Games" link in the Sidebar_Navigation, THE System SHALL navigate to the `/games` route and render the Game_Page with a visible page heading identifying it as the games section
3. THE Top_App_Bar SHALL include a "Games" link in the DashboardNavbarLinks component positioned after the "Tutors" link
4. WHILE the player is on the `/games` route, THE Sidebar_Navigation SHALL apply the active visual style to the "Games" link, matching the same active styling used for other navigation items (distinct text color and background differentiation from inactive links)
5. WHILE the player is on the `/games` route, THE Top_App_Bar SHALL apply the active visual style to the "Games" link, matching the same active styling used for other navigation items (distinct text color differentiation from inactive links)
6. THE Router SHALL register the `/games` route so that directly entering the URL in the browser address bar loads the Game_Page without falling back to the landing page

### Requirement 2: Game Page Layout

**User Story:** As a learner, I want the game page to follow the same layout as other dashboard pages, so that the experience feels consistent.

#### Acceptance Criteria

1. THE Game_Page SHALL use the same layout shell as the ScenarioSetup page consisting of the Sidebar_Navigation fixed at 256 px width on the left, the Top_App_Bar sticky at the top with a height of 64 px, and a two-column content area offset by the sidebar width
2. THE Game_Page SHALL render the following components in the left column in top-to-bottom order: game header, Target_Phrase card, and Tile_Grid
3. THE Game_Page SHALL render the following components in the right column in top-to-bottom order: Round_Progress, Score_Tracker, Built_Display, and a hint button
4. THE Game_Page left column SHALL occupy the remaining horizontal space and the right column SHALL have a fixed width of 420 px on viewports at or above the large breakpoint (1024 px)
5. WHILE the player scrolls the left column on viewports at or above 1024 px wide, THE right column panel SHALL remain sticky with a top offset equal to the Top_App_Bar height plus 48 px, keeping the entire right column panel within the viewport
6. IF the viewport width is below 1024 px, THEN THE Game_Page SHALL stack the right column below the left column in a single-column layout

### Requirement 3: Round Data Structure

**User Story:** As a learner, I want to practice with common Cantonese phrases, so that I learn useful everyday expressions.

#### Acceptance Criteria

1. THE Game_Page SHALL contain exactly 5 hardcoded rounds with the following target phrases in fixed order: "Good morning" (早晨), "Thank you" (多謝), "How much?" (幾多錢), "Delicious" (好好食), "Goodbye" (再見)
2. THE Game_Page SHALL store each round's data including the English meaning, the correct Cantonese characters in their required selection order, Jyutping pronunciation for each correct character, and distractor characters with their Jyutping, where the number of distractors per round equals 9 minus the number of correct characters so that each round always totals exactly 9 tiles
3. IF a correct answer contains repeated characters (e.g., 好好食), THEN THE Game_Page SHALL store each occurrence as a separate tile with its own position in the selection order
4. THE Game_Page SHALL ensure that distractor characters within a round are distinct from each other and distinct from the correct answer characters for that round
5. THE Game_Page SHALL NOT make any API calls to load or generate game data

### Requirement 4: Tile Grid Display

**User Story:** As a learner, I want to see scrambled character tiles with pronunciation guides, so that I can learn characters and their sounds simultaneously.

#### Acceptance Criteria

1. WHEN a round begins, THE Tile_Grid SHALL display exactly 9 tiles arranged in a 3×3 grid
2. THE Tile_Grid SHALL contain the correct answer characters plus distractor characters totaling 9 tiles, where each distractor character is distinct from every correct answer character in that round
3. WHEN a round begins, THE Tile_Grid SHALL randomize the positions of all 9 tiles such that the correct answer tiles do not appear in their sequential answer order within the grid's left-to-right, top-to-bottom reading order
4. THE Tile SHALL display the Cantonese character at a larger font size than the Jyutping romanization, with the Jyutping displayed directly underneath the character
5. WHILE no tile has been selected in the current round, THE Tile SHALL appear in a default idle state visually distinct from the correct-locked state and the incorrect-flash state

### Requirement 5: Tile Selection Mechanics

**User Story:** As a learner, I want to tap tiles in order to build the Cantonese phrase, so that I learn correct character order and compound structure.

#### Acceptance Criteria

1. WHEN the player taps a tile that is the next correct character in the answer sequence, THE Tile SHALL glow green and lock in place as unclickable
2. WHEN the player taps a tile that is not the next correct character in the answer sequence, THE Tile SHALL shake and flash red for 500 milliseconds then return to its default state
3. WHEN a correct tile is selected, THE Built_Display SHALL append that character to the built phrase
4. WHILE a tile is locked as correct, THE Tile SHALL remain visually distinct with a green glow and SHALL NOT respond to further taps

### Requirement 6: Round Progression

**User Story:** As a learner, I want to progress through multiple rounds, so that I can practice several phrases in one session.

#### Acceptance Criteria

1. WHEN the player correctly selects all characters for a round that is not the final round, THE Game_Page SHALL transition to the next round after a 1500-millisecond celebration delay
2. WHEN the player completes all 5 rounds, THE Game_Page SHALL display a game completion summary showing the final cumulative score, the number of rounds completed, and a "Play Again" button that restarts the game from round 1 with the score reset to zero
3. THE Round_Progress SHALL display the current round number and the total number of rounds in the format "Round X of 5"
4. WHEN a new round begins, THE Built_Display SHALL reset to empty and THE Tile_Grid SHALL display the new round's tiles in randomized positions

### Requirement 7: Scoring System

**User Story:** As a learner, I want to earn points for correct selections, so that I feel motivated to improve accuracy.

#### Acceptance Criteria

1. WHEN the game begins, THE Score_Tracker SHALL initialize the cumulative score to 0
2. WHEN the player selects a correct tile, THE Score_Tracker SHALL add 10 points to the cumulative score and update the displayed score within 500 milliseconds
3. WHEN the player completes a round with zero incorrect selections and zero hints used, THE Score_Tracker SHALL add a 50-point bonus to the cumulative score
4. WHILE the game is in progress from round 1 through the game completion summary, THE Score_Tracker SHALL display the current cumulative score

### Requirement 8: Hint System

**User Story:** As a learner, I want access to hints when I'm stuck, so that the game remains educational rather than frustrating.

#### Acceptance Criteria

1. WHEN the player clicks the hint button, THE Game_Page SHALL visually highlight the next correct tile in the sequence with a pulsing animation for 2 seconds
2. WHEN a hint is used during a round, THE Score_Tracker SHALL NOT award the 50-point no-mistake bonus for that round
3. THE Game_Page SHALL allow a maximum of 3 hints per round, and WHILE the hint limit for the current round has been reached, THE hint button SHALL appear disabled and SHALL NOT respond to clicks
4. WHILE all correct tiles for the current round have been selected, THE hint button SHALL appear disabled and SHALL NOT respond to clicks

### Requirement 9: Tile Animations

**User Story:** As a learner, I want satisfying visual feedback on tile interactions, so that the game feels polished and engaging.

#### Acceptance Criteria

1. WHEN a round begins, THE Tile_Grid SHALL animate tiles into view with a staggered entrance animation using Framer Motion, where each tile appears sequentially with a delay of 50 to 100 milliseconds between tiles and each tile's entrance animation completes within 300 milliseconds
2. WHEN the player selects a correct tile, THE Tile SHALL animate with a green glow confirmation using Framer Motion, completing the animation within 400 milliseconds
3. WHEN the player selects an incorrect tile, THE Tile SHALL animate with a horizontal shake and red flash using Framer Motion, completing the animation within 500 milliseconds before returning to its default visual state
4. WHEN a round transitions to the next round, THE Game_Page SHALL animate the outgoing tiles out and incoming tiles in using Framer Motion, with the full exit-and-entrance transition completing within 800 milliseconds
5. WHILE the Tile_Grid entrance animation or round transition animation is playing, THE Tile_Grid SHALL NOT respond to player tile selections

### Requirement 10: Target Phrase Display

**User Story:** As a learner, I want to clearly see what English phrase I need to build in Cantonese, so that I understand the goal of each round.

#### Acceptance Criteria

1. THE Game_Page SHALL display the current round's English Target_Phrase in a visually distinct card above the Tile_Grid, using a font size at least 1.5 times larger than the base body text and maintaining a minimum contrast ratio of 4.5:1 against its background
2. WHEN a new round begins, THE Game_Page SHALL immediately update the Target_Phrase card to show the new round's English meaning before the Tile_Grid entrance animation starts
3. THE Target_Phrase card SHALL be accessible to screen readers by marking the English phrase text with an appropriate heading or landmark role so that assistive technologies can identify the current round objective

### Requirement 11: Extensibility for Future Dialects

**User Story:** As a developer, I want the game data to be structured for easy extension, so that additional dialects can be added in the future.

#### Acceptance Criteria

1. THE Game_Page SHALL store round data in a typed array structure where each entry contains a dialect identifier, a character field, a romanization field, and a romanization system label, so that additional dialect sets can be added by appending entries to the array without modifying scoring, progression, or question-rendering logic
2. THE Game_Page SHALL only support Cantonese characters and Jyutping romanization in the initial implementation
3. WHEN a new dialect entry is added to the round data array, THE Game_Page SHALL render and score that entry using the same game logic as existing entries, requiring no conditional branches specific to the new dialect
