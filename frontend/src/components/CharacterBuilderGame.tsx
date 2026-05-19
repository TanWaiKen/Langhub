/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * CharacterBuilderGame Page Component
 * Hosts the Cantonese character-building word game at the /games route.
 * Layout mirrors ScenarioSetup: Sidebar + TopAppBar + two-column content area.
 *
 * On mount, attempts to generate dynamic rounds via Bedrock AI.
 * Falls back to hardcoded practice rounds if generation fails.
 */

import { useState, useEffect, useCallback } from 'react';
import { Loader2, Sparkles, RefreshCw } from 'lucide-react';
import Sidebar from './Sidebar';
import DashboardNavbarLinks from './DashboardNavbarLinks';
import TargetPhraseCard from './game/TargetPhraseCard';
import RoundProgress from './game/RoundProgress';
import ScoreTracker from './game/ScoreTracker';
import BuiltDisplay from './game/BuiltDisplay';
import HintButton from './game/HintButton';
import TileGrid from './game/TileGrid';
import GameCompleteSummary from './game/GameCompleteSummary';
import { useCharacterBuilderGame } from '../hooks/useCharacterBuilderGame';
import { generateRounds } from '../services/characterBuilderService';
import { recordActivity } from '../services/progressService';

export default function CharacterBuilderGame() {
  const { state, dispatch, currentRoundData, totalRounds } = useCharacterBuilderGame();

  // Loading state for AI generation
  const [isGenerating, setIsGenerating] = useState(true);
  const [isGenerated, setIsGenerated] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);

  // Track the last selected tile index for incorrect feedback animation
  const [lastSelectedTileIndex, setLastSelectedTileIndex] = useState<number | null>(null);

  // Read setup selections from sessionStorage (set by GameSetup)
  const gameDialect = sessionStorage.getItem('langhub-game-dialect') || 'Cantonese';
  const gameDifficulty = sessionStorage.getItem('langhub-game-difficulty') || 'Intermediate';

  // Generate rounds on mount
  const loadRounds = useCallback(async () => {
    setIsGenerating(true);
    setGenerationError(null);

    const result = await generateRounds(gameDialect, gameDifficulty);

    if (result.rounds) {
      dispatch({ type: 'LOAD_ROUNDS', rounds: result.rounds });
      setIsGenerated(result.isGenerated);
      if (result.error) setGenerationError(result.error);
    }

    setIsGenerating(false);
  }, [dispatch, gameDialect, gameDifficulty]);

  useEffect(() => {
    loadRounds();
  }, [loadRounds]);

  // Derive display values from state
  const phrase = currentRoundData.targetPhrase;
  const currentRound = state.currentRound + 1; // 1-indexed for display
  const score = state.score;
  const characters = state.selectedIndices.map(
    (idx) => state.shuffledTiles[idx].character
  );
  const hintsUsed = state.hintsUsed;
  const maxHints = 3;

  // Compute hinted tile index when in hint-pulse animation state
  const hintedTileIndex: number | null = (() => {
    if (state.animationState !== 'hint-pulse') return null;
    const nextExpectedPosition = state.selectedIndices.length;
    const idx = state.shuffledTiles.findIndex(
      (tile, index) =>
        tile.isCorrect &&
        tile.answerPosition === nextExpectedPosition &&
        !state.selectedIndices.includes(index)
    );
    return idx >= 0 ? idx : null;
  })();

  // Handle tile selection
  const onTileSelect = (tileIndex: number) => {
    setLastSelectedTileIndex(tileIndex);
    dispatch({ type: 'SELECT_TILE', tileIndex });
  };

  // Handle hint
  const onHint = () => {
    dispatch({ type: 'USE_HINT' });
  };

  // Handle Play Again — generate new rounds
  const onPlayAgain = async () => {
    setIsGenerating(true);
    setGenerationError(null);

    const result = await generateRounds(gameDialect, gameDifficulty);

    if (result.rounds) {
      dispatch({ type: 'LOAD_ROUNDS', rounds: result.rounds });
      setIsGenerated(result.isGenerated);
      if (result.error) setGenerationError(result.error);
    }

    setIsGenerating(false);
  };

  // Hint button disabled when: hints maxed out OR all correct tiles selected
  const hintDisabled =
    state.hintsUsed >= maxHints ||
    state.selectedIndices.length === currentRoundData.correctAnswer.length;

  // Auto-dispatch ANIMATION_COMPLETE after animation durations
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout> | null = null;

    switch (state.animationState) {
      case 'correct-feedback':
        timeout = setTimeout(() => dispatch({ type: 'ANIMATION_COMPLETE' }), 400);
        break;
      case 'incorrect-feedback':
        timeout = setTimeout(() => dispatch({ type: 'ANIMATION_COMPLETE' }), 500);
        break;
      case 'hint-pulse':
        timeout = setTimeout(() => dispatch({ type: 'ANIMATION_COMPLETE' }), 2000);
        break;
      case 'entering':
        timeout = setTimeout(() => dispatch({ type: 'ANIMATION_COMPLETE' }), 900);
        break;
    }

    return () => {
      if (timeout) clearTimeout(timeout);
    };
  }, [state.animationState, dispatch]);

  // Handle round completion: 1500ms celebration delay before advancing
  useEffect(() => {
    if (state.gamePhase !== 'round-complete') return;

    const timeout = setTimeout(() => {
      dispatch({ type: 'NEXT_ROUND' });
    }, 1500);

    return () => clearTimeout(timeout);
  }, [state.gamePhase, dispatch]);

  // Record progress when game completes
  useEffect(() => {
    if (state.gamePhase === 'game-complete') {
      recordActivity('game', 'Cantonese', 'Character Builder', Math.round((score / (totalRounds * 100)) * 100));
    }
  }, [state.gamePhase]);

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary-container/30 relative">
      <Sidebar />

      {/* TopAppBar */}
      <header className="flex items-center justify-between px-10 h-16 ml-64 w-[calc(100%-16rem)] sticky top-0 z-40 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/10">
        <DashboardNavbarLinks />
      </header>

      {/* Main Content */}
      <main className="ml-64 px-10 pt-12 pb-20 min-h-screen relative overflow-hidden">
        <div className="relative z-10 max-w-[1280px] mx-auto">
          <div className="flex flex-col lg:flex-row gap-12">
            {/* Left Column — Game Interaction */}
            <section className="flex-1">
              {/* Game Header */}
              <header className="mb-12">
                <h1 className="font-headline text-[48px] leading-[56px] tracking-[-0.02em] font-semibold text-on-surface mb-4">
                  Character Builder
                </h1>
                <p className="text-[18px] leading-[28px] text-on-surface-variant max-w-2xl">
                  Select the correct Cantonese characters in order to build the target phrase.
                </p>
                {/* AI generation badge */}
                {!isGenerating && (
                  <div className="mt-3 flex items-center gap-2">
                    {isGenerated ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-tertiary/10 text-tertiary border border-tertiary/20">
                        <Sparkles size={12} />
                        AI Generated
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-surface-container text-on-surface-variant border border-outline-variant/30">
                        Practice Mode
                      </span>
                    )}
                    {generationError && (
                      <span className="text-[11px] text-on-surface-variant/60 italic">
                        {generationError}
                      </span>
                    )}
                  </div>
                )}
              </header>

              {isGenerating ? (
                /* Loading State */
                <div className="flex flex-col items-center justify-center py-20">
                  <Loader2 size={40} className="animate-spin text-primary mb-4" />
                  <p className="text-lg font-medium text-on-surface mb-2">Generating new phrases…</p>
                  <p className="text-sm text-on-surface-variant">AI is creating unique Cantonese challenges for you</p>
                </div>
              ) : state.gamePhase === 'game-complete' ? (
                <GameCompleteSummary
                  score={score}
                  roundsCompleted={totalRounds}
                  onPlayAgain={onPlayAgain}
                />
              ) : (
                <>
                  {/* Target Phrase Card */}
                  <div className="mb-8">
                    <TargetPhraseCard phrase={phrase} />
                  </div>

                  {/* Tile Grid */}
                  <TileGrid
                    tiles={state.shuffledTiles}
                    selectedIndices={state.selectedIndices}
                    animationState={state.animationState}
                    onTileSelect={onTileSelect}
                    hintedTileIndex={hintedTileIndex}
                    lastSelectedTileIndex={lastSelectedTileIndex}
                    roundKey={state.currentRound}
                  />
                </>
              )}
            </section>

            {/* Right Column — Sticky Status Panel */}
            <aside className="w-full lg:w-[420px]">
              <div className="backdrop-blur-[12px] bg-[rgba(30,32,35,0.6)] border border-white/10 p-8 rounded-2xl sticky top-28">
                <RoundProgress currentRound={currentRound} totalRounds={totalRounds} />

                <div className="mt-6">
                  <ScoreTracker score={score} />
                </div>

                <BuiltDisplay characters={characters} />

                <HintButton
                  hintsUsed={hintsUsed}
                  maxHints={maxHints}
                  disabled={hintDisabled || isGenerating}
                  onHint={onHint}
                />

                {/* Generate New Rounds button */}
                {!isGenerating && state.gamePhase === 'playing' && state.currentRound === 0 && state.selectedIndices.length === 0 && (
                  <button
                    onClick={loadRounds}
                    className="mt-4 w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold tracking-wide text-on-surface-variant/70 border border-outline-variant/30 hover:border-primary-container/50 hover:text-primary transition-all"
                  >
                    <RefreshCw size={14} />
                    Generate New Phrases
                  </button>
                )}
              </div>
            </aside>
          </div>
        </div>
      </main>
    </div>
  );
}
