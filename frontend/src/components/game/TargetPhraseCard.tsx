/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * TargetPhraseCard Component
 * Displays the English target phrase in a visually distinct card above the TileGrid.
 * Uses an <h2> with aria-live="polite" so screen readers announce round changes.
 * Font size is at least 1.5× base body text (text-2xl = 24px vs 16px base).
 * Maintains minimum 4.5:1 contrast ratio (light text on dark primary-container background).
 */

interface TargetPhraseCardProps {
  phrase: string;
}

export default function TargetPhraseCard({ phrase }: TargetPhraseCardProps) {
  return (
    <div className="rounded-xl bg-primary-container/20 border border-primary-container/40 px-6 py-5">
      <h2
        aria-live="polite"
        className="text-2xl font-semibold text-on-surface text-center"
      >
        {phrase}
      </h2>
    </div>
  );
}
