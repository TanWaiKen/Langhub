/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, useReducedMotion } from 'motion/react';
import type { TileData } from '../../data/characterBuilderRounds';
import { playPronunciation } from '../../services/pollyService';

/**
 * Tile Component
 * A single interactive character tile displaying a Cantonese character and its
 * Jyutping romanization. Supports four visual states with Framer Motion animations:
 * - idle: default interactive state
 * - correct: green glow, locked (400ms animation)
 * - incorrect: shake + red flash (500ms animation)
 * - hinted: pulsing border/glow (2s animation)
 *
 * Keyboard accessible: rendered as a <button>, activatable via Enter/Space.
 * Respects prefers-reduced-motion by disabling animations.
 *
 * Requirements: 4.4, 4.5, 5.1, 5.2, 5.4, 8.1, 9.2, 9.3
 */

interface TileProps {
  tile: TileData;
  state: 'idle' | 'correct' | 'incorrect' | 'hinted';
  disabled: boolean;
  onSelect: () => void;
  enterDelay: number;
}

/** Shake keyframes for incorrect selection (horizontal oscillation) */
const shakeAnimation = {
  x: [0, -6, 6, -4, 4, -2, 2, 0],
  transition: { duration: 0.5, ease: 'easeInOut' },
};

/** Pulse keyframes for hint state */
const pulseAnimation = {
  boxShadow: [
    '0 0 0 0 rgba(89, 222, 155, 0)',
    '0 0 12px 4px rgba(89, 222, 155, 0.4)',
    '0 0 0 0 rgba(89, 222, 155, 0)',
  ],
  scale: [1, 1.03, 1],
  transition: { duration: 2, ease: 'easeInOut' },
};

export default function Tile({ tile, state, disabled, onSelect, enterDelay }: TileProps) {
  const shouldReduceMotion = useReducedMotion();

  const isLocked = state === 'correct';
  const isDisabled = disabled || isLocked;

  // Base classes shared across all states
  const baseClasses =
    'relative flex flex-col items-center justify-center rounded-xl border px-3 py-4 min-h-[88px] w-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';

  // State-specific styling
  const stateClasses = (() => {
    switch (state) {
      case 'correct':
        return 'border-tertiary/60 bg-tertiary/10 shadow-[0_0_12px_rgba(89,222,155,0.3)] cursor-default';
      case 'incorrect':
        return 'border-destructive/60 bg-destructive/10 cursor-pointer';
      case 'hinted':
        return 'border-tertiary/40 bg-surface cursor-pointer';
      default:
        return 'border-outline-variant/40 bg-surface hover:border-primary-container/60 hover:bg-primary-container/5 cursor-pointer';
    }
  })();

  // Disabled styling override (when disabled but not locked-correct)
  const disabledClasses = isDisabled && !isLocked ? 'opacity-50 cursor-not-allowed' : '';

  // Determine the animate prop based on state
  const getAnimateProps = () => {
    if (shouldReduceMotion) {
      // No motion animations — just show final state visually via CSS
      return { opacity: 1, scale: 1, y: 0 };
    }

    switch (state) {
      case 'correct':
        return {
          scale: 1.05,
          boxShadow: '0 0 16px 4px rgba(89, 222, 155, 0.35)',
          transition: { duration: 0.4, ease: 'easeOut' },
        };
      case 'incorrect':
        return shakeAnimation;
      case 'hinted':
        return pulseAnimation;
      default:
        return { scale: 1, x: 0 };
    }
  };

  // Entrance animation
  const initialAnimation = shouldReduceMotion
    ? { opacity: 1, y: 0, scale: 1 }
    : { opacity: 0, y: 12, scale: 0.95 };

  const entranceAnimation = shouldReduceMotion
    ? { opacity: 1, y: 0, scale: 1 }
    : {
        opacity: 1,
        y: 0,
        scale: 1,
        transition: { delay: enterDelay / 1000, duration: 0.3, ease: 'easeOut' },
      };

  return (
    <motion.button
      type="button"
      onClick={isDisabled ? undefined : () => {
        playPronunciation(tile.character);
        onSelect();
      }}
      disabled={isDisabled}
      aria-label={`${tile.character}, ${tile.romanization}`}
      aria-pressed={state === 'correct'}
      className={`${baseClasses} ${stateClasses} ${disabledClasses}`}
      initial={initialAnimation}
      animate={{ ...entranceAnimation, ...getAnimateProps() } as any}
      whileTap={!isDisabled && !shouldReduceMotion ? { scale: 0.95 } : undefined}
    >
      {/* Cantonese character — prominent display */}
      <span className="text-3xl font-bold text-on-surface leading-tight" aria-hidden="true">
        {tile.character}
      </span>

      {/* Jyutping romanization — smaller text underneath */}
      <span className="text-xs text-on-surface-variant/70 mt-1 font-medium">
        {tile.romanization}
      </span>
    </motion.button>
  );
}
