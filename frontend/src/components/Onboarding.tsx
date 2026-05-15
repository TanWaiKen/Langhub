/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, ChevronDown, Upload, Check, Sparkles, UserCircle, Star, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';
import Sidebar from './Sidebar';
import DashboardNavbarLinks from './DashboardNavbarLinks';

const DIALECTS = [
  {
    id: 'cantonese',
    name: 'Cantonese',
    nativeName: '廣東話 • Yue Chinese',
    tag: 'High Fidelity',
    tagColor: 'text-tertiary bg-tertiary/10 border-tertiary/20',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCNc9skK5iJ08pgXEppWFTflwUWP2RWla7sHwaUSRvzs-2iVtsOdXY-siIQsuv3sEmzrJ1oyapIFO59odJtHKy8KuPSwO_D_ORxuwc8xbuA2ARQdXs8nSiM73ASW7ifL-kscfZwc1kHTTlL7XTNACUSpYJDBdzXQIHHmnxuFEQcdE6sT4tjuqRs_RYHbf7PmkpO0McBrPpxqLSrEwii8afJt9rRK7JW7Cgx5-agbxaWq7qz3Vd6uvAPSk15FkmSmLgGDfYlHO_e6hGr'
  },
  {
    id: 'hokkien',
    name: 'Hokkien',
    nativeName: '福建話 • Min Nan',
    tag: 'Heritage Standard',
    tagColor: 'text-primary bg-primary/10 border-primary/20',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAKGzoE7u7aIzUmSd1dYs5l0h9dUH5IN1_yDJhUl55_ctp3iCVUv6G-MmKdmNWd-qnKVuuZ9TME44KT_4zzL52cio2FafeLaJZutxOGZL4NlrYFjkTZ8ssIBo_UWlelLyCsG8qMV76jQySSjm9FJ0XOthmxJil8KxQ7fQTUYrwPJ_pPUKM8rwD6blb2xPTqVgLwkluSZ6hxBLfB52_XfQepgo3gtDUNU42Nnyofj6cF7eSrk5WPqNrOyAYU2hQHSsBnxF1-bkBXcyh2'
  },
  {
    id: 'hakka',
    name: 'Hakka',
    nativeName: '客家話 • Kejia',
    tag: 'Community Beta',
    tagColor: 'text-secondary bg-secondary/10 border-secondary/20',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBQ14OdZ9-vBEZKpwMCWDzkUUshk93o1XjWahH7B7CcuFpRqNF-7ZKKbeaWl7fgW10JXtRS1e8WC2YwHNrSHWHVQ7yzIXNAaNi13H0l_8SJ2kIqHWqfOgRETCbXZrfE8z2IrRGB0p6z-324oWshogX821b8db8C80333xeaKbguoM5Fhh-XHFSBe246fJxOCbRu0VnYiFnuxBfPp1Tv2yNiOZkXvMp4VXb9KXlPIHsrQpYEaBGOAo79lzj1xpNfvlyEGSWWlg_QG5nZ'
  },
  {
    id: 'hainan',
    name: 'Hainan',
    nativeName: '海南話 • Qiongwen',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAE-vdhytOjp7PEH4WvvqPGT7T5Uu_eGgs7QjCPbnUP-TO4y1-CpxPFZM3Jnoh-52RkL0nfV8ZFdFfh0sPPYfXtk5-4Bp_xRhTpkPi2RXvYnPxEjH-ZzVkLnXwfE5aQEhMS8o_Sl4RVVaGO8yFX9T9m9oRwyAVIaYpUXefI3AHY4Gt5ETkeCr4gFCJqhRE2gxjsp8sBS2AuixPMq4Ix1pradkOXw02WeUKGClX_rGLFt7pcx_OArfte1KKAiBh3y2-4CU5gHJ6MieIY'
  },
  {
    id: 'fuzhou',
    name: 'Fu Zhou',
    nativeName: '福州話 • Eastern Min',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAd56tbd0M-EnfnmsSppVErJxK72bVKr6jTpuLr_tYdtVSRC0kZjzc1NScxEoOYmyp6AiG73cV5EpiDwWNqGFiZXznmuRkYiMqK0mQNocanivpMAAk9b6oi0axFa1YED17Nd03OC1WGrTQjQb0PGl3MtyOmMsHhpUNVEzUHSuNZk0m1hqzq_jFolomifq6YyF1BwnOOa8CGI0Hs0R6NDs35LJERwN5TZdngij2hiz9kWLhxjtfgMRRTAacOUonox1kXQN69re03s-l_'
  },
  {
    id: 'teochew',
    name: 'Teochew',
    nativeName: '潮州話 • Chaozhou',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCSoMY1PO67tf9tIkEAL5Xs-xlui4ST7UwZJNqYOpzyn6fBWM2YalOSXzJy7NWkOTzQwhFzTfXfv9aRYABlaT5UoB_Kp0qKeDO9GKThMbmABMeNdA9Kr5DJY6SGE99qsd3nr9hHEb9xymNEuekX-K85i5V9KNIoo7n2lJP86X9p2t4BzGhismqgpe4EVhNboRHAbno-aRIkLeDIxh-uyKr2Py5SvPstnIXcgtqjUQcfi36Nk9j9fPw6yuQLeQnjUf85OcOS6BSRsSLx'
  }
];

export default function Onboarding() {
  const [selectedDialect, setSelectedDialect] = useState<string | null>(null);
  const [skillLevel, setSkillLevel] = useState('Intermediate');
  const [focusMode, setFocusMode] = useState(true);

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary-container selection:text-on-primary-container relative">
      <Sidebar />

      {/* TopAppBar */}
      <header className="flex justify-between items-center px-10 h-20 ml-64 w-[calc(100%-16rem)] sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10">
        <div className="flex items-center gap-2 text-on-surface-variant">
          <span className="text-xs font-medium opacity-60">Heritage</span>
          <ArrowRight size={12} className="rotate-[-10deg]" />
          <span className="text-xs font-semibold text-on-surface">Choose Your Heritage</span>
        </div>
        <DashboardNavbarLinks />
        <div className="flex items-center gap-4">
          <div className="flex items-center bg-surface-container rounded-full px-3 py-1 border border-outline-variant/20">
            <Star size={16} className="text-secondary fill-secondary mr-1.5" />
            <span className="text-xs font-bold text-on-surface">2,450 XP</span>
          </div>
          <button className="bg-primary-container text-on-primary-container px-4 py-1.5 rounded-full font-bold text-xs hover:brightness-110 transition-all shadow-md shadow-primary-container/10 flex items-center gap-2">
            <Eye size={14} />
            Focus Mode
          </button>
          <div className="h-8 w-8 rounded-full bg-surface-container-high border border-outline-variant/20 flex items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
            <UserCircle size={20} className="text-on-surface-variant" />
          </div>
        </div>
      </header>

      <main className="ml-64 pt-10 pb-20 px-10 max-w-7xl relative z-10">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Main Content Area: Dialect Selection */}
          <section className="flex-1">
            <motion.header 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-12"
            >
              <h1 className="font-headline text-4xl md:text-5xl text-on-surface mb-4">Choose Your Heritage</h1>
              <p className="text-lg text-on-surface-variant max-w-2xl font-body">
                Select the dialect you wish to preserve and master. Our AI models are trained on ancestral recordings to capture the authentic soul of your lineage.
              </p>
            </motion.header>

            {/* Bento Grid for Dialects */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {DIALECTS.map((dialect, idx) => (
                <motion.div 
                  key={dialect.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  onClick={() => setSelectedDialect(dialect.id)}
                  className={`glass-panel rounded-2xl overflow-hidden group cursor-pointer border transition-all duration-300 relative ${selectedDialect === dialect.id ? 'border-primary shadow-lg shadow-primary/20' : 'border-white/10 hover:border-primary/40'}`}
                >
                  {selectedDialect === dialect.id && (
                    <div className="absolute top-4 right-4 z-20 bg-primary text-surface rounded-full p-1 animate-in zoom-in duration-300">
                      <Check size={16} strokeWidth={3} />
                    </div>
                  )}
                  <div className="h-40 w-full relative overflow-hidden">
                    <img 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
                      src={dialect.image} 
                      alt={dialect.name} 
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent" />
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-bold text-primary mb-1">{dialect.name}</h3>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-4">{dialect.nativeName}</p>
                    {dialect.tag && (
                      <div className="flex gap-2">
                        <span className={`px-2 py-1 text-[10px] font-bold rounded uppercase tracking-wider border ${dialect.tagColor}`}>
                          {dialect.tag}
                        </span>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Configuration Panel Side Bar */}
          <aside className="w-full lg:w-96">
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-panel p-8 rounded-2xl sticky top-32"
            >
              <h2 className="font-headline text-3xl text-on-surface mb-8">Setup Identity</h2>
              
              {/* Skill Level */}
              <div className="mb-8">
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-4 tracking-widest">Skill Level</label>
                <div className="flex flex-wrap gap-2">
                  {['Beginner', 'Intermediate', 'Fluent', 'Heritage Speaker'].map(level => (
                    <button 
                      key={level}
                      onClick={() => setSkillLevel(level)}
                      className={`px-4 py-2 rounded-full border text-[10px] font-bold uppercase tracking-widest transition-colors ${skillLevel === level ? 'border-primary bg-primary/20 text-primary' : 'border-outline-variant bg-surface-container hover:bg-primary/20 hover:border-primary text-on-surface-variant'}`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              {/* Language Preference */}
              <div className="mb-8">
                <label className="block text-[10px] font-bold uppercase text-on-surface-variant mb-4 tracking-widest">Interface Language</label>
                <div className="relative">
                  <select className="w-full bg-surface-container-low border-b-2 border-outline-variant focus:border-secondary transition-colors py-3 px-4 appearance-none outline-none text-on-surface font-body text-sm">
                    <option>English (US)</option>
                    <option>Chinese (Simplified)</option>
                    <option>Malay (Bahasa Melayu)</option>
                  </select>
                  <ChevronDown className="absolute right-4 top-3 text-on-surface-variant pointer-events-none" size={20} />
                </div>
              </div>

              {/* Learning Support Needs */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <label className="text-[10px] font-bold uppercase text-on-surface-variant tracking-widest">Learning Support Needs</label>
                  <span className="text-[10px] px-2 py-0.5 bg-outline-variant/20 text-on-surface-variant rounded uppercase font-bold">Multi-select</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {['Standard Learning', 'ADHD Support', 'Dyslexia Support', 'Visual Preference', 'Auditory Preference'].map(need => (
                    <button 
                      key={need}
                      className={`px-3 py-1.5 rounded-full border text-[10px] font-bold uppercase tracking-widest transition-colors ${need === 'Standard Learning' ? 'border-primary bg-primary/20 text-primary' : 'border-outline-variant bg-surface-container hover:bg-primary/20 hover:border-primary text-on-surface-variant'}`}
                    >
                      {need}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reference Documents */}
              <div className="mb-8">
                <div className="flex items-center justify-between mb-4">
                  <label className="text-[10px] font-bold uppercase text-on-surface-variant tracking-widest">Reference Documents</label>
                  <span className="text-[10px] px-2 py-0.5 bg-outline-variant/20 text-on-surface-variant rounded uppercase font-bold">Optional</span>
                </div>
                <div className="border-2 border-dashed border-outline-variant/30 rounded-xl p-6 text-center hover:border-primary/50 transition-colors cursor-pointer bg-surface-container-low group">
                  <Upload className="text-outline-variant group-hover:text-primary transition-colors mx-auto mb-2" size={32} />
                  <p className="text-sm font-body text-on-surface-variant group-hover:text-on-surface transition-colors">Upload ancestral records or texts</p>
                  <p className="text-[10px] text-on-surface-variant/50 mt-1 uppercase font-bold">PDF, PNG, JPG (Max 10MB)</p>
                </div>
              </div>

              {/* Focus Mode Toggle */}
              <div className={`mb-12 p-4 rounded-xl border transition-all duration-300 ${focusMode ? 'bg-tertiary/5 border-tertiary/20' : 'bg-surface-container-low border-white/5'}`}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex gap-3">
                    <div className={`mt-1 h-8 w-8 shrink-0 rounded-lg flex items-center justify-center transition-colors ${focusMode ? 'bg-tertiary/20 text-tertiary' : 'bg-white/5 text-on-surface-variant'}`}>
                      <Sparkles size={18} fill={focusMode ? "currentColor" : "none"} />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-1">Immersion Setting</label>
                      <h4 className="text-sm font-bold text-on-surface">Focus Mode</h4>
                      <p className="text-[10px] text-on-surface-variant leading-relaxed mt-1">AI prioritizes ancestral nuances over modern standardization.</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => setFocusMode(!focusMode)}
                    className={`w-10 h-5 mt-1 rounded-full relative transition-all duration-300 shrink-0 ${focusMode ? 'bg-tertiary shadow-[0_0_8px_rgba(89,222,155,0.4)]' : 'bg-outline-variant'}`}
                  >
                    <motion.span 
                      animate={{ x: focusMode ? 22 : 2 }}
                      className={`absolute top-0.5 w-4 h-4 rounded-full ${focusMode ? 'bg-on-surface' : 'bg-surface'}`} 
                    />
                  </button>
                </div>
              </div>

              {/* CTA Button */}
              <Link 
                to="/scenario"
                className="w-full py-4 bg-primary text-surface rounded-xl font-bold hover:shadow-[0_0_20px_rgba(255,180,165,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 group"
              >
                Continue Journey
                <ArrowRight className="group-hover:translate-x-1 transition-transform" />
              </Link>
              <p className="text-center mt-6 text-on-surface-variant text-[10px] font-bold uppercase tracking-widest opacity-60">
                By continuing, you agree to preserve the voice of your ancestors.
              </p>
            </motion.div>
          </aside>
        </div>
      </main>

      {/* Decorative Pattern Background Element */}
      <div className="fixed bottom-0 right-0 w-96 h-96 opacity-5 pointer-events-none overflow-hidden select-none">
        <svg className="w-full h-full text-primary fill-current" viewBox="0 0 100 100">
          <path d="M0,0 L100,0 L100,100 L0,100 Z M50,10 L90,50 L50,90 L10,50 Z" />
          <circle cx="50" cy="50" r="15" />
        </svg>
      </div>
    </div>
  );
}
