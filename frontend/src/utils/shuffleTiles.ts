import type { RoundData, TileData } from "@/data/characterBuilderRounds";

/**
 * Fisher-Yates (Knuth) shuffle algorithm.
 * Shuffles the array in place and returns it.
 */
function fisherYatesShuffle<T>(array: T[]): T[] {
  for (let i = array.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

/**
 * Checks whether the correct answer tiles appear in their sequential answer order
 * when reading the grid left-to-right, top-to-bottom.
 *
 * Returns true if the constraint is VIOLATED (tiles are in sequential order).
 */
function isSequentialOrderViolated(tiles: TileData[]): boolean {
  // Extract the grid positions of correct tiles, filtered by their answerPosition order
  const correctTilesInGrid: { gridIndex: number; answerPosition: number }[] = [];

  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i].isCorrect && tiles[i].answerPosition !== undefined) {
      correctTilesInGrid.push({
        gridIndex: i,
        answerPosition: tiles[i].answerPosition!,
      });
    }
  }

  // Sort by answerPosition to check if their grid indices are in ascending order
  correctTilesInGrid.sort((a, b) => a.answerPosition - b.answerPosition);

  // Check if grid indices are strictly ascending (sequential order in reading order)
  for (let i = 1; i < correctTilesInGrid.length; i++) {
    if (correctTilesInGrid[i].gridIndex <= correctTilesInGrid[i - 1].gridIndex) {
      // Not in sequential order — constraint is satisfied
      return false;
    }
  }

  // All correct tiles appear in sequential answer order in reading order — violated
  return true;
}

/**
 * Combines correct answer tiles and distractors into a single array of 9 TileData,
 * then shuffles them with the constraint that correct tiles must NOT appear in their
 * sequential answer order within the grid's left-to-right, top-to-bottom reading order.
 *
 * Uses Fisher-Yates shuffle with up to 100 re-shuffle attempts.
 * Fallback: manually swap the first two correct answer tiles if constraint still violated.
 */
export function shuffleTiles(round: RoundData): TileData[] {
  const { correctAnswer, distractors, dialect, romanizationSystem } = round;

  // Convert correct answer tiles to TileData
  const correctTiles: TileData[] = correctAnswer.map((tile) => ({
    character: tile.character,
    romanization: tile.romanization,
    romanizationSystem,
    dialect,
    isCorrect: true,
    answerPosition: tile.position,
  }));

  // Convert distractor tiles to TileData
  const distractorTiles: TileData[] = distractors.map((tile) => ({
    character: tile.character,
    romanization: tile.romanization,
    romanizationSystem,
    dialect,
    isCorrect: false,
  }));

  // Combine into a single array of 9 tiles
  const allTiles: TileData[] = [...correctTiles, ...distractorTiles];

  // Shuffle and validate constraint (max 100 attempts)
  const MAX_ATTEMPTS = 100;

  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    fisherYatesShuffle(allTiles);

    if (!isSequentialOrderViolated(allTiles)) {
      return allTiles;
    }
  }

  // Fallback: manually swap the first two correct answer tiles in the grid
  const correctIndices: number[] = [];
  for (let i = 0; i < allTiles.length; i++) {
    if (allTiles[i].isCorrect) {
      correctIndices.push(i);
      if (correctIndices.length === 2) break;
    }
  }

  if (correctIndices.length >= 2) {
    [allTiles[correctIndices[0]], allTiles[correctIndices[1]]] = [
      allTiles[correctIndices[1]],
      allTiles[correctIndices[0]],
    ];
  }

  return allTiles;
}
