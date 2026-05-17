/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, useReducedMotion } from 'motion/react';

/**
 * GameCompleteSummary Component
 * Displays the end-of-game screen with final score, rounds completed,
 * and a "Play Again" button that dispatches RESTART_GAME.
 *
 * Requirements: 6.2 (game completion summary with final score, rounds completed, Play Again)
 */

interface GameCompleteSummaryProps {
  score: number;
  roundsCompleted: number;
  onPlayAgain: () => void;
}

export default function GameCompleteSummary({
  score,
  roundsCompleted,
  onPlayAgain,
}: GameCompleteSummaryProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? undefined : { opacity: 0, y: 24 }}
      animate={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: 'easeOut' }}
      className="flex flex-col items-center justify-center rounded-2xl bg-surface-container-low p-8 shadow-md text-center"
    >
      <p className="text-4xl mb-2">🎉</p>
      <h2 className="text-2xl font-headline font-semibold text-on-surface mb-2">
        Game Complete!
      </h2>
      <p className="text-sm text-on-surface-variant mb-6">
        Great work building those Cantonese phrases.
      </p>

      <div className="mb-6 w-full max-w-xs space-y-3">
        <div className="rounded-xl bg-surface-container p-4">
          <p className="text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant uppercase mb-1">
            Final Score
          </p>
          <p className="text-[36px] leading-[44px] font-headline font-semibold text-primary tabular-nums">
            {score}
          </p>
        </div>

        <div className="rounded-xl bg-surface-container p-4">
          <p className="text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant uppercase mb-1">
            Rounds Completed
          </p>
          <p className="text-lg font-semibold text-on-surface">
            {roundsCompleted} of 5
          </p>
        </div>
      </div>

      <button
        onClick={onPlayAgain}
        className="px-6 py-3 rounded-xl bg-primary text-on-primary font-bold text-sm tracking-wide transition-all hover:shadow-[0_0_16px_rgba(226,114,91,0.25)] hover:scale-[1.02] active:scale-[0.97]"
      >
        Play Again
      </button>
    </motion.div>
  );
}
