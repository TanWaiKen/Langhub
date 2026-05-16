import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight, ArrowLeft, HelpCircle } from 'lucide-react';

import familyIcon from '../assets/onboarding/family.svg';
import preserveIcon from '../assets/onboarding/preserve.svg';
import travelIcon from '../assets/onboarding/travel.svg';
import interestIcon from '../assets/onboarding/interest.svg';

/** Shared navigation buttons rendered inside each step container */
function StepNavButtons({ onContinue, onBack, canContinue, isFirst = false, isLast = false }: {
  onContinue: () => void;
  onBack?: () => void;
  canContinue: boolean;
  isFirst?: boolean;
  isLast?: boolean;
}) {
  return (
    <div className="flex flex-col md:flex-row items-center justify-between gap-4 mt-10 pt-8 border-t border-white/5">
      {!isFirst && onBack ? (
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-6 py-3 rounded-full border border-outline-variant text-on-surface-variant hover:bg-surface-container-highest hover:border-primary-container transition-all active:scale-95 text-[12px] leading-[16px] tracking-[0.05em] font-bold uppercase"
        >
          <ArrowLeft size={16} />
          Back
        </button>
      ) : (
        <div />
      )}
      <button
        onClick={onContinue}
        disabled={!canContinue}
        className="flex items-center justify-center gap-3 px-12 py-4 rounded-full bg-tertiary-container text-on-tertiary-container font-bold tracking-widest uppercase text-[12px] leading-[16px] tracking-[0.05em] hover:brightness-110 hover:shadow-[0_0_20px_rgba(0,168,107,0.3)] active:scale-[0.98] transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:shadow-none group"
      >
        <span>{isLast ? 'GET STARTED' : 'CONTINUE'}</span>
        <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
}

/**
 * Step 1 options — "What's your primary goal with LangHub?"
 */
const STEP1_OPTIONS = [
  { id: 'family', title: 'Communicate with Family', desc: 'Speak with grandparents and relatives', img: familyIcon },
  { id: 'preserve', title: 'Cultural Preservation', desc: 'Protect and archive oral traditions', img: preserveIcon },
  { id: 'travel', title: 'Travel Preparation', desc: 'Navigate remote regions with ease', img: travelIcon },
  { id: 'interest', title: 'Personal Interest', desc: "Expand your linguistic horizons", img: interestIcon },
];

/**
 * Step 2 options — "Why are you learning a language?"
 */
const STEP2_OPTIONS = [
  { id: 'job', label: 'Job Opportunities', icon: 'work', color: 'text-secondary' },
  { id: 'culture', label: 'Culture', icon: 'museum', color: 'text-primary' },
  { id: 'brain', label: 'Brain Training', icon: 'psychology', color: 'text-secondary' },
  { id: 'family', label: 'Family & Friends', icon: 'family_history', color: 'text-primary-container' },
  { id: 'travel', label: 'Travel', icon: 'flight_takeoff', color: 'text-secondary' },
  { id: 'school', label: 'School', icon: 'school', color: 'text-primary' },
  { id: 'other', label: 'Other', icon: 'more_horiz', color: 'text-on-surface-variant' },
];

/**
 * Step 3 daily goal options — "Great. Now choose a daily goal."
 */
const STEP3_GOALS = [
  { id: 'casual', label: 'Casual', time: '5 min / day' },
  { id: 'regular', label: 'Regular', time: '10 min / day' },
  { id: 'serious', label: 'Serious', time: '15 min / day' },
  { id: 'intense', label: 'Intense', time: '20 min / day' },
];

const TOTAL_STEPS = 4;

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [step1Selection, setStep1Selection] = useState<string>('family');
  const [step2Selection, setStep2Selection] = useState<string | null>(null);
  const [step3Selection, setStep3Selection] = useState<string>('serious');
  const [step4Selection, setStep4Selection] = useState<string>('beginner');

  function handleContinue() {
    // Validation: ensure selection is made
    if (step === 2 && !step2Selection) return;
    
    if (step < TOTAL_STEPS) {
      setStep(step + 1);
    } else {
      navigate('/dashboard');
    }
  }

  function handleBack() {
    if (step > 1) {
      setStep(step - 1);
    }
  }

  function canContinue(): boolean {
    switch (step) {
      case 1: return !!step1Selection;
      case 2: return !!step2Selection;
      case 3: return !!step3Selection;
      case 4: return !!step4Selection;
      default: return false;
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-margin-mobile md:p-margin-desktop overflow-x-hidden bg-background text-on-surface relative">
      {/* Heritage pattern background */}
      <div
        className="absolute inset-0 pointer-events-none opacity-5"
        style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #ffb4a5 1px, transparent 0)', backgroundSize: '24px 24px' }}
      />

      {/* Background decorative image */}
      <div className="fixed top-0 left-0 w-full h-full -z-10 pointer-events-none overflow-hidden opacity-30">
        <img
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full object-cover blur-3xl saturate-50"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuCjUVRSdTkX1BHnDI0B2XjwzpfszFhrjssZ4qttHt965qHCniGlaEsdn9lf8YGxdzEWN4zk-Ojz8-LGBjzRuQmkOkIZ5lVUDOloFHlWy0mdCLJq3q0BQwj9JgL4rF6hWimRDG6rfvAwtqXiGrURPVoSU6KNni78Tw1dSIRQiTaPLHmnZ4TBXETtzws3iJIqVMOoEjcZEnq5ZND-iwLNTbkAW1HqryZ9fIXpi0Tsa1byOGCqkpc9pziDarlCVWeJQfa3dE0_IiAZ-ZoM"
          alt=""
        />
      </div>

      {/* Top header bar */}
      <header className="fixed top-0 left-0 w-full flex justify-between items-center px-8 py-6 z-10">
        <div className="text-[20px] leading-[28px] font-bold text-primary font-headline">LangHub</div>
        <HelpCircle size={20} className="text-on-surface-variant" />
      </header>

      {/* Main content */}
      <main className="w-full max-w-2xl mt-12 mb-12 relative z-10">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Step1 selected={step1Selection} onSelect={setStep1Selection} onContinue={handleContinue} canContinue={canContinue()} />
            </motion.div>
          )}
          {step === 2 && (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Step2 selected={step2Selection} onSelect={setStep2Selection} onContinue={handleContinue} onBack={handleBack} canContinue={canContinue()} />
            </motion.div>
          )}
          {step === 3 && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Step3 selected={step3Selection} onSelect={setStep3Selection} onContinue={handleContinue} onBack={handleBack} canContinue={canContinue()} />
            </motion.div>
          )}
          {step === 4 && (
            <motion.div
              key="step4"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3 }}
            >
              <Step4 selected={step4Selection} onSelect={setStep4Selection} onContinue={handleContinue} onBack={handleBack} canContinue={canContinue()} />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

    </div>
  );
}

/**
 * Step 1: "Welcome to LangHub!" — primary goal selection (grid cards)
 */
function Step1({ selected, onSelect, onContinue, canContinue }: { selected: string; onSelect: (id: string) => void; onContinue: () => void; canContinue: boolean }) {
  return (
    <div className="glass-panel rounded-xl shadow-2xl p-8 md:p-12 relative overflow-hidden">
      {/* Heritage accent corner */}
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <svg className="w-12 h-12 text-primary" fill="currentColor" viewBox="0 0 24 24">
          <path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z" />
        </svg>
      </div>

      {/* Progress */}
      <div className="flex flex-col items-center mb-10">
        <div className="w-48 h-1 bg-surface-container-highest rounded-full mb-3 overflow-hidden">
          <div className="h-full bg-primary-container w-1/4 transition-all duration-500" />
        </div>
        <span className="text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant">
          STEP 1 OF {TOTAL_STEPS}
        </span>
        <h1 className="font-headline text-[32px] leading-[40px] font-medium mt-6 text-on-surface text-center">
          Welcome to LangHub!
        </h1>
        <p className="text-on-surface-variant text-sm mt-2">What's your primary goal with LangHub?</p>
      </div>

      {/* Options grid */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {STEP1_OPTIONS.map((opt) => {
          const active = selected === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => onSelect(opt.id)}
              className={`relative group text-left p-5 rounded-xl transition-all duration-200 border ${
                active
                  ? 'border-primary-container bg-primary-container/10 shadow-lg scale-[1.02]'
                  : 'border-outline-variant/30 bg-surface-container hover:bg-surface-container-highest hover:border-primary-container/50'
              }`}
            >
              <div className="mb-3 flex items-center gap-3">
                <img src={opt.img} alt={`${opt.title} icon`} className="w-10 h-10" />
              </div>
              <h3 className="text-[18px] leading-[28px] font-bold text-on-surface mb-1">{opt.title}</h3>
              <p className="text-[16px] leading-[24px] text-on-surface-variant">{opt.desc}</p>
            </button>
          );
        })}
      </section>

      <StepNavButtons onContinue={onContinue} canContinue={canContinue} isFirst />
    </div>
  );
}

/**
 * Step 2: "Why are you learning a language?" — list-style selection
 */
function Step2({ selected, onSelect, onContinue, onBack, canContinue }: { selected: string | null; onSelect: (id: string) => void; onContinue: () => void; onBack: () => void; canContinue: boolean }) {
  return (
    <div className="glass-panel rounded-xl shadow-2xl p-8 md:p-10 relative overflow-hidden">
      {/* Heritage accent corner */}
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <svg className="w-12 h-12 text-primary" fill="currentColor" viewBox="0 0 24 24">
          <path d="M3 3h8v8H3V3zm10 0h8v8h-8V3zM3 13h8v8H3v-8zm10 0h8v8h-8v-8z" />
        </svg>
      </div>

      {/* Progress */}
      <div className="flex flex-col items-center mb-10">
        <div className="w-48 h-1 bg-surface-container-highest rounded-full mb-3 overflow-hidden">
          <div className="h-full bg-primary-container w-2/4 transition-all duration-500" />
        </div>
        <span className="text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant">
          STEP 2 OF {TOTAL_STEPS}
        </span>
        <h1 className="font-headline text-[32px] leading-[40px] font-medium mt-6 text-on-surface text-center">
          Why are you learning a language?
        </h1>
      </div>

      {/* Options list */}
      <div className="flex flex-col gap-4">
        {STEP2_OPTIONS.map((opt) => {
          const active = selected === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => onSelect(opt.id)}
              className={`flex items-center justify-between p-5 rounded-lg transition-all ${
                active
                  ? 'bg-primary-container/10 border-2 border-primary-container'
                  : 'bg-surface-container-low border border-outline-variant hover:border-primary-container'
              }`}
            >
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 flex items-center justify-center rounded-lg ${
                    active ? 'bg-primary-container/20' : 'bg-surface-container-highest'
                  }`}
                >
                  <span className={`material-symbols-outlined ${active ? 'text-primary-container' : opt.color}`}>
                    {opt.icon}
                  </span>
                </div>
                <span className={`text-[18px] leading-[28px] text-on-surface ${active ? 'font-semibold' : ''}`}>
                  {opt.label}
                </span>
              </div>
              {active && (
                <span className="material-symbols-outlined text-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>
                  check_circle
                </span>
              )}
            </button>
          );
        })}
      </div>

      <StepNavButtons onContinue={onContinue} onBack={onBack} canContinue={canContinue} />
    </div>
  );
}

/**
 * Step 3: "Great. Now choose a daily goal." — radio-style list
 */
function Step3({ selected, onSelect, onContinue, onBack, canContinue }: { selected: string; onSelect: (id: string) => void; onContinue: () => void; onBack: () => void; canContinue: boolean }) {
  return (
    <div className="glass-panel rounded-xl shadow-2xl p-8 md:p-12 relative overflow-hidden">
      {/* Heritage detail overlay */}
      <div className="absolute top-0 right-0 w-32 h-32 opacity-5 pointer-events-none">
        <svg className="w-full h-full text-primary" viewBox="0 0 100 100">
          <path d="M0 0 L100 100 M100 0 L0 100" stroke="currentColor" strokeWidth="0.5" />
          <rect fill="none" height="60" stroke="currentColor" strokeWidth="0.5" width="60" x="20" y="20" />
          <circle cx="50" cy="50" fill="none" r="10" stroke="currentColor" strokeWidth="0.5" />
        </svg>
      </div>

      {/* Progress */}
      <div className="flex flex-col items-center mb-10">
        <div className="w-48 h-1.5 bg-surface-container-highest rounded-full mb-3 overflow-hidden">
          <div className="h-full bg-primary-container w-3/4 transition-all duration-500 rounded-full" />
        </div>
        <span className="text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant">
          STEP 3 OF {TOTAL_STEPS}
        </span>
      </div>

      {/* Header */}
      <div className="text-center mb-10">
        <h1 className="font-headline text-[32px] leading-[40px] font-medium text-on-surface mb-4">
          Great. Now choose a daily goal.
        </h1>
        <p className="text-[16px] leading-[24px] text-on-surface-variant opacity-80">
          Consistency is key to preserving language heritage through AI-assisted learning.
        </p>
      </div>

      {/* Goal Selection Box */}
      <div className="border border-white/10 rounded-xl overflow-hidden bg-surface-container-low shadow-inner">
        {STEP3_GOALS.map((goal, idx) => {
          const active = selected === goal.id;
          const isLast = idx === STEP3_GOALS.length - 1;
          return (
            <button
              key={goal.id}
              onClick={() => onSelect(goal.id)}
              className={`w-full flex items-center justify-between p-6 transition-colors cursor-pointer group ${
                !isLast ? 'border-b border-white/5' : ''
              } ${
                active
                  ? 'bg-primary-container/10 border-l-[3px] border-l-primary-container'
                  : 'hover:bg-white/5'
              }`}
            >
              <div className="flex flex-col text-left">
                <span className={`text-[20px] leading-[28px] text-on-surface ${active ? 'font-bold' : 'font-semibold'}`}>
                  {goal.label}
                </span>
                <span className={`text-[12px] leading-[16px] tracking-[0.05em] font-bold uppercase ${
                  active ? 'text-primary' : 'text-on-surface-variant'
                }`}>
                  {goal.time}
                </span>
              </div>
              <div
                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-colors ${
                  active
                    ? 'border-primary-container bg-primary-container'
                    : 'border-outline-variant group-hover:border-primary-container'
                }`}
              >
                {active && (
                  <span className="material-symbols-outlined text-on-primary-container text-sm" style={{ fontVariationSettings: "'wght' 700" }}>
                    check
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* AI Insight Card */}
      <div className="mt-8 p-4 rounded-lg bg-tertiary/5 border border-tertiary/10 flex items-start gap-4">
        <span className="material-symbols-outlined text-tertiary mt-1">lightbulb</span>
        <p className="text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant">
          <span className="text-tertiary font-bold">AI Insight:</span> Users with a "Serious" goal are 3.4x more likely to achieve conversational fluency in endangered dialects within 6 months.
        </p>
      </div>

      <StepNavButtons onContinue={onContinue} onBack={onBack} canContinue={canContinue} />
    </div>
  );
}

/**
 * Step 4: "Choose your path" — placement path selection (two cards)
 */
function Step4({ selected, onSelect, onContinue, onBack, canContinue }: { selected: string; onSelect: (id: string) => void; onContinue: () => void; onBack: () => void; canContinue: boolean }) {
  return (
    <div className="glass-panel rounded-2xl p-8 md:p-12 shadow-2xl relative overflow-hidden">
      {/* Subtle pattern overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: 'repeating-linear-gradient(45deg, #e2725b 0, #e2725b 1px, transparent 0, transparent 50%)',
          backgroundSize: '10px 10px',
        }}
      />

      {/* Progress */}
      <div className="w-full mb-12 relative z-10">
        <div className="flex justify-between items-center mb-2">
          <span className="text-[12px] leading-[16px] tracking-[0.05em] font-bold text-primary-container uppercase">
            Step 4 of {TOTAL_STEPS}
          </span>
          <span className="text-[12px] leading-[16px] tracking-[0.05em] font-bold text-on-surface-variant">
            Completion: 100%
          </span>
        </div>
        <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
          <div className="h-full bg-primary-container w-full shadow-[0_0_10px_rgba(226,114,91,0.4)]" />
        </div>
      </div>

      {/* Header */}
      <div className="text-center mb-12 relative z-10">
        <h1 className="font-headline text-[32px] leading-[40px] font-medium text-on-surface mb-2">
          Choose your path
        </h1>
        <p className="text-[16px] leading-[24px] text-on-surface-variant">
          Tailor your journey to match your current heritage language proficiency.
        </p>
      </div>

      {/* Path Selection Cards */}
      <div className="grid md:grid-cols-2 gap-6 relative z-10">
        {/* Card 1: Beginner */}
        <button
          onClick={() => onSelect('beginner')}
          className={`flex flex-col items-center p-8 rounded-xl backdrop-blur-[12px] bg-[rgba(30,32,35,0.6)] border-2 transition-all duration-300 group relative ${
            selected === 'beginner'
              ? 'border-primary-container -translate-y-2 shadow-[0_20px_40px_rgba(0,0,0,0.4),0_0_20px_rgba(226,114,91,0.2)]'
              : 'border-white/10 hover:border-white/20 hover:-translate-y-1'
          }`}
        >
          <div className="mb-6 w-48 h-48 flex items-center justify-center overflow-hidden rounded-full bg-surface-container-high border border-white/5">
            <img
              alt="Beginner mascot"
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCpgNfnX-yPyLspUFrLLbVyXza8i59aqYMP5NHdm9_LEx3n5JSTTfPD7LJf2B1H0_WWPkala2Lw2YcyQr2WIY1r6f8g2uQUYWyM9uVwqZ15qiHCFuEE_kU4myQtcd6Y3S-Xh_xxRpwlCu_wMPjquSz2mAwzjD7_IYGDtAeEDbcqA2ZghtXdDmTwwjkhpIBhashUcjR6RexUbkTW4Ri0UvtDIGjS2WlAVi4W35G2a9QYKRj9W8tD2EGJYY1Y5sxjJgonbVFhjM-rAMNf"
            />
          </div>
          <div className="text-center">
            <h3 className="text-[20px] leading-[28px] font-bold text-on-surface mb-2">
              Learning for the first time?
            </h3>
            <p className="text-[16px] leading-[24px] text-on-surface-variant/70">Start from scratch!</p>
          </div>
          {/* Selection indicator */}
          <div
            className={`absolute top-4 right-4 h-6 w-6 rounded-full flex items-center justify-center transition-colors ${
              selected === 'beginner'
                ? 'bg-primary-container'
                : 'border-2 border-white/10 group-hover:border-primary-container'
            }`}
          >
            {selected === 'beginner' ? (
              <span className="material-symbols-outlined text-[16px] text-on-primary-container font-bold">check</span>
            ) : (
              <div className="h-2 w-2 rounded-full bg-transparent group-hover:bg-primary-container transition-all" />
            )}
          </div>
        </button>

        {/* Card 2: Advanced */}
        <button
          onClick={() => onSelect('advanced')}
          className={`flex flex-col items-center p-8 rounded-xl backdrop-blur-[12px] bg-[rgba(30,32,35,0.6)] border-2 transition-all duration-300 group relative ${
            selected === 'advanced'
              ? 'border-primary-container -translate-y-2 shadow-[0_20px_40px_rgba(0,0,0,0.4),0_0_20px_rgba(226,114,91,0.2)]'
              : 'border-white/10 hover:border-white/20 hover:-translate-y-1'
          }`}
        >
          <div className="mb-6 w-48 h-48 flex items-center justify-center overflow-hidden rounded-full bg-surface-container-low border border-white/5 group-hover:bg-surface-container-high transition-colors">
            <img
              alt="Advanced mascot"
              className="w-full h-full object-cover"
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAQ72L_6UtcFRIAOC3mZjU7VWTWNpqOgI_-Wwp5igozQUn05NS_yzp6oZuHE6_VV4D4Nr1wjFbHhwcZModXAlzwkyWS_XECol5NsPbItqyPwL-sC-ilmuXzFvVpsMmVuhrF7KHt835hPdCEnyQ83bxX1eQ19zWudSZfNt4tAm-47yYcKsB6FDA9vS26HXHxCP7ibZj33DHzkU2sjLF6NKBCEWERAfX9fWY9Twb3GwjtewXJj9aCbSEb7aiKtP3S_xAIBNu8aAFPkYCw"
            />
          </div>
          <div className="text-center">
            <h3 className="text-[20px] leading-[28px] font-bold text-on-surface mb-2">
              Already know some dialect?
            </h3>
            <p className="text-[16px] leading-[24px] text-on-surface-variant/70">Check your level here!</p>
          </div>
          {/* Selection indicator */}
          <div
            className={`absolute top-4 right-4 h-6 w-6 rounded-full flex items-center justify-center transition-colors ${
              selected === 'advanced'
                ? 'bg-primary-container'
                : 'border-2 border-white/10 group-hover:border-primary-container'
            }`}
          >
            {selected === 'advanced' ? (
              <span className="material-symbols-outlined text-[16px] text-on-primary-container font-bold">check</span>
            ) : (
              <div className="h-2 w-2 rounded-full bg-transparent group-hover:bg-primary-container transition-all" />
            )}
          </div>
        </button>
      </div>

      {/* Contextual Note */}
      <div className="mt-12 flex items-start gap-3 p-4 rounded-lg bg-surface-container-low/50 border border-white/5 relative z-10">
        <span className="material-symbols-outlined text-secondary text-[20px]">info</span>
        <p className="text-[16px] leading-[24px] text-on-surface-variant text-sm">
          Our AI placement algorithm uses these paths to curate your first few modules. Don't worry, you can always switch tracks later in your settings.
        </p>
      </div>

      <StepNavButtons onContinue={onContinue} onBack={onBack} canContinue={canContinue} isLast />
    </div>
  );
}

