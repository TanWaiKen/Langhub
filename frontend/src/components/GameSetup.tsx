/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * GameSetup Page Component
 * Mirrors the Heritage (ScenarioSetup) layout: Sidebar + TopAppBar + two-column.
 * Left column: Dialect selection bento grid.
 * Right column: Difficulty selection + Start Game CTA.
 *
 * Only Cantonese is functional for now — other dialects show a "Coming Soon" overlay.
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import { ArrowRight, Lock } from 'lucide-react';
import Sidebar from './Sidebar';
import DashboardNavbarLinks from './DashboardNavbarLinks';

const DIALECTS = [
  {
    value: 'Cantonese',
    label: 'Cantonese',
    subtitle: '廣東話 • Yue Chinese',
    badge: 'Available',
    badgeColor: 'tertiary',
    available: true,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCNc9skK5iJ08pgXEppWFTflwUWP2RWla7sHwaUSRvzs-2iVtsOdXY-siIQsuv3sEmzrJ1oyapIFO59odJtHKy8KuPSwO_D_ORxuwc8xbuA2ARQdXs8nSiM73ASW7ifL-kscfZwc1kHTTlL7XTNACUSpYJDBdzXQIHHmnxuFEQcdE6sT4tjuqRs_RYHbf7PmkpO0McBrPpxqLSrEwii8afJt9rRK7JW7Cgx5-agbxaWq7qz3Vd6uvAPSk15FkmSmLgGDfYlHO_e6hGr',
  },
  {
    value: 'Hokkien',
    label: 'Hokkien',
    subtitle: '福建話 • Min Nan',
    badge: 'Coming Soon',
    badgeColor: 'primary',
    available: false,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAKGzoE7u7aIzUmSd1dYs5l0h9dUH5IN1_yDJhUl55_ctp3iCVUv6G-MmKdmNWd-qnKVuuZ9TME44KT_4zzL52cio2FafeLaJZutxOGZL4NlrYFjkTZ8ssIBo_UWlelLyCsG8qMV76jQySSjm9FJ0XOthmxJil8KxQ7fQTUYrwPJ_pPUKM8rwD6blb2xPTqVgLwkluSZ6hxBLfB52_XfQepgo3gtDUNU42Nnyofj6cF7eSrk5WPqNrOyAYU2hQHSsBnxF1-bkBXcyh2',
  },
  {
    value: 'Hakka',
    label: 'Hakka',
    subtitle: '客家話 • Kejia',
    badge: 'Coming Soon',
    badgeColor: 'secondary',
    available: false,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBQ14OdZ9-vBEZKpwMCWDzkUUshk93o1XjWahH7B7CcuFpRqNF-7ZKKbeaWl7fgW10JXtRS1e8WC2YwHNrSHWHVQ7yzIXNAaNi13H0l_8SJ2kIqHWqfOgRETCbXZrfE8z2IrRGB0p6z-324oWshogX821b8db8C80333xeaKbguoM5Fhh-XHFSBe246fJxOCbRu0VnYiFnuxBfPp1Tv2yNiOZkXvMp4VXb9KXlPIHsrQpYEaBGOAo79lzj1xpNfvlyEGSWWlg_QG5nZ',
  },
  {
    value: 'Teochew',
    label: 'Teochew',
    subtitle: '潮州話 • Chaozhou',
    badge: 'Coming Soon',
    badgeColor: null,
    available: false,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCSoMY1PO67tf9tIkEAL5Xs-xlui4ST7UwZJNqYOpzyn6fBWM2YalOSXzJy7NWkOTzQwhFzTfXfv9aRYABlaT5UoB_Kp0qKeDO9GKThMbmABMeNdA9Kr5DJY6SGE99qsd3nr9hHEb9xymNEuekX-K85i5V9KNIoo7n2lJP86X9p2t4BzGhismqgpe4EVhNboRHAbno-aRIkLeDIxh-uyKr2Py5SvPstnIXcgtqjUQcfi36Nk9j9fPw6yuQLeQnjUf85OcOS6BSRsSLx',
  },
  {
    value: 'Mandarin',
    label: 'Mandarin',
    subtitle: '普通話 • Standard Chinese',
    badge: 'Coming Soon',
    badgeColor: null,
    available: false,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAd56tbd0M-EnfnmsSppVErJxK72bVKr6jTpuLr_tYdtVSRC0kZjzc1NScxEoOYmyp6AiG73cV5EpiDwWNqGFiZXznmuRkYiMqK0mQNocanivpMAAk9b6oi0axFa1YED17Nd03OC1WGrTQjQb0PGl3MtyOmMsHhpUNVEzUHSuNZk0m1hqzq_jFolomifq6YyF1BwnOOa8CGI0Hs0R6NDs35LJERwN5TZdngij2hiz9kWLhxjtfgMRRTAacOUonox1kXQN69re03s-l_',
  },
];

const DIFFICULTIES = [
  {
    value: 'Beginner',
    label: 'Beginner',
    description: 'Simple greetings & single characters',
    available: true,
  },
  {
    value: 'Intermediate',
    label: 'Intermediate',
    description: 'Common phrases & 2-3 character compounds',
    available: true,
  },
  {
    value: 'Advanced',
    label: 'Advanced',
    description: 'Complex sentences & idiomatic expressions',
    available: true,
  },
];

export default function GameSetup() {
  const navigate = useNavigate();
  const [dialect, setDialect] = useState('Cantonese');
  const [difficulty, setDifficulty] = useState('Intermediate');

  const selectedDialect = DIALECTS.find((d) => d.value === dialect);
  const selectedDifficulty = DIFFICULTIES.find((d) => d.value === difficulty);
  const canStart = selectedDialect?.available && selectedDifficulty?.available;

  function handleStartGame() {
    if (!canStart) return;
    // Store selections for future use
    sessionStorage.setItem('langhub-game-dialect', dialect);
    sessionStorage.setItem('langhub-game-difficulty', difficulty);
    navigate('/games/play');
  }

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary-container/30 relative">
      <Sidebar />

      {/* TopAppBar */}
      <header className="flex items-center justify-between px-10 h-16 ml-64 w-[calc(100%-16rem)] sticky top-0 z-40 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/10">
        <DashboardNavbarLinks />
        <span className="text-[12px] font-bold tracking-[0.05em] text-on-surface-variant">
          GAME SETUP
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
                    Character Builder
                  </h1>
                  <p className="text-[18px] leading-[28px] text-on-surface-variant max-w-2xl">
                    Select your dialect to begin the word game. Build Cantonese phrases by tapping characters in the correct order.
                  </p>
                </header>

                {/* Bento Grid for Dialects */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {DIALECTS.map((d) => (
                    <button
                      key={d.value}
                      onClick={() => d.available && setDialect(d.value)}
                      className={`text-left rounded-xl overflow-hidden group transition-all duration-300 relative border backdrop-blur-[12px] ${
                        !d.available
                          ? 'border-white/5 bg-[rgba(30,32,35,0.4)] cursor-not-allowed'
                          : dialect === d.value
                            ? 'border-primary-container/60 bg-[rgba(30,32,35,0.8)] shadow-[0_0_20px_rgba(226,114,91,0.15)] cursor-pointer'
                            : 'border-white/10 bg-[rgba(30,32,35,0.6)] hover:border-primary-container/40 cursor-pointer'
                      }`}
                    >
                      {/* Image */}
                      <div className="h-40 w-full relative overflow-hidden">
                        <img
                          src={d.image}
                          alt={d.label}
                          className={`w-full h-full object-cover transition-transform duration-500 ${
                            d.available ? 'group-hover:scale-105 opacity-90' : 'opacity-40 grayscale'
                          }`}
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#1e2023] to-transparent" />

                        {/* Lock overlay for unavailable dialects */}
                        {!d.available && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="flex flex-col items-center gap-2">
                              <Lock size={28} className="text-on-surface-variant/40" />
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-6">
                        <h3 className={`text-[20px] leading-[28px] font-semibold mb-1 ${
                          d.available ? 'text-primary' : 'text-on-surface-variant/40'
                        }`}>
                          {d.label}
                        </h3>
                        <p className={`text-[12px] leading-[16px] tracking-[0.05em] font-bold mb-4 ${
                          d.available ? 'text-on-surface-variant' : 'text-on-surface-variant/30'
                        }`}>
                          {d.subtitle}
                        </p>
                        {d.badge && (
                          <div className="flex gap-2">
                            <span
                              className={`px-2 py-1 text-[10px] font-bold rounded uppercase tracking-wider ${
                                d.available
                                  ? d.badgeColor === 'tertiary'
                                    ? 'bg-tertiary/10 text-tertiary'
                                    : d.badgeColor === 'primary'
                                      ? 'bg-primary/10 text-primary'
                                      : 'bg-secondary/10 text-secondary'
                                  : 'bg-on-surface-variant/5 text-on-surface-variant/40'
                              }`}
                            >
                              {d.badge}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Selected indicator */}
                      {dialect === d.value && d.available && (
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

              {/* Configuration Panel — Game Settings */}
              <aside className="w-full lg:w-[420px]">
                <div className="backdrop-blur-[12px] bg-[rgba(30,32,35,0.6)] border border-white/10 p-8 rounded-2xl sticky top-28">
                  <h2 className="font-headline text-[32px] leading-[40px] font-medium text-on-surface mb-8">
                    Game Settings
                  </h2>

                  {/* Difficulty */}
                  <div className="mb-8">
                    <label className="block text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant uppercase mb-4">
                      Difficulty
                    </label>
                    <div className="space-y-3">
                      {DIFFICULTIES.map((d) => (
                        <button
                          key={d.value}
                          onClick={() => d.available && setDifficulty(d.value)}
                          className={`w-full text-left px-5 py-4 rounded-xl transition-all duration-300 border flex items-center justify-between ${
                            !d.available
                              ? 'border-white/5 bg-surface/30 cursor-not-allowed'
                              : difficulty === d.value
                                ? 'border-primary bg-primary/20 shadow-[0_0_12px_rgba(226,114,91,0.1)]'
                                : 'border-outline-variant bg-surface/80 hover:bg-primary/10 hover:border-primary/40 cursor-pointer'
                          }`}
                        >
                          <div>
                            <p className={`text-[14px] font-bold ${
                              !d.available
                                ? 'text-on-surface-variant/40'
                                : difficulty === d.value
                                  ? 'text-primary'
                                  : 'text-on-surface'
                            }`}>
                              {d.label}
                            </p>
                            <p className={`text-[11px] mt-0.5 ${
                              !d.available ? 'text-on-surface-variant/30' : 'text-on-surface-variant'
                            }`}>
                              {d.description}
                            </p>
                          </div>
                          {!d.available && (
                            <Lock size={14} className="text-on-surface-variant/30 flex-shrink-0" />
                          )}
                          {d.available && difficulty === d.value && (
                            <div className="w-5 h-5 bg-primary-container rounded-full flex items-center justify-center flex-shrink-0">
                              <svg className="w-3 h-3 text-on-primary-container" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                              </svg>
                            </div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Game Mode Info */}
                  <div className="mb-8 p-4 rounded-xl bg-tertiary/5 border border-tertiary/20">
                    <p className="text-[10px] font-bold text-tertiary uppercase tracking-widest mb-2">Game Mode</p>
                    <p className="text-[13px] text-on-surface font-bold">Character Builder</p>
                    <p className="text-[11px] text-on-surface-variant mt-1 leading-relaxed">
                      Build phrases by selecting characters in the correct order. Earn points for accuracy and speed.
                    </p>
                  </div>

                  {/* Rounds Info */}
                  <div className="mb-10 flex items-center gap-6">
                    <div>
                      <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Rounds</p>
                      <p className="text-[24px] font-headline font-bold text-on-surface">5</p>
                    </div>
                    <div className="w-px h-10 bg-outline-variant/20" />
                    <div>
                      <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Max Score</p>
                      <p className="text-[24px] font-headline font-bold text-primary">300</p>
                    </div>
                    <div className="w-px h-10 bg-outline-variant/20" />
                    <div>
                      <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">Hints</p>
                      <p className="text-[24px] font-headline font-bold text-secondary">3</p>
                    </div>
                  </div>

                  {/* CTA Button */}
                  <button
                    onClick={handleStartGame}
                    disabled={!canStart}
                    className="w-full py-4 bg-primary text-on-primary-container rounded-xl text-[20px] leading-[28px] font-semibold hover:shadow-[0_0_20px_rgba(255,180,165,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group disabled:opacity-40 disabled:cursor-not-allowed"
                  >
                    Start Game
                    <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
                  </button>

                  <p className="text-center mt-6 text-on-surface-variant text-[12px] leading-[16px] tracking-[0.05em] font-bold opacity-60">
                    Build characters, master your heritage dialect.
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
