/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import type { TileData } from '../../data/characterBuilderRounds';
import type { AnimationState } from '../../hooks/useCharacterBuilderGame';
import Tile from './Tile';

/**
 * TileGrid Component
 * Renders a 3×3 grid of interactive character tiles with staggered entrance
 * animations and round transition support via AnimatePresence.
 *
 * - Staggered entrance: each tile appears with 75ms delay (within 50-100ms spec)
 * - Round transitions: outgoing tiles exit and incoming tiles enter within 800ms total
 * - Blocks tile selections during non-idle animation states
 * - Respects prefers-reduced-motion accessibility preference
 *
 * Requirements: 4.1, 9.1, 9.4, 9.5
 */

interface TileGridProps {
  tiles: TileData[];
  selectedIndices: number[];
  animationState: AnimationState;
  onTileSelect: (tileIndex: number) => void;
  hintedTileIndex: number | null;
  lastSelectedTileIndex: number | null;
  roundKey: number;
}

export default function TileGrid({
  tiles,
  selectedIndices,
  animationState,
  onTileSelect,
  hintedTileIndex,
  lastSelectedTileIndex,
  roundKey,
}: TileGridProps) {
  const shouldReduceMotion = useReducedMotion();

  // Block all tile interactions during non-idle animation states (Req 9.5)
  const tilesDisabled = animationState !== 'idle';

  /**
   * Determine the visual state for a tile at a given index.
   * Priority: correct > incorrect > hinted > idle
   */
  function getTileState(tileIndex: number): 'idle' | 'correct' | 'incorrect' | 'hinted' {
    // If this tile has been correctly selected, show correct state
    if (selectedIndices.includes(tileIndex)) {
      return 'correct';
    }

    // If we're showing incorrect feedback and this was the last selected tile
    if (
      animationState === 'incorrect-feedback' &&
      lastSelectedTileIndex === tileIndex
    ) {
      return 'incorrect';
    }

    // If this tile is being hinted
    if (hintedTileIndex === tileIndex) {
      return 'hinted';
    }

    return 'idle';
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={roundKey}
        className="grid grid-cols-3 gap-4"
        role="group"
        aria-label="Character tile grid"
        initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0 }}
        animate={{ opacity: 1, transition: { duration: 0.1 } }}
        exit={
          shouldReduceMotion
            ? { opacity: 0 }
            : { opacity: 0, scale: 0.9, transition: { duration: 0.35, ease: 'easeIn' as const } }
        }
      >
        {tiles.map((tile, index) => (
          <Tile
            key={`${roundKey}-${index}`}
            tile={tile}
            state={getTileState(index)}
            disabled={tilesDisabled}
            onSelect={() => onTileSelect(index)}
            enterDelay={index * 75}
          />
        ))}
      </motion.div>
    </AnimatePresence>
  );
}
