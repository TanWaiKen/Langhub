/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Lightbulb } from 'lucide-react';

/**
 * HintButton component — triggers hint with usage limit display.
 * Shows hint usage count (X/maxHints) and disables when limit reached
 * or all correct tiles have been selected.
 */

interface HintButtonProps {
  hintsUsed: number;
  maxHints: number;
  disabled: boolean;
  onHint: () => void;
}

export default function HintButton({ hintsUsed, maxHints, disabled, onHint }: HintButtonProps) {
  const isDisabled = disabled || hintsUsed >= maxHints;

  return (
    <button
      onClick={isDisabled ? undefined : onHint}
      disabled={isDisabled}
      aria-label={`Use hint. ${hintsUsed} of ${maxHints} hints used.`}
      className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-bold tracking-wide transition-all ${
        isDisabled
          ? 'bg-surface-dim border border-outline-variant/30 text-on-surface-variant/40 cursor-not-allowed opacity-60'
          : 'bg-primary-container/20 border border-primary-container/60 text-primary hover:bg-primary-container/30 hover:shadow-[0_0_12px_rgba(226,114,91,0.15)] active:scale-[0.97]'
      }`}
    >
      <Lightbulb size={18} />
      <span>Hint ({hintsUsed}/{maxHints})</span>
    </button>
  );
}
