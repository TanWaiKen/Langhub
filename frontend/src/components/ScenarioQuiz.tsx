/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { 
  ChevronRight, 
  Star, 
  Eye, 
  UserCircle,
  MapPin,
  Mic,
  CheckCircle2,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardNavbarLinks from './DashboardNavbarLinks';
import Sidebar from './Sidebar';

export default function ScenarioQuiz() {
  const [selectedOption, setSelectedOption] = useState<string | null>('B');

  const options = [
    {
      id: 'A',
      text: 'Lim kopi lah, uncle!',
      description: 'Translation: "Let\'s drink coffee, uncle!" • Tone: Informal'
    },
    {
      id: 'B',
      text: 'Uncle, kopi-o-peng satu, bao ka liao!',
      description: 'Translation: "Uncle, one iced black coffee, everything included!" • Tone: Local'
    },
    {
      id: 'C',
      text: 'Excuse me sir, may I have a coffee?',
      description: 'Translation: Standard English • Tone: Formal'
    }
  ];

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary-container selection:text-on-primary-container relative">
      <Sidebar />

      {/* TopNavBar */}
      <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-20 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/10 flex justify-between items-center px-10 z-40">
        <div className="flex items-center gap-2 text-on-surface-variant">
          <Link to="/scenario" className="text-xs font-medium opacity-60 hover:opacity-100 transition-opacity">Scenarios</Link>
          <ChevronRight size={12} />
          <span className="text-xs font-semibold text-on-surface">Interactive Quiz</span>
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
              <span className="font-bold text-[10px] text-primary tracking-widest uppercase">Learning Module 04</span>
            </motion.div>
            <div className="flex flex-col lg:flex-row lg:items-baseline lg:gap-4">
              <h2 className="font-headline text-4xl text-on-surface tracking-tight">Cultural Context & Nuance</h2>
              <p className="text-on-surface-variant text-sm max-w-xl font-body">Penang Kopitiam dialect mix & linguistic markers.</p>
            </div>
          </header>

          {/* Main Interaction Area */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Column: Media + Options */}
            <div className="lg:col-span-8 space-y-6">
              {/* Compact Visual & Scenario */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="relative group overflow-hidden rounded-2xl bg-surface-container border border-outline-variant/10 h-56 shadow-xl"
                >
                  <img 
                    className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700" 
                    src="https://lh3.googleusercontent.com/aida-public/AB6AXuBWNwp3T8Tobnx9JFDhQq1oWqc2yXr7MrbmAyKpGI4xAThMsrqJED_XCBxn4cNVBBSCHtRNKRE38HhWoqpZhBozSipz8uS8Z2AQwlctJR2I7aN-tJcn15ql4mv5CGtjbFGhjx_m5-a5f3EMI6NsG9dOvQc9s02QN-Kg_eF4FIWwZqgtjJV6HjUVN7-EPtBYC9eUJPlINbi08XoGpEraEP11aEJh86WTF_lX5O3RWFqPR6516FBVmctK92_8_JJuaD0ZLJfPs6rpWIE8" 
                    alt="Kopitiam Heritage Scene" 
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent opacity-60"></div>
                  <div className="absolute bottom-4 left-4">
                    <div className="inline-flex items-center gap-1.5 bg-surface-container-lowest/80 backdrop-blur-md px-2 py-1 rounded border border-outline-variant/20">
                      <MapPin size={12} className="text-primary" />
                      <span className="text-[10px] font-bold text-on-surface uppercase tracking-tight">Penang, Malaysia</span>
                    </div>
                  </div>
                </motion.div>
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.1 }}
                  className="bg-surface-container-high p-6 rounded-2xl border border-outline-variant/10 flex flex-col justify-center shadow-xl"
                >
                  <h3 className="font-headline text-2xl text-primary-container mb-3 italic">The Kopitiam Encounter</h3>
                  <p className="font-body text-base text-on-surface leading-relaxed italic border-l-2 border-primary/20 pl-4">
                    "The 'Uncle' is juggling orders. Order an iced black coffee like a local regular."
                  </p>
                </motion.div>
              </div>

              {/* Quiz Options */}
              <div className="space-y-4">
                {options.map((opt, idx) => (
                  <motion.div
                    key={opt.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + idx * 0.1 }}
                    onClick={() => setSelectedOption(opt.id)}
                    className={`group p-5 rounded-2xl border transition-all cursor-pointer flex items-center gap-4 ${
                      selectedOption === opt.id 
                        ? 'bg-surface-container-highest border-primary-container/60 shadow-lg shadow-primary-container/10 ring-1 ring-primary-container/30' 
                        : 'bg-surface-container border-outline-variant/10 hover:border-primary-container/40 hover:bg-surface-container-high'
                    }`}
                  >
                    <span className={`w-10 h-10 flex-shrink-0 rounded-xl flex items-center justify-center font-bold text-sm transition-colors ${
                      selectedOption === opt.id 
                        ? 'bg-primary-container text-on-primary-container' 
                        : 'bg-surface-container-high border border-outline-variant/20 text-on-surface-variant group-hover:bg-primary-container/20 group-hover:text-primary-container'
                    }`}>
                      {opt.id}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <p className={`font-bold transition-colors ${selectedOption === opt.id ? 'text-on-surface' : 'text-on-surface-variant'}`}>{opt.text}</p>
                        {selectedOption === opt.id && (
                          <CheckCircle2 size={20} className="text-primary-container animate-in zoom-in" />
                        )}
                      </div>
                      <p className="text-xs text-on-surface-variant/60 mt-1 font-body">{opt.description}</p>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Right Column: Status & Feedback */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {/* Answer Input */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-surface-container p-6 rounded-2xl border border-outline-variant/10 shadow-xl"
              >
                <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-4">Confirm Answer</label>
                <div className="relative">
                  <input 
                    className="w-full bg-surface-container-lowest border border-outline-variant/30 rounded-xl py-3 pl-4 pr-12 font-headline text-2xl text-primary focus:border-primary-container/50 focus:ring-2 focus:ring-primary-container/5 transition-all placeholder:text-on-surface-variant/30 uppercase" 
                    placeholder="B" 
                    type="text" 
                    value={selectedOption || ''}
                    readOnly
                  />
                  <button className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-on-surface-variant hover:text-primary-container transition-colors">
                    <Mic size={20} />
                  </button>
                </div>
              </motion.div>

              {/* Balanced Feedback Card */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex-1 bg-surface-container-high rounded-2xl border border-primary-container/20 flex flex-col overflow-hidden min-h-[400px] shadow-2xl"
              >
                <div className="bg-primary-container/10 px-6 py-4 border-b border-primary-container/10 flex items-center justify-between">
                  <div className="flex items-center gap-2 text-primary-container">
                    <CheckCircle2 size={18} fill="currentColor" className="text-primary-container/20" />
                    <span className="text-[10px] font-bold uppercase tracking-widest">AI Context Review</span>
                  </div>
                  <span className="text-[10px] font-bold text-primary-container bg-primary-container/20 px-2.5 py-1 rounded-full">+50 XP</span>
                </div>
                <div className="p-6 overflow-y-auto flex-1 flex flex-col">
                  <h4 className="font-headline text-2xl text-on-surface mb-4">Masterfully Chosen!</h4>
                  <div className="space-y-4 text-sm text-on-surface-variant leading-relaxed font-body">
                    <p>Choice <strong className="text-primary-container">B</strong> is the most authentic. In a Malaysian or Singaporean Kopitiam, ordering "Kopi-O-Peng" signals deep cultural familiarity.</p>
                    <p>The particle <span className="text-secondary font-bold">"Bao Ka Liao"</span> is a versatile Hokkien phrase meaning "cover everything," used by regulars to signify they're ready for the full traditional experience.</p>
                  </div>
                  <div className="mt-auto pt-8 space-y-3">
                    <Link to="/scenario" className="w-full py-3.5 bg-primary-container text-on-primary-container rounded-xl font-bold flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all group">
                      Next Challenge
                      <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <button className="w-full py-3.5 border border-outline-variant/30 text-on-surface hover:bg-surface-container-highest rounded-xl font-bold text-xs transition-all uppercase tracking-widest">
                      Save to Cultural Notes
                    </button>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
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
    </div>
  );
}
