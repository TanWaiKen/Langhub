/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CheckCircle2,
  XCircle,
  ArrowRight,
  Loader2,
  RotateCcw,
  Headphones,
  Video,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardNavbarLinks from './DashboardNavbarLinks';
import Sidebar from './Sidebar';
import { getQuizContext, generateQuizQuestions, type QuizQuestion, type QuizContext } from '../services/quizService';
import { createPodcast, type CreatePodcastSuccess, type ScriptSegment } from '../services/podcastService';
import { recordActivity } from '../services/progressService';

export default function ScenarioQuiz() {
  const [quizContext, setQuizContext] = useState<QuizContext | null>(null);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [quizComplete, setQuizComplete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPodcastModal, setShowPodcastModal] = useState(false);
  const [podcastLoading, setPodcastLoading] = useState(false);
  const [podcastResult, setPodcastResult] = useState<CreatePodcastSuccess | null>(null);
  const [podcastError, setPodcastError] = useState<string | null>(null);
  const [podcastMode, setPodcastMode] = useState<'audio' | 'video' | null>(null);

  useEffect(() => {
    const context = getQuizContext();
    if (context) {
      setQuizContext(context);
      loadQuiz(context);
    } else {
      setError('No scenario context found. Please generate a scenario first.');
      setLoading(false);
    }
  }, []);

  async function loadQuiz(context: QuizContext) {
    setLoading(true);
    setError(null);

    const result = await generateQuizQuestions(context);

    if (result.error) {
      setError(result.error);
    } else if (result.questions) {
      setQuestions(result.questions);
    }

    setLoading(false);
  }

  function handleSelectOption(optionId: string) {
    if (isAnswered) return;
    setSelectedOption(optionId);
  }

  function handleConfirmAnswer() {
    if (!selectedOption || isAnswered) return;
    setIsAnswered(true);

    const currentQuestion = questions[currentIndex];
    if (selectedOption === currentQuestion.correctAnswer) {
      setScore((prev) => prev + 1);
    }
  }

  function handleNextQuestion() {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setQuizComplete(true);
      // Record quiz completion with score
      if (quizContext) {
        const finalScore = Math.round(((score + (selectedOption === questions[currentIndex]?.correctAnswer ? 1 : 0)) / questions.length) * 100);
        recordActivity('quiz', quizContext.dialect, quizContext.learning_focus || 'Quiz', finalScore);
      }
    }
  }

  function handleRetry() {
    if (quizContext) {
      setQuestions([]);
      setCurrentIndex(0);
      setSelectedOption(null);
      setIsAnswered(false);
      setScore(0);
      setQuizComplete(false);
      loadQuiz(quizContext);
    }
  }

  async function handleGeneratePodcast(mode: 'audio' | 'video') {
    if (!quizContext) return;
    setPodcastMode(mode);
    setPodcastLoading(true);
    setPodcastError(null);
    setPodcastResult(null);
    setShowPodcastModal(false);

    try {
      const result = await createPodcast({
        learning_focus: quizContext.learning_focus,
        dialect: quizContext.dialect as 'Cantonese' | 'Mandarin',
        skill_level: quizContext.skill_level.toLowerCase() as 'beginner' | 'intermediate' | 'advanced',
        generate_video: mode === 'video' ? 'yes' : 'no',
      });
      setPodcastResult(result);
    } catch (e: any) {
      setPodcastError(e.message || 'Failed to generate podcast');
    } finally {
      setPodcastLoading(false);
    }
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary-container selection:text-on-primary-container relative">
      <Sidebar />

      {/* TopNavBar */}
      <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-20 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/10 flex items-center px-10 z-40">
        <DashboardNavbarLinks />
      </header>

      {/* Main Content */}
      <main className="ml-64 pt-24 px-10 pb-8 min-h-screen relative z-10">
        <div className="max-w-6xl mx-auto">
          {/* Header Section */}
          <header className="mb-6">
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-2.5 mb-1"
            >
              <span className="w-6 h-px bg-primary/40"></span>
              <span className="font-bold text-[10px] text-primary tracking-widest uppercase">
                Dialect Quiz
              </span>
            </motion.div>
            <div className="flex flex-col lg:flex-row lg:items-baseline lg:gap-4">
              <h2 className="font-headline text-4xl text-on-surface tracking-tight">
                {quizContext ? `${quizContext.dialect} — ${quizContext.learning_focus}` : 'Scenario Quiz'}
              </h2>
              <p className="text-on-surface-variant text-sm max-w-xl font-body">
                {quizContext
                  ? `${quizContext.skill_level} level • 5 questions`
                  : 'Test your dialect knowledge'}
              </p>
            </div>
          </header>

          {/* Loading State */}
          {loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-32 gap-6"
            >
              <Loader2 size={40} className="animate-spin text-primary" />
              <div className="text-center">
                <p className="text-on-surface font-bold text-lg">Generating your quiz...</p>
                <p className="text-on-surface-variant text-sm mt-1">
                  Creating 5 questions based on your {quizContext?.dialect} {quizContext?.learning_focus} scenario
                </p>
              </div>
            </motion.div>
          )}

          {/* Error State */}
          {error && !loading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-32 gap-6"
            >
              <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl px-8 py-6 text-center max-w-md">
                <p className="font-bold mb-2">Failed to generate quiz</p>
                <p className="text-sm">{error}</p>
              </div>
              <div className="flex gap-4">
                {quizContext && (
                  <button
                    onClick={() => loadQuiz(quizContext)}
                    className="flex items-center gap-2 px-6 py-3 bg-primary text-on-primary-container rounded-xl font-bold text-sm hover:brightness-110 active:scale-[0.98] transition-all"
                  >
                    <RotateCcw size={16} />
                    Try Again
                  </button>
                )}
                <Link
                  to="/heritage"
                  className="flex items-center gap-2 px-6 py-3 border border-outline-variant text-on-surface-variant rounded-xl font-bold text-sm hover:bg-surface-container transition-all"
                >
                  Back to Setup
                </Link>
              </div>
            </motion.div>
          )}

          {/* Quiz Complete State */}
          {quizComplete && !loading && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-20 gap-8"
            >
              <div className="glass-panel rounded-3xl p-12 text-center max-w-lg border border-primary/20">
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-primary-container/20 flex items-center justify-center">
                  <CheckCircle2 size={40} className="text-primary-container" />
                </div>
                <h3 className="font-headline text-4xl text-on-surface mb-3">Quiz Complete!</h3>
                <p className="text-on-surface-variant text-lg mb-8">
                  You scored <span className="text-primary font-bold">{score}</span> out of{' '}
                  <span className="font-bold">{questions.length}</span>
                </p>

                <div className="w-full bg-surface-container rounded-full h-3 mb-8">
                  <div
                    className="bg-primary-container h-3 rounded-full transition-all duration-500"
                    style={{ width: `${(score / questions.length) * 100}%` }}
                  />
                </div>

                <div className="flex flex-col gap-3">
                  <button
                    onClick={handleRetry}
                    className="w-full py-4 bg-primary text-on-primary-container rounded-xl font-bold flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all"
                  >
                    <RotateCcw size={18} />
                    Try Again
                  </button>
                  <button
                    onClick={() => setShowPodcastModal(true)}
                    className="w-full py-4 bg-tertiary-container text-on-tertiary-container rounded-xl font-bold flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all"
                  >
                    <Headphones size={18} />
                    Generate Podcast
                  </button>
                  <Link
                    to="/heritage"
                    className="w-full py-4 border border-outline-variant/30 text-on-surface hover:bg-surface-container-highest rounded-xl font-bold text-center transition-all"
                  >
                    Back to Scenario
                  </Link>
                </div>
              </div>
            </motion.div>
          )}

          {/* Podcast Loading State */}
          {podcastLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm"
            >
              <div className="glass-panel rounded-2xl p-10 text-center max-w-sm border border-white/10">
                <Loader2 size={48} className="animate-spin text-tertiary mx-auto mb-6" />
                <h4 className="font-bold text-on-surface text-lg mb-2">
                  Generating {podcastMode === 'video' ? 'Video' : 'Podcast'}...
                </h4>
                <p className="text-on-surface-variant text-sm">
                  This may take up to 60 seconds. Our AI is crafting your personalized {quizContext?.dialect} content.
                </p>
              </div>
            </motion.div>
          )}

          {/* Podcast Error */}
          {podcastError && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setPodcastError(null)}>
              <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-8 max-w-md w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                    <XCircle size={24} className="text-red-400" />
                  </div>
                  <h3 className="text-[20px] leading-[28px] font-semibold text-on-surface">Generation Failed</h3>
                </div>
                <p className="text-on-surface-variant text-sm leading-relaxed mb-6">{podcastError}</p>
                <button
                  onClick={() => setPodcastError(null)}
                  className="w-full py-3 bg-primary-container text-on-primary-container rounded-xl font-bold text-sm hover:brightness-110 active:scale-[0.98] transition-all"
                >
                  Close
                </button>
              </div>
            </div>
          )}

          {/* Active Quiz */}
          {!loading && !error && !quizComplete && currentQuestion && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Question + Options */}
              <div className="lg:col-span-8 space-y-6">
                {/* Progress Bar */}
                <div className="flex items-center gap-4">
                  <div className="flex-1 bg-surface-container rounded-full h-2">
                    <div
                      className="bg-primary-container h-2 rounded-full transition-all duration-300"
                      style={{ width: `${((currentIndex + 1) / questions.length) * 100}%` }}
                    />
                  </div>
                  <span className="text-[12px] font-bold text-on-surface-variant tracking-wider">
                    {currentIndex + 1} / {questions.length}
                  </span>
                </div>

                {/* Question Card */}
                <motion.div
                  key={currentIndex}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="glass-panel rounded-2xl p-8 border border-outline-variant/10"
                >
                  <h3 className="font-headline text-2xl text-on-surface leading-relaxed">
                    {currentQuestion.question}
                  </h3>
                </motion.div>

                {/* Options */}
                <div className="space-y-4">
                  {currentQuestion.options.map((opt, idx) => {
                    const isCorrect = isAnswered && opt.id === currentQuestion.correctAnswer;
                    const isWrong = isAnswered && opt.id === selectedOption && opt.id !== currentQuestion.correctAnswer;

                    return (
                      <motion.div
                        key={opt.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: idx * 0.1 }}
                        onClick={() => handleSelectOption(opt.id)}
                        className={`group p-5 rounded-2xl border transition-all cursor-pointer flex items-center gap-4 ${
                          isCorrect
                            ? 'bg-tertiary/10 border-tertiary/60 shadow-lg shadow-tertiary/10'
                            : isWrong
                              ? 'bg-red-500/10 border-red-500/40 shadow-lg shadow-red-500/10'
                              : selectedOption === opt.id
                                ? 'bg-surface-container-highest border-primary-container/60 shadow-lg shadow-primary-container/10 ring-1 ring-primary-container/30'
                                : 'bg-surface-container border-outline-variant/10 hover:border-primary-container/40 hover:bg-surface-container-high'
                        }`}
                      >
                        <span
                          className={`w-10 h-10 flex-shrink-0 rounded-xl flex items-center justify-center font-bold text-sm transition-colors ${
                            isCorrect
                              ? 'bg-tertiary text-surface'
                              : isWrong
                                ? 'bg-red-500 text-white'
                                : selectedOption === opt.id
                                  ? 'bg-primary-container text-on-primary-container'
                                  : 'bg-surface-container-high border border-outline-variant/20 text-on-surface-variant group-hover:bg-primary-container/20 group-hover:text-primary-container'
                          }`}
                        >
                          {isCorrect ? <CheckCircle2 size={18} /> : isWrong ? <XCircle size={18} /> : opt.id}
                        </span>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <p className={`font-bold transition-colors ${selectedOption === opt.id || isCorrect ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                              {opt.text}
                            </p>
                          </div>
                          <p className="text-xs text-on-surface-variant/60 mt-1 font-body">{opt.description}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>

              {/* Right Column: Actions & Feedback */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                {/* Confirm / Next Button */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-surface-container p-6 rounded-2xl border border-outline-variant/10 shadow-xl"
                >
                  {!isAnswered ? (
                    <button
                      onClick={handleConfirmAnswer}
                      disabled={!selectedOption}
                      className="w-full py-4 bg-primary text-on-primary-container rounded-xl font-bold flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      Confirm Answer
                      <CheckCircle2 size={18} />
                    </button>
                  ) : (
                    <button
                      onClick={handleNextQuestion}
                      className="w-full py-4 bg-primary-container text-on-primary-container rounded-xl font-bold flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all group"
                    >
                      {currentIndex < questions.length - 1 ? 'Next Question' : 'See Results'}
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  )}
                </motion.div>

                {/* Feedback Card (shown after answering) */}
                {isAnswered && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex-1 rounded-2xl border flex flex-col overflow-hidden shadow-2xl ${
                      selectedOption === currentQuestion.correctAnswer
                        ? 'bg-surface-container-high border-tertiary/20'
                        : 'bg-surface-container-high border-red-500/20'
                    }`}
                  >
                    <div
                      className={`px-6 py-4 border-b flex items-center justify-between ${
                        selectedOption === currentQuestion.correctAnswer
                          ? 'bg-tertiary/10 border-tertiary/10'
                          : 'bg-red-500/10 border-red-500/10'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {selectedOption === currentQuestion.correctAnswer ? (
                          <CheckCircle2 size={18} className="text-tertiary" />
                        ) : (
                          <XCircle size={18} className="text-red-400" />
                        )}
                        <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface">
                          {selectedOption === currentQuestion.correctAnswer ? 'Correct!' : 'Incorrect'}
                        </span>
                      </div>
                      {selectedOption === currentQuestion.correctAnswer && (
                        <span className="text-[10px] font-bold text-tertiary bg-tertiary/20 px-2.5 py-1 rounded-full">
                          +20 XP
                        </span>
                      )}
                    </div>
                    <div className="p-6 flex-1">
                      <h4 className="font-headline text-xl text-on-surface mb-3">
                        {selectedOption === currentQuestion.correctAnswer ? 'Well Done!' : 'Keep Learning!'}
                      </h4>
                      <p className="text-sm text-on-surface-variant leading-relaxed font-body">
                        {currentQuestion.explanation}
                      </p>
                      {selectedOption !== currentQuestion.correctAnswer && (
                        <p className="mt-4 text-sm text-tertiary font-bold">
                          Correct answer: {currentQuestion.correctAnswer}
                        </p>
                      )}
                    </div>
                  </motion.div>
                )}

                {/* Score Tracker */}
                <div className="bg-surface-container p-4 rounded-2xl border border-outline-variant/10 flex items-center justify-between">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                    Current Score
                  </span>
                  <span className="text-lg font-bold text-primary">
                    {score} / {questions.length}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Subtle Pattern Background */}
      <div className="fixed inset-0 pointer-events-none -z-0 opacity-[0.03]">
        <svg height="100%" width="100%">
          <pattern height="40" id="lattice-v2" patternUnits="userSpaceOnUse" width="40">
            <path d="M20 0L40 20L20 40L0 20Z" fill="none" stroke="currentColor" strokeWidth="0.5" />
          </pattern>
          <rect fill="url(#lattice-v2)" height="100%" width="100%" />
        </svg>
      </div>

      {/* Podcast Choice Modal */}
      <AnimatePresence>
        {showPodcastModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowPodcastModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel rounded-2xl p-8 max-w-md w-full border border-white/10 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-headline text-2xl text-on-surface">Choose Format</h3>
                <button onClick={() => setShowPodcastModal(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                  <X size={20} className="text-on-surface-variant" />
                </button>
              </div>
              <p className="text-on-surface-variant text-sm mb-8">
                Generate a personalized {quizContext?.dialect} learning content based on your scenario.
              </p>
              <div className="flex flex-col gap-4">
                <button
                  onClick={() => handleGeneratePodcast('audio')}
                  className="flex items-center gap-4 p-5 rounded-xl bg-surface-container border border-outline-variant/20 hover:border-tertiary/50 hover:bg-tertiary/5 transition-all group"
                >
                  <div className="w-14 h-14 rounded-xl bg-tertiary/10 border border-tertiary/20 flex items-center justify-center flex-shrink-0">
                    <Headphones size={28} className="text-tertiary" />
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-on-surface group-hover:text-tertiary transition-colors">Podcast</h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">Audio with dialogue script & subtitles</p>
                  </div>
                </button>
                <button
                  onClick={() => handleGeneratePodcast('video')}
                  className="flex items-center gap-4 p-5 rounded-xl bg-surface-container border border-outline-variant/20 hover:border-primary-container/50 hover:bg-primary-container/5 transition-all group"
                >
                  <div className="w-14 h-14 rounded-xl bg-primary-container/10 border border-primary-container/20 flex items-center justify-center flex-shrink-0">
                    <Video size={28} className="text-primary-container" />
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-on-surface group-hover:text-primary-container transition-colors">Visual Focus Video</h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">Video with background visuals & audio</p>
                  </div>
                </button>
              </div>
              <p className="mt-6 text-[11px] text-on-surface-variant/70 leading-relaxed border-t border-outline-variant/10 pt-4">
                ⚠️ AI-generated content may contain inaccuracies. Dialect pronunciations, translations, and cultural context should be verified with native speakers. Content is for educational purposes only.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Podcast Result Player with Captions */}
      <AnimatePresence>
        {podcastResult && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setPodcastResult(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel rounded-2xl max-w-3xl w-full border border-white/10 shadow-2xl max-h-[90vh] flex flex-col overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/5">
                <div className="flex items-center gap-3">
                  {podcastMode === 'video' ? (
                    <Video size={24} className="text-primary-container" />
                  ) : (
                    <Headphones size={24} className="text-tertiary" />
                  )}
                  <h3 className="font-headline text-xl text-on-surface">
                    {podcastMode === 'video' ? 'Visual Focus Video' : 'Podcast'} Ready
                  </h3>
                </div>
                <button onClick={() => setPodcastResult(null)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                  <X size={20} className="text-on-surface-variant" />
                </button>
              </div>

              {/* Media Player with Captions */}
              <div className="p-6">
                <PlayerWithCaptions
                  url={podcastResult.s3_url}
                  script={podcastResult.script || []}
                  isVideo={podcastMode === 'video'}
                />
              </div>

              {/* Script List (scrollable) */}
              {podcastResult.script && podcastResult.script.length > 0 && (
                <div className="flex-1 overflow-y-auto px-6 pb-6">
                  <h4 className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-4">
                    Script ({podcastResult.segments} segments)
                  </h4>
                  <div className="space-y-3">
                    {podcastResult.script.map((seg: ScriptSegment, idx: number) => (
                      <div key={idx} className="flex gap-3 p-3 rounded-lg bg-surface-container/50 border border-white/5">
                        <div className="flex-shrink-0">
                          <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded ${
                            seg.speaker === 'Host 1' ? 'bg-primary/10 text-primary' : 'bg-tertiary/10 text-tertiary'
                          }`}>
                            {seg.speaker}
                          </span>
                        </div>
                        <div className="flex-1">
                          <p className="text-sm text-on-surface leading-relaxed">{seg.script_display}</p>
                          {seg.start_time !== undefined && (
                            <p className="text-[10px] text-on-surface-variant mt-1 opacity-60">
                              {formatTime(seg.start_time)} — {formatTime(seg.end_time)}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Footer */}
              <div className="p-6 border-t border-white/5">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">
                    {quizContext?.dialect} • {quizContext?.learning_focus}
                  </span>
                  <a
                    href={podcastResult.s3_url}
                    download
                    className="flex items-center gap-2 px-4 py-2 bg-surface-container border border-outline-variant/30 rounded-lg text-sm font-bold text-on-surface hover:bg-surface-container-highest transition-all"
                  >
                    Download
                  </a>
                </div>
                <p className="text-[11px] text-on-surface-variant/70 leading-relaxed">
                  ⚠️ AI-generated content may contain inaccuracies. Dialect pronunciations, translations, and cultural context should be verified with native speakers. Content is for educational purposes only.
                </p>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/** Format seconds to mm:ss */
function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

/** Media player with synced captions overlay */
function PlayerWithCaptions({ url, script, isVideo }: { url: string; script: ScriptSegment[]; isVideo: boolean }) {
  const [currentTime, setCurrentTime] = useState(0);
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement>(null);

  const activeSegment = script.find(
    (s) => currentTime >= s.start_time && currentTime <= s.end_time
  );

  return (
    <div className="relative w-full rounded-xl overflow-hidden bg-black">
      {isVideo ? (
        <video
          ref={mediaRef as React.RefObject<HTMLVideoElement>}
          controls
          src={url}
          className="w-full aspect-video"
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
        />
      ) : (
        <div className="p-6 bg-surface-container rounded-xl">
          <audio
            ref={mediaRef as React.RefObject<HTMLAudioElement>}
            controls
            src={url}
            className="w-full"
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          />
        </div>
      )}

      {/* Dynamic Caption Overlay */}
      {activeSegment && (
        <div
          className={`absolute left-[5%] w-[90%] text-center pointer-events-none transition-opacity duration-200 ${
            isVideo ? 'bottom-16' : 'bottom-20'
          }`}
        >
          <div className="inline-block bg-black/80 backdrop-blur-sm px-4 py-3 rounded-lg border border-white/10">
            <span className="text-tertiary font-bold text-xs">{activeSegment.speaker}:</span>
            <p className="text-white text-sm mt-0.5 leading-relaxed">{activeSegment.script_display}</p>
          </div>
        </div>
      )}
    </div>
  );
}
