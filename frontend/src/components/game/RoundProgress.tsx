/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * RoundProgress Component
 * Displays the current round number and total rounds in "Round X of Y" format.
 * Used in the right column status panel of the Character Builder game.
 */

interface RoundProgressProps {
  currentRound: number; // 1-indexed for display
  totalRounds: number;
}

export default function RoundProgress({ currentRound, totalRounds }: RoundProgressProps) {
  return (
    <div className="rounded-xl bg-surface-container-low p-4 shadow-sm">
      <p className="text-sm font-medium text-on-surface-variant">Progress</p>
      <p className="mt-1 text-lg font-semibold text-on-surface">
        Round {currentRound} of {totalRounds}
      </p>
    </div>
  );
}
