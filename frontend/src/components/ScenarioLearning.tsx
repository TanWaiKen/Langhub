/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { 
  Volume2, 
  Maximize,
  ArrowRight,
  Home,
  Library,
  GraduationCap,
  History,
  Headphones,
  Video,
  Loader2,
  XCircle,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getStoredScenarioData, type ScenarioData } from '../services/scenarioParserService';
import DashboardNavbarLinks from './DashboardNavbarLinks';
import Sidebar from './Sidebar';
import { MarkdownRenderer } from './MarkdownRenderer';
import { fetchEtiquette, type EtiquetteSection as EtiquetteSectionData } from '../services/etiquetteService';
import { createPodcast } from '../services/podcastService';
import { recordActivity } from '../services/progressService';
import ScenarioQaChat from './ScenarioQaChat';

export default function ScenarioLearning() {
  const [scenarioMarkdown, setScenarioMarkdown] = useState<string | null>(null);
  const [scenarioData, setScenarioData] = useState<ScenarioData | null>(null);
  const [generatedDialect, setGeneratedDialect] = useState<string>('Malaysian Heritage Series');
  const [generatedTitle, setGeneratedTitle] = useState<string>('Ordering at the Kopitiam');
  const [etiquetteData, setEtiquetteData] = useState<EtiquetteSectionData[]>([]);
  const [etiquetteLoading, setEtiquetteLoading] = useState(false);
  const [quizContext, setQuizContext] = useState<any>(null);

  // Podcast / video generation
  const [podcastLoading, setPodcastLoading] = useState(false);
  const [podcastMode, setPodcastMode] = useState<'audio' | 'video' | null>(null);
  const [podcastError, setPodcastError] = useState<string | null>(null);
  const [showFormatPicker, setShowFormatPicker] = useState(false);

  useEffect(() => {
    try {
      const gen = sessionStorage.getItem('langhub-generated-scenario');
      if (gen) {
        setScenarioMarkdown(gen);
        // Don't remove — keep for etiquette API
      }
      const dialect = sessionStorage.getItem('langhub-generated-dialect');
      if (dialect) {
        setGeneratedDialect(dialect);
        sessionStorage.removeItem('langhub-generated-dialect');
      }
      const title = sessionStorage.getItem('langhub-generated-scenario-title');
      if (title) {
        setGeneratedTitle(title);
        sessionStorage.removeItem('langhub-generated-scenario-title');
      }
      const stored = getStoredScenarioData();
      if (stored) {
        setScenarioData(stored);
      }

      // Load Cultural Etiquette from API using quiz context
      const quizContextStr = sessionStorage.getItem('langhub-quiz-context');
      if (quizContextStr) {
        const ctx = JSON.parse(quizContextStr);
        setQuizContext(ctx);
        loadEtiquette(ctx, gen || '');
      } else if (dialect) {
        // Fallback: use just the dialect if no full context available
        const ctx = {
          dialect: dialect,
          skill_level: 'Beginner',
          preferred_language: 'English',
          learning_focus: 'Kopitiam',
          learning_support: 'Standard Learning',
        };
        setQuizContext(ctx);
        loadEtiquette(ctx, gen || '');
      }

      // Clean up scenario markdown from session after reading
      if (gen) sessionStorage.removeItem('langhub-generated-scenario');
    } catch (e) {}
  }, []);

  async function loadEtiquette(ctx: any, scenarioText: string) {
    setEtiquetteLoading(true);
    const result = await fetchEtiquette({
      dialect: ctx.dialect,
      skill_level: ctx.skill_level,
      preferred_language: ctx.preferred_language,
      learning_focus: ctx.learning_focus,
      learning_support_needs: ctx.learning_support,
      scenario_text: scenarioText,
    });
    setEtiquetteData(result.sections);
    setEtiquetteLoading(false);
  }

  async function handleGeneratePodcast(mode: 'audio' | 'video') {
    if (!quizContext) return;
    setShowFormatPicker(false);
    setPodcastMode(mode);
    setPodcastLoading(true);
    setPodcastError(null);
    try {
      const result = await createPodcast(
        {
          learning_focus: quizContext.learning_focus || 'Kopitiam culture',
          dialect: (quizContext.dialect === 'Cantonese' || quizContext.dialect === 'Mandarin')
            ? quizContext.dialect as 'Cantonese' | 'Mandarin'
            : 'Cantonese',
          skill_level: (quizContext.skill_level || 'beginner').toLowerCase() as 'beginner' | 'intermediate' | 'advanced',
          generate_video: mode === 'video' ? 'yes' : 'no',
        },
        180_000,
      );
      sessionStorage.setItem(
        'langhub-podcast-result',
        JSON.stringify({
          result,
          mode,
          dialect: quizContext.dialect,
          skill_level: quizContext.skill_level || 'beginner',
          learning_focus: quizContext.learning_focus || 'Kopitiam culture',
        }),
      );
      // Record podcast generation progress
      recordActivity('podcast', quizContext.dialect, quizContext.learning_focus || 'Podcast');
      window.open('/culture/podcast', '_blank');
    } catch (e: any) {
      setPodcastError(e.message || 'Failed to generate content');
    } finally {
      setPodcastLoading(false);
    }
  }
  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary/30 relative">
      <Sidebar />

      {/* TopNavBar */}
      <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-16 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10 shadow-sm flex items-center px-10 z-40">
        <DashboardNavbarLinks />
      </header>

      {/* Main Content Canvas */}
      <main className="ml-64 pt-24 pb-12 px-10 relative z-10">
        <div className="max-w-7xl mx-auto">
          <motion.header 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-8"
          >
            <div className="flex items-start justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="bg-tertiary/10 text-tertiary px-3 py-1 rounded-full text-[10px] font-bold border border-tertiary/20 uppercase tracking-widest">Active Scenario</span>
                  <span className="text-on-surface-variant/30">|</span>
                  <span className="text-on-surface-variant text-[10px] uppercase font-bold tracking-widest italic">{generatedDialect}</span>
                </div>
                <h2 className="font-headline text-4xl md:text-5xl text-on-surface">{scenarioData?.title || generatedTitle}</h2>
              </div>
              {/* Scenario Image — top right */}
              <div className="hidden lg:block w-48 h-32 rounded-xl overflow-hidden shadow-xl border border-white/10 flex-shrink-0 ml-6">
                <img 
                  className="w-full h-full object-cover" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDPbpddSaDV35K_IJ0sapXblYlunkIvGPlNRSwVkQMs50mzUxjxzmWzmzXPg372gPUq5XVq5klknmdiIF0amiyLSXKQJoF7Xt40-yqTTf6aQK33lM0QGP5yrRlxu22kgutgdTgh5bxVvhLHy0AZ2GqPyEWTok29OUZafYpcMhSq-_kGvgAwYa8UTBI4uuXYgiXOD3SO7gs830uu4IsyEYSKGwfZnUqxKG5qHwgRZV1_ZNr1d8z4G1KmWxK51U8tIj723WTKdEF3o5dM" 
                  alt="Scenario scene" 
                />
              </div>
            </div>
          </motion.header>

          {/* Two-Column Grid */}
          <div className="grid grid-cols-12 gap-8 items-start">
            {/* Left Column */}
            <div className="col-span-12 lg:col-span-7 space-y-8">
              {scenarioMarkdown && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-panel rounded-2xl p-6">
                  <h3 className="font-headline text-2xl mb-4">Generated Scenario</h3>
                    <MarkdownRenderer text={scenarioMarkdown} />
                </motion.div>
              )}

              {/* Context & Vocabulary Card */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="glass-panel rounded-2xl p-8 relative overflow-hidden"
              >
                {/* Lattice Detail */}
                <div className="absolute top-0 right-0 w-24 h-24 opacity-5 pointer-events-none" 
                     style={{ backgroundImage: 'linear-gradient(135deg, #ffb4a5 25%, transparent 25%, transparent 50%, #ffb4a5 50%, #ffb4a5 75%, transparent 75%, transparent)', backgroundSize: '8px 8px' }} />
                
                <div className="flex justify-between items-start mb-8">
                  <h3 className="font-headline text-3xl text-primary">Context & Vocabulary</h3>
                  <Maximize size={20} className="text-on-surface-variant/40 cursor-pointer hover:text-primary" />
                </div>

                <div className="space-y-10">
                  {scenarioData ? (
                    <>
                      <section>
                        <h4 className="text-[10px] font-bold text-secondary uppercase tracking-[0.25em] mb-6">Scene Description</h4>
                        <ul className="space-y-4 text-sm md:text-base text-on-surface leading-relaxed font-body">
                          {scenarioData.contextVocabulary.sceneDescription.map((desc, idx) => (
                            <li key={idx} className="flex gap-4">
                              <span className="text-primary font-bold">•</span>
                              <span>{desc}</span>
                            </li>
                          ))}
                        </ul>
                      </section>

                      <section>
                        <h4 className="text-[10px] font-bold text-secondary uppercase tracking-[0.25em] mb-6">Essential Vocabulary</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {scenarioData.contextVocabulary.essentialVocabulary.map((vocab, idx) => (
                            <VocabCard key={idx} hanzi={vocab.hanzi} pinyin={vocab.pinyin} dialect={vocab.dialect} />
                          ))}
                        </div>
                      </section>
                    </>
                  ) : (
                    <div className="text-on-surface-variant text-sm">Generate a scenario to see context and vocabulary.</div>
                  )}
                </div>
              </motion.div>
            </div>

            {/* Right Column */}
            <div className="col-span-12 lg:col-span-5 space-y-8">

              {/* Cultural Etiquette Guide — API driven */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-panel rounded-2xl p-8 border-l-4 border-secondary shadow-lg"
              >
                <div className="flex justify-between items-start mb-6">
                  <h3 className="font-headline text-2xl text-secondary flex items-center gap-3">
                    <span className="text-xl">🏮</span> Cultural Etiquette
                  </h3>
                  <span className="text-[10px] font-bold text-on-surface-variant bg-surface-container px-2 py-1 rounded-full">{generatedDialect}</span>
                </div>
                
                <div className="space-y-6">
                  {etiquetteLoading ? (
                    <div className="space-y-4">
                      {[1, 2].map((i) => (
                        <div key={i} className="animate-pulse space-y-2">
                          <div className="h-3 bg-surface-container rounded w-1/3" />
                          <div className="h-12 bg-surface-container rounded-xl" />
                        </div>
                      ))}
                    </div>
                  ) : etiquetteData.length > 0 ? (
                    etiquetteData.map((section, idx) => (
                      <div key={idx} className="space-y-2">
                        <h4 className="font-bold text-sm text-on-surface uppercase tracking-widest">{section.title}</h4>
                        <div className="bg-tertiary/5 rounded-xl p-3 border border-tertiary/20">
                          <p className="text-[8px] font-bold text-tertiary uppercase tracking-widest mb-1">DO</p>
                          <p className="text-xs text-on-surface-variant leading-relaxed">{section.doText}</p>
                        </div>
                        <div className="bg-primary/5 rounded-xl p-3 border border-primary/20">
                          <p className="text-[8px] font-bold text-primary uppercase tracking-widest mb-1">DON'T</p>
                          <p className="text-xs text-on-surface-variant leading-relaxed">{section.dontText}</p>
                        </div>
                      </div>
                    ))
                  ) : scenarioData ? (
                    <>
                      {scenarioData.culturalEtiquette.socialHierarchy && (
                        <div className="space-y-2">
                          <h4 className="font-bold text-sm flex items-center gap-2 text-on-surface uppercase tracking-widest">🎭 Social Hierarchy</h4>
                          <p className="text-sm text-on-surface-variant leading-relaxed">{scenarioData.culturalEtiquette.socialHierarchy}</p>
                        </div>
                      )}
                      {scenarioData.culturalEtiquette.commonTaboos && (
                        <div className="space-y-2 border-t border-outline-variant/10 pt-4">
                          <h4 className="font-bold text-sm flex items-center gap-2 text-on-surface uppercase tracking-widest">⚡ Common Taboos</h4>
                          <p className="text-sm text-on-surface-variant leading-relaxed">{scenarioData.culturalEtiquette.commonTaboos}</p>
                        </div>
                      )}
                      {scenarioData.culturalEtiquette.codeSwittchingTip && (
                        <div className="bg-secondary/5 rounded-xl p-4 border border-secondary/20">
                          <h4 className="text-[10px] font-bold text-secondary uppercase tracking-widest mb-2">Code-Switching Pro-Tip</h4>
                          <p className="text-xs text-on-surface italic font-medium leading-relaxed">{scenarioData.culturalEtiquette.codeSwittchingTip}</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-on-surface-variant text-sm">Generate a scenario to see cultural etiquette guidelines.</div>
                  )}
                </div>
              </motion.div>

              {/* Listen & Learn — Podcast / Video */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-panel rounded-2xl p-8 border-l-4 border-tertiary bg-tertiary/5"
              >
                <div className="flex items-start justify-between mb-4">
                  <h3 className="font-headline text-2xl text-tertiary flex items-center gap-3">
                    <span className="text-xl">🎙️</span> Listen & Learn
                  </h3>
                </div>
                <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">
                  Generate a personalized AI podcast or video for this scenario. Opens in a new tab with live captions and a cultural etiquette guide.
                </p>
                <button
                  onClick={() => setShowFormatPicker(true)}
                  disabled={!quizContext}
                  className="w-full py-4 bg-tertiary text-surface rounded-xl font-bold text-sm uppercase tracking-widest flex items-center justify-center gap-3 hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-tertiary/20 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Headphones size={20} />
                  Generate Podcast / Video
                </button>
              </motion.div>

              {/* Ask a Question — QA Chat */}
              {scenarioMarkdown && (
                <ScenarioQaChat scenarioContext={scenarioMarkdown} />
              )}

              {/* Next Step Action */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="glass-panel rounded-2xl p-6 border border-primary/20 bg-primary/5 group"
              >
                <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm text-primary uppercase tracking-widest">Session Complete</h4>
                    <p className="text-xs text-on-surface-variant font-body">Ready to test your knowledge of this scenario?</p>
                  </div>
                  <Link to="/scenario/quiz" className="flex items-center gap-2 px-8 py-3 bg-primary text-on-primary rounded-xl font-bold uppercase tracking-[0.15em] text-[10px] hover:brightness-110 active:scale-95 transition-all shadow-xl shadow-primary/20">
                    Take Quiz
                    <ArrowRight size={16} />
                  </Link>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </main>

      {/* Format Picker Modal */}
      {showFormatPicker && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
          onClick={() => setShowFormatPicker(false)}
        >
          <div
            className="glass-panel rounded-2xl p-8 max-w-md w-full border border-white/10 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-headline text-2xl text-on-surface">Choose Format</h3>
              <button onClick={() => setShowFormatPicker(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                <X size={20} className="text-on-surface-variant" />
              </button>
            </div>
            <p className="text-on-surface-variant text-sm mb-8">
              Generate personalized <span className="font-bold text-on-surface">{quizContext?.dialect}</span> learning content. Opens in a new tab.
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
                  <p className="text-xs text-on-surface-variant mt-0.5">Audio with dialogue script & live captions</p>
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
          </div>
        </div>
      )}

      {/* Generating Overlay */}
      {podcastLoading && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm">
          <div className="glass-panel rounded-2xl p-10 text-center max-w-sm border border-white/10">
            <Loader2 size={48} className="animate-spin text-tertiary mx-auto mb-6" />
            <h4 className="font-bold text-on-surface text-lg mb-2">
              Generating {podcastMode === 'video' ? 'Video' : 'Podcast'}...
            </h4>
            <p className="text-on-surface-variant text-sm">
              This may take up to 90 seconds. Crafting your personalized {quizContext?.dialect} content.
            </p>
          </div>
        </div>
      )}

      {/* Error Modal */}
      {podcastError && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setPodcastError(null)}
        >
          <div
            className="bg-surface-container border border-outline-variant/30 rounded-2xl p-8 max-w-md w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                <XCircle size={24} className="text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-on-surface">Generation Failed</h3>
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

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center pt-2 pb-6 px-4 bg-surface/80 backdrop-blur-xl border-t border-white/5 z-50">
         <MobileNavItem icon={<Home size={20} />} label="Home" to="/" />
         <MobileNavItem icon={<History size={20} />} label="Scenarios" to="/scenario" active />
         <MobileNavItem icon={<Library size={20} />} label="Culture" to="/culture" />
         <MobileNavItem icon={<GraduationCap size={20} />} label="Tutors" to="/tutors" />
      </nav>
    </div>
  );
}

function MobileNavItem({ icon, label, to, active = false }: { icon: any, label: string, to: string, active?: boolean }) {
  return (
    <Link to={to} className={`flex flex-col items-center gap-1 ${active ? 'text-primary' : 'text-on-surface-variant'}`}>
      {icon}
      <span className="text-[8px] font-bold uppercase tracking-widest">{label}</span>
    </Link>
  );
}

// @ts-ignore - Helper function may be used in future
function NavItem({ icon, label, to, active = false }: { icon: any, label: string, to: string, active?: boolean }) {
  return (
    <Link 
      to={to} 
      className={`flex items-center gap-4 py-3 px-4 rounded-lg transition-all duration-300 active:scale-95 group ${
        active 
          ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/10' 
          : 'text-on-surface-variant font-medium hover:text-on-surface hover:bg-surface-container-high/50'
      }`}
    >
      <span className={active ? 'text-primary' : 'group-hover:text-primary transition-colors'}>{icon}</span>
      <span className="text-sm uppercase tracking-widest">{label}</span>
    </Link>
  );
}



function VocabCard({ hanzi, pinyin, dialect }: { hanzi: string, pinyin: string, dialect: string }) {
  return (
    <div className="bg-surface-container-low p-5 rounded-xl border border-outline-variant/10 flex justify-between items-center group hover:border-primary/30 transition-all">
      <div>
        <p className="text-3xl font-headline mb-1 text-on-surface">{hanzi}</p>
        <p className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">
          {pinyin} <span className="text-tertiary ml-2 italic">"{dialect}"</span>
        </p>
      </div>
      <button className="p-2 rounded-full bg-white/5 text-on-surface-variant group-hover:text-primary group-hover:bg-primary/10 transition-all">
        <Volume2 size={20} />
      </button>
    </div>
  );
}
