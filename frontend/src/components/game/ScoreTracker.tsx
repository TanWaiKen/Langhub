/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * ScoreTracker Component
 * Displays the player's cumulative score in the right column status panel.
 * Re-renders on score prop change, satisfying the 500ms update requirement.
 *
 * Requirements: 7.1 (initialize to 0), 7.4 (display current cumulative score)
 */

interface ScoreTrackerProps {
  score: number;
}

export default function ScoreTracker({ score }: ScoreTrackerProps) {
  return (
    <div className="mb-6">
      <p className="text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant uppercase mb-2">
        Score
      </p>
      <p className="text-[36px] leading-[44px] font-headline font-semibold text-primary tabular-nums">
        {score}
      </p>
    </div>
  );
}
