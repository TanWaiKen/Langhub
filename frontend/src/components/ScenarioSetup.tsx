/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Loader2, ChevronDown } from 'lucide-react';
import Sidebar from './Sidebar';
import DashboardNavbarLinks from './DashboardNavbarLinks';
import FileUploadZone from './FileUploadZone';
import { generateScenarioText } from '../services/scenarioTextService';
import { parseScenarioMarkdown, storeScenarioData } from '../services/scenarioParserService';
import { recordActivity } from '../services/progressService';
import type { HeritageFileState, FileProcessResult } from '../types/fileUpload';

/**
 * Dialect cards for the bento grid.
 * `value` matches the API's accepted dialect strings exactly.
 */
const DIALECTS = [
  {
    value: 'Cantonese',
    label: 'Cantonese',
    subtitle: '廣東話 • Yue Chinese',
    badge: 'High Fidelity',
    badgeColor: 'tertiary',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCNc9skK5iJ08pgXEppWFTflwUWP2RWla7sHwaUSRvzs-2iVtsOdXY-siIQsuv3sEmzrJ1oyapIFO59odJtHKy8KuPSwO_D_ORxuwc8xbuA2ARQdXs8nSiM73ASW7ifL-kscfZwc1kHTTlL7XTNACUSpYJDBdzXQIHHmnxuFEQcdE6sT4tjuqRs_RYHbf7PmkpO0McBrPpxqLSrEwii8afJt9rRK7JW7Cgx5-agbxaWq7qz3Vd6uvAPSk15FkmSmLgGDfYlHO_e6hGr',
  },
  {
    value: 'Hokkien',
    label: 'Hokkien',
    subtitle: '福建話 • Min Nan',
    badge: 'Heritage Standard',
    badgeColor: 'primary',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAKGzoE7u7aIzUmSd1dYs5l0h9dUH5IN1_yDJhUl55_ctp3iCVUv6G-MmKdmNWd-qnKVuuZ9TME44KT_4zzL52cio2FafeLaJZutxOGZL4NlrYFjkTZ8ssIBo_UWlelLyCsG8qMV76jQySSjm9FJ0XOthmxJil8KxQ7fQTUYrwPJ_pPUKM8rwD6blb2xPTqVgLwkluSZ6hxBLfB52_XfQepgo3gtDUNU42Nnyofj6cF7eSrk5WPqNrOyAYU2hQHSsBnxF1-bkBXcyh2',
  },
  {
    value: 'Hakka',
    label: 'Hakka',
    subtitle: '客家話 • Kejia',
    badge: 'Community Beta',
    badgeColor: 'secondary',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBQ14OdZ9-vBEZKpwMCWDzkUUshk93o1XjWahH7B7CcuFpRqNF-7ZKKbeaWl7fgW10JXtRS1e8WC2YwHNrSHWHVQ7yzIXNAaNi13H0l_8SJ2kIqHWqfOgRETCbXZrfE8z2IrRGB0p6z-324oWshogX821b8db8C80333xeaKbguoM5Fhh-XHFSBe246fJxOCbRu0VnYiFnuxBfPp1Tv2yNiOZkXvMp4VXb9KXlPIHsrQpYEaBGOAo79lzj1xpNfvlyEGSWWlg_QG5nZ',
  },
  {
    value: 'Teochew',
    label: 'TeoChew',
    subtitle: '潮州話 • Chaozhou',
    badge: null,
    badgeColor: null,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCSoMY1PO67tf9tIkEAL5Xs-xlui4ST7UwZJNqYOpzyn6fBWM2YalOSXzJy7NWkOTzQwhFzTfXfv9aRYABlaT5UoB_Kp0qKeDO9GKThMbmABMeNdA9Kr5DJY6SGE99qsd3nr9hHEb9xymNEuekX-K85i5V9KNIoo7n2lJP86X9p2t4BzGhismqgpe4EVhNboRHAbno-aRIkLeDIxh-uyKr2Py5SvPstnIXcgtqjUQcfi36Nk9j9fPw6yuQLeQnjUf85OcOS6BSRsSLx',
  },
  {
    value: 'Mandarin',
    label: 'Mandarin',
    subtitle: '普通話 • Standard Chinese',
    badge: null,
    badgeColor: null,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAd56tbd0M-EnfnmsSppVErJxK72bVKr6jTpuLr_tYdtVSRC0kZjzc1NScxEoOYmyp6AiG73cV5EpiDwWNqGFiZXznmuRkYiMqK0mQNocanivpMAAk9b6oi0axFa1YED17Nd03OC1WGrTQjQb0PGl3MtyOmMsHhpUNVEzUHSuNZk0m1hqzq_jFolomifq6YyF1BwnOOa8CGI0Hs0R6NDs35LJERwN5TZdngij2hiz9kWLhxjtfgMRRTAacOUonox1kXQN69re03s-l_',
  },
];

/**
 * Skill levels — matches API accepted values exactly.
 */
const SKILL_LEVELS = [
  { value: 'Beginner', label: 'Beginner' },
  { value: 'Intermediate', label: 'Intermediate' },
  { value: 'Advanced', label: 'Advanced' },
];

/**
 * Preferred language — matches API accepted values exactly.
 */
const PREFERRED_LANGUAGES = [
  { value: 'English', label: 'English' },
  { value: 'Chinese', label: 'Chinese' },
  { value: 'Bilingual', label: 'Bilingual' },
];

/**
 * Learning support options — matches API accepted values exactly.
 */
const LEARNING_SUPPORTS = [
  { value: 'Standard Learning', label: 'Standard Learning' },
  { value: 'ADHD Support', label: 'ADHD Support' },
  { value: 'Dyslexia Support', label: 'Dyslexia Support' },
  { value: 'Visual Learning Preference', label: 'Visual Learning' },
  { value: 'Auditory Learning Preference', label: 'Auditory Learning' },
  { value: 'Step by Step Processing', label: 'Step by Step' },
];

/**
 * Learning focus / scenario — user types freely; these are the API's known values for reference.
 * Accepted by API: "Kopitiam", "Market / Wet Market", "Family Gathering", "Workplace",
 * "School", "Medical Clinic", "Public Transport", "Night Market (Pasar Malam)"
 */

export default function ScenarioSetup() {
  const navigate = useNavigate();
  const [dialect, setDialect] = useState('Cantonese');
  const [skillLevel, setSkillLevel] = useState('Beginner');
  const [preferredLanguage, setPreferredLanguage] = useState('English');
  const [learningSupport, setLearningSupport] = useState('Standard Learning');
  const [learningFocus, setLearningFocus] = useState('Kopitiam');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [heritageFile, setHeritageFile] = useState<HeritageFileState>({
    uploadState: 'idle',
    fileName: null,
    fileSize: null,
    extractedText: null,
    imageData: null,
    error: null,
  });

  const handleFileProcessed = useCallback((result: FileProcessResult) => {
    if (result.type === 'pdf' || result.type === 'text') {
      setHeritageFile({
        uploadState: 'complete',
        fileName: result.fileName,
        fileSize: result.fileSize,
        extractedText: result.extractedText ?? null,
        imageData: null,
        error: null,
      });
    } else {
      setHeritageFile({
        uploadState: 'complete',
        fileName: result.fileName,
        fileSize: result.fileSize,
        extractedText: null,
        imageData:
          result.base64Data && result.mimeType
            ? { base64: result.base64Data, mimeType: result.mimeType }
            : null,
        error: null,
      });
    }
  }, []);

  const handleFileRemoved = useCallback(() => {
    setHeritageFile({
      uploadState: 'idle',
      fileName: null,
      fileSize: null,
      extractedText: null,
      imageData: null,
      error: null,
    });
  }, []);

  async function handleGenerate() {
    setLoading(true);
    setError(null);

    try {
      const response = await generateScenarioText({
        dialect,
        skill_level: skillLevel,
        preferred_language: preferredLanguage,
        learning_support: learningSupport,
        learning_focus: learningFocus,
        ...(heritageFile.extractedText && heritageFile.extractedText.trim()
          ? { reference_documents: heritageFile.extractedText }
          : {}),
        ...(heritageFile.imageData
          ? { image_payload: { base64: heritageFile.imageData.base64, mime_type: heritageFile.imageData.mimeType } }
          : {}),
      });

      if (response.error) {
        setError(response.error);
        setLoading(false);
        return;
      }

      if (response.result) {
        // Check if the API returned a refusal/error message instead of actual scenario content
        const refusalPatterns = [
          'cannot answer',
          'can\'t answer',
          'unable to generate',
          'sorry',
          'i cannot',
          'i can\'t',
          'not able to',
        ];
        const resultLower = response.result.toLowerCase();
        const isRefusal = refusalPatterns.some((p) => resultLower.startsWith(p) || (resultLower.length < 200 && resultLower.includes(p)));

        if (isRefusal) {
          setError(response.result);
          setLoading(false);
          return;
        }

        sessionStorage.setItem('langhub-generated-scenario', response.result);
        sessionStorage.setItem('langhub-generated-dialect', dialect);
        sessionStorage.setItem(
          'langhub-generated-scenario-title',
          `${DIALECTS.find((d) => d.value === dialect)?.label || dialect} - ${learningFocus}`
        );

        // Store setup fields for quiz generation
        sessionStorage.setItem('langhub-quiz-context', JSON.stringify({
          dialect,
          skill_level: skillLevel,
          preferred_language: preferredLanguage,
          learning_support: learningSupport,
          learning_focus: learningFocus,
        }));

        const parsed = parseScenarioMarkdown(response.result);
        storeScenarioData(parsed);

        // Record progress
        recordActivity('scenario', dialect, learningFocus);

        navigate('/scenario');
      }
    } catch (e: any) {
      setError(e.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary-container/30 relative">
      <Sidebar />

      {/* TopAppBar */}
      <header className="flex items-center justify-between px-10 h-16 ml-64 w-[calc(100%-16rem)] sticky top-0 z-40 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/10">
        <DashboardNavbarLinks />
        <span className="text-[12px] font-bold tracking-[0.05em] text-on-surface-variant">
          STEP 01 OF 03
        </span>
      </header>

      {/* Main Content */}
      <main className="ml-64 px-10 pt-12 pb-20 min-h-screen relative overflow-hidden">
        {/* Heritage Lattice Pattern */}
        <div
          className="absolute inset-0 pointer-events-none opacity-5 z-0"
          style={{
            backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(226, 114, 91, 0.05) 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 max-w-[1280px] mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <div className="flex flex-col lg:flex-row gap-12">
              {/* Main Content Area: Dialect Selection */}
              <section className="flex-1">
                <header className="mb-12">
                  <h1 className="font-headline text-[48px] leading-[56px] tracking-[-0.02em] font-semibold text-on-surface mb-4">
                    Choose Your Heritage
                  </h1>
                  <p className="text-[18px] leading-[28px] text-on-surface-variant max-w-2xl">
                    Select the dialect you wish to preserve and master. Our AI models are trained on ancestral recordings to capture the authentic soul of your lineage.
                  </p>
                </header>

                {/* Bento Grid for Dialects */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {DIALECTS.map((d) => (
                    <button
                      key={d.value}
                      onClick={() => setDialect(d.value)}
                      className={`text-left rounded-xl overflow-hidden group cursor-pointer transition-all duration-300 relative border backdrop-blur-[12px] ${
                        dialect === d.value
                          ? 'border-primary-container/60 bg-[rgba(30,32,35,0.8)] shadow-[0_0_20px_rgba(226,114,91,0.15)]'
                          : 'border-white/10 bg-[rgba(30,32,35,0.6)] hover:border-primary-container/40'
                      }`}
                    >
                      {/* Image */}
                      <div className="h-40 w-full relative overflow-hidden">
                        <img
                          src={d.image}
                          alt={d.label}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1e2023] to-transparent" />
                      </div>

                      {/* Content */}
                      <div className="p-6">
                        <h3 className="text-[20px] leading-[28px] font-semibold text-primary mb-1">
                          {d.label}
                        </h3>
                        <p className="text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant mb-4">
                          {d.subtitle}
                        </p>
                        {d.badge && (
                          <div className="flex gap-2">
                            <span
                              className={`px-2 py-1 text-[10px] font-bold rounded uppercase tracking-wider ${
                                d.badgeColor === 'tertiary'
                                  ? 'bg-tertiary/10 text-tertiary'
                                  : d.badgeColor === 'primary'
                                    ? 'bg-primary/10 text-primary'
                                    : 'bg-secondary/10 text-secondary'
                              }`}
                            >
                              {d.badge}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Selected indicator */}
                      {dialect === d.value && (
                        <div className="absolute top-3 right-3 w-6 h-6 bg-primary-container rounded-full flex items-center justify-center">
                          <svg className="w-3.5 h-3.5 text-on-primary-container" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </section>

              {/* Configuration Panel — Setup Identity */}
              <aside className="w-full lg:w-[420px]">
                <div className="backdrop-blur-[12px] bg-[rgba(30,32,35,0.6)] border border-white/10 p-8 rounded-2xl sticky top-28">
                  <h2 className="font-headline text-[32px] leading-[40px] font-medium text-on-surface mb-8">
                    Setup Identity
                  </h2>

                  {/* Skill Level */}
                  <div className="mb-8">
                    <label className="block text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant uppercase mb-4">
                      Skill Level
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {SKILL_LEVELS.map((s) => (
                        <button
                          key={s.value}
                          onClick={() => setSkillLevel(s.value)}
                          className={`px-4 py-2 rounded-full text-[12px] leading-[16px] tracking-[0.05em] font-bold transition-colors ${
                            skillLevel === s.value
                              ? 'border border-primary bg-primary/20 text-primary'
                              : 'border border-outline-variant bg-surface/80 hover:bg-primary/20 hover:border-primary text-on-surface-variant'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Preferred Language */}
                  <div className="mb-8">
                    <label className="block text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant uppercase mb-4">
                      Preferred Language
                    </label>
                    <div className="relative">
                      <select
                        value={preferredLanguage}
                        onChange={(e) => setPreferredLanguage(e.target.value)}
                        className="w-full bg-surface-dim border-b-2 border-outline-variant focus:border-secondary transition-colors py-3 px-4 appearance-none outline-none text-on-surface font-body text-base"
                      >
                        {PREFERRED_LANGUAGES.map((lang) => (
                          <option key={lang.value} value={lang.value}>
                            {lang.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-4 top-3.5 text-on-surface-variant pointer-events-none" size={20} />
                    </div>
                  </div>

                  {/* Learning Support */}
                  <div className="mb-8">
                    <label className="block text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant uppercase mb-4">
                      Learning Support
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {LEARNING_SUPPORTS.map((ls) => (
                        <button
                          key={ls.value}
                          onClick={() => setLearningSupport(ls.value)}
                          className={`px-3 py-2 rounded-full text-[11px] leading-[14px] tracking-[0.03em] font-bold transition-colors ${
                            learningSupport === ls.value
                              ? 'border border-tertiary bg-tertiary/20 text-tertiary'
                              : 'border border-outline-variant bg-surface/80 hover:bg-tertiary/10 hover:border-tertiary text-on-surface-variant'
                          }`}
                        >
                          {ls.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Learning Focus / Scenario */}
                  <div className="mb-10">
                    <label className="block text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant uppercase mb-4">
                      Scenario
                    </label>
                    <input
                      type="text"
                      value={learningFocus}
                      onChange={(e) => setLearningFocus(e.target.value.slice(0, 100))}
                      maxLength={100}
                      placeholder="e.g. Kopitiam, Family Gathering, Night Market..."
                      className="w-full bg-surface-dim border-b-2 border-outline-variant focus:border-secondary transition-colors py-3 px-4 outline-none text-on-surface font-body text-base placeholder:text-on-surface-variant/50"
                    />
                    <p className={`mt-2 text-xs ${learningFocus.length >= 90 ? 'text-red-400' : 'text-on-surface-variant/60'}`}>
                      {learningFocus.length}/100 characters {learningFocus.length >= 90 && '— approaching limit'}
                    </p>
                  </div>

                  {/* Heritage File Upload */}
                  <div className="mb-10">
                    <label className="block text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant uppercase mb-4">
                      Reference (Optional)
                    </label>
                    <FileUploadZone
                      onFileProcessed={handleFileProcessed}
                      onFileRemoved={handleFileRemoved}
                      disabled={loading}
                    />
                  </div>

                  {/* Error Modal */}
                  {error && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm" onClick={() => setError(null)}>
                      <div className="bg-surface-container border border-outline-variant/30 rounded-2xl p-8 max-w-md w-full shadow-2xl" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                            <span className="material-symbols-outlined text-red-400">error</span>
                          </div>
                          <h3 className="text-[20px] leading-[28px] font-semibold text-on-surface">Generation Failed</h3>
                        </div>
                        <p className="text-on-surface-variant text-sm leading-relaxed mb-6">{error}</p>
                        <button
                          onClick={() => setError(null)}
                          className="w-full py-3 bg-primary-container text-on-primary-container rounded-xl font-bold text-sm hover:brightness-110 active:scale-[0.98] transition-all"
                        >
                          Try Again
                        </button>
                      </div>
                    </div>
                  )}

                  {/* CTA Button */}
                  <button
                    onClick={handleGenerate}
                    disabled={loading}
                    className="w-full py-4 bg-primary text-on-primary-container rounded-xl text-[20px] leading-[28px] font-semibold hover:shadow-[0_0_20px_rgba(255,180,165,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <>
                        <Loader2 size={20} className="animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        Continue Journey
                        <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>

                  <p className="text-center mt-6 text-on-surface-variant text-[12px] leading-[16px] tracking-[0.05em] font-bold opacity-60">
                    By continuing, you agree to preserve the voice of your ancestors.
                  </p>
                </div>
              </aside>
            </div>
          </motion.div>
        </div>

        {/* Decorative Pattern */}
        <div className="fixed bottom-0 right-0 w-96 h-96 opacity-5 pointer-events-none" style={{ maskImage: 'linear-gradient(to bottom, black, transparent)', WebkitMaskImage: 'linear-gradient(to bottom, black, transparent)' }}>
          <svg className="w-full h-full text-primary fill-current" viewBox="0 0 100 100">
            <path d="M0,0 L100,0 L100,100 L0,100 Z M50,10 L90,50 L50,90 L10,50 Z" />
            <circle cx="50" cy="50" r="15" />
          </svg>
        </div>
      </main>
    </div>
  );
}
