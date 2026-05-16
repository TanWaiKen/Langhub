/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { useState, useEffect } from 'react';
import { 
  Maximize2, 
  Download, 
  RefreshCcw, 
  Info, 
  Volume2, 
  Play, 
  Maximize,
  ArrowRight,
  Home,
  Library,
  GraduationCap,
  History
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { getStoredScenarioData, type ScenarioData } from '../services/scenarioParserService';
import DashboardNavbarLinks from './DashboardNavbarLinks';
import Sidebar from './Sidebar';
import { MarkdownRenderer } from './MarkdownRenderer';

export default function ScenarioLearning() {
  const [scenarioMarkdown, setScenarioMarkdown] = useState<string | null>(null);
  const [scenarioData, setScenarioData] = useState<ScenarioData | null>(null);
  const [generatedDialect, setGeneratedDialect] = useState<string>('Malaysian Heritage Series');
  const [generatedTitle, setGeneratedTitle] = useState<string>('Ordering at the Kopitiam');

  // If a scenario was generated on the Onboarding page, load it
  useEffect(() => {
    try {
      const gen = sessionStorage.getItem('langhub-generated-scenario');
      if (gen) {
        setScenarioMarkdown(gen);
        sessionStorage.removeItem('langhub-generated-scenario');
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
      // Load parsed scenario data
      const stored = getStoredScenarioData();
      if (stored) {
        setScenarioData(stored);
      }
    } catch (e) {}
  }, []);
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
            <div className="flex items-center gap-3 mb-2">
              <span className="bg-tertiary/10 text-tertiary px-3 py-1 rounded-full text-[10px] font-bold border border-tertiary/20 uppercase tracking-widest">Active Scenario</span>
              <span className="text-on-surface-variant/30">|</span>
              <span className="text-on-surface-variant text-[10px] uppercase font-bold tracking-widest italic">{generatedDialect}</span>
            </div>
            <h2 className="font-headline text-4xl md:text-5xl text-on-surface">{scenarioData?.title || generatedTitle}</h2>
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
              {/* Scenario Image Panel */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="group relative glass-panel rounded-2xl overflow-hidden aspect-video shadow-2xl"
              >
                <img 
                  className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-700" 
                  src="https://lh3.googleusercontent.com/aida-public/AB6AXuDPbpddSaDV35K_IJ0sapXblYlunkIvGPlNRSwVkQMs50mzUxjxzmWzmzXPg372gPUq5XVq5klknmdiIF0amiyLSXKQJoF7Xt40-yqTTf6aQK33lM0QGP5yrRlxu22kgutgdTgh5bxVvhLHy0AZ2GqPyEWTok29OUZafYpcMhSq-_kGvgAwYa8UTBI4uuXYgiXOD3SO7gs830uu4IsyEYSKGwfZnUqxKG5qHwgRZV1_ZNr1d8z4G1KmWxK51U8tIj723WTKdEF3o5dM" 
                  alt="Traditional Kopitiam scene" 
                />
                {/* Overlay Controls */}
                <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-between p-6">
                  <div className="flex justify-end gap-3">
                    <ControlBtn icon={<Maximize2 size={18} />} />
                    <ControlBtn icon={<Download size={18} />} />
                    <ControlBtn icon={<RefreshCcw size={18} />} />
                  </div>
                  <div className="flex items-center gap-2">
                    <Info size={16} className="text-primary fill-primary/20" />
                    <p className="text-white text-xs font-semibold">Visualizing: Morning Rush at Petaling Street Kopitiam</p>
                  </div>
                </div>
              </motion.div>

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

              {/* Cultural Etiquette Guide */}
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
                  <Maximize size={18} className="text-on-surface-variant/40 cursor-pointer hover:text-secondary" />
                </div>
                
                <div className="space-y-6">
                  {scenarioData ? (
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

              {/* Pronunciation Guide */}
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="glass-panel rounded-2xl p-8 border-l-4 border-tertiary"
              >
                <div className="flex justify-between items-start mb-8">
                  <h3 className="font-headline text-2xl text-tertiary flex items-center gap-3">
                    <span className="text-xl">🔊</span> Pronunciation Guide
                  </h3>
                  <Maximize size={18} className="text-on-surface-variant/40 cursor-pointer hover:text-tertiary" />
                </div>

                <div className="space-y-4">
                  {scenarioData ? (
                    scenarioData.pronunciationGuide.length > 0 ? (
                      <>
                        {scenarioData.pronunciationGuide.map((item, idx) => (
                          <PronounceItem 
                            key={idx}
                            title={item.title} 
                            sub={item.subtitle} 
                            phonetics={item.phonetics} 
                          />
                        ))}
                        
                        {/* AI Status Chip */}
                        <div className="flex justify-center pt-4">
                          <div className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-tertiary/10 border border-tertiary/20">
                            <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse" />
                            <span className="text-[10px] font-bold text-tertiary uppercase tracking-widest">AI Feedback Active</span>
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-on-surface-variant text-sm">Generate a scenario to see pronunciation guide.</div>
                    )
                  ) : (
                    <div className="text-on-surface-variant text-sm">Generate a scenario to see pronunciation guide.</div>
                  )}
                </div>
              </motion.div>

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

function ControlBtn({ icon }: { icon: any }) {
  return (
    <button className="p-2 bg-black/40 backdrop-blur-md rounded-lg text-white hover:bg-primary transition-colors">
      {icon}
    </button>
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

function PronounceItem({ title, sub, phonetics }: { title: string, sub: string, phonetics: string[] }) {
  return (
    <div className="p-5 rounded-xl bg-surface-container-highest/30 border border-white/5 hover:border-tertiary/40 transition-all group">
      <div className="flex justify-between items-start mb-4">
        <div>
          <p className="text-xl font-bold text-on-surface">{title}</p>
          <p className="text-xs text-on-surface-variant italic font-body">{sub}</p>
        </div>
        <button className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-tertiary text-surface text-[10px] font-bold uppercase tracking-widest hover:brightness-110 active:scale-95 transition-all">
          <Play size={12} fill="currentColor" />
          Read Aloud
        </button>
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        {phonetics.map((p, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="bg-surface-container p-2 rounded text-xs font-mono font-bold tracking-widest text-on-surface">
              {p}
            </span>
            {i < phonetics.length - 1 && <ArrowRight size={14} className="text-tertiary" />}
          </div>
        ))}
      </div>
    </div>
  );
}
