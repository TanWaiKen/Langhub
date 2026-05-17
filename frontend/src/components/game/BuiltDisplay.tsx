/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * BuiltDisplay Component
 * Shows the Cantonese characters the player has selected so far in the current round.
 * Resets to empty on new round (handled by reducer state passing an empty array).
 */

interface BuiltDisplayProps {
  characters: string[];
}

export default function BuiltDisplay({ characters }: BuiltDisplayProps) {
  return (
    <div className="mb-6">
      <label className="block text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant uppercase mb-3">
        Built Phrase
      </label>
      <div className="min-h-[64px] flex items-center gap-1 px-4 py-3 rounded-xl border border-outline-variant/30 bg-surface-dim/50">
        {characters.length === 0 ? (
          <span className="text-on-surface-variant/50 text-sm italic">
            Select tiles to build the phrase…
          </span>
        ) : (
          characters.map((char, index) => (
            <span
              key={index}
              className="text-[32px] leading-[40px] font-semibold text-primary"
            >
              {char}
            </span>
          ))
        )}
      </div>
    </div>
  );
}
