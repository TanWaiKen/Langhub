import { useState } from 'react';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';

import familyIcon from '../assets/onboarding/family.svg';
import preserveIcon from '../assets/onboarding/preserve.svg';
import travelIcon from '../assets/onboarding/travel.svg';
import interestIcon from '../assets/onboarding/interest.svg';

const OPTIONS = [
  { id: 'family', title: 'Communicate with Family', desc: 'Speak with grandparents and relatives', img: familyIcon },
  { id: 'preserve', title: 'Cultural Preservation', desc: 'Protect and archive oral traditions', img: preserveIcon },
  { id: 'travel', title: 'Travel Preparation', desc: 'Navigate remote regions with ease', img: travelIcon },
  { id: 'interest', title: 'Personal Interest', desc: "Expand your linguistic horizons", img: interestIcon },
];

export default function Onboarding() {
  const navigate = useNavigate();
  const [selected, setSelected] = useState<string>('family');

  return (
    <div className="min-h-screen flex items-center justify-center p-margin-mobile md:p-margin-desktop overflow-x-hidden bg-background text-on-surface">
      <div className="absolute inset-0 pointer-events-none opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, #ffb4a5 1px, transparent 0)', backgroundSize: '24px 24px' }} />

      <div className="glass-panel rounded-[2rem] shadow-2xl relative z-10 overflow-hidden w-full max-w-2xl mt-12 mb-12">
        <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
          <div className="w-full h-1.5 bg-surface-container flex">
            <div className="h-full bg-primary-container w-1/4 shadow-[0_0_10px_rgba(226,114,91,0.5)]" />
            <div className="h-full bg-surface-container-highest w-3/4" />
          </div>

          <div className="p-8 md:p-12">
            <header className="mb-10 text-center">
              <p className="font-label-sm text-label-sm text-primary mb-2 uppercase tracking-widest">STEP 1 OF 4: Personalize Your Journey</p>
              <h1 className="font-headline text-3xl md:text-4xl text-on-surface mb-2">Welcome to LangHub!</h1>
              <p className="font-body text-sm md:text-base text-on-surface-variant font-medium">What's your primary goal with LangHub?</p>
            </header>

            <section className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
              {OPTIONS.map((opt) => {
                const active = selected === opt.id;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setSelected(opt.id)}
                    className={`relative group text-left p-5 rounded-xl transition-all duration-200 border ${
                      active ? 'border-primary-container bg-primary-container/10 shadow-lg scale-[1.02]' : 'border-outline-variant/30 bg-surface-container hover:bg-surface-container-highest hover:border-primary-container/50'
                    } heritage-corner`}
                  >
                    
                    <div className="mb-3 flex items-center gap-3">
                      <img src={opt.img} alt={`${opt.title} icon`} className="w-10 h-10" />
                    </div>
                    <h3 className="font-body-lg text-body-lg font-bold text-on-surface mb-1">{opt.title}</h3>
                    <p className="font-body-md text-body-md text-on-surface-variant">{opt.desc}</p>
                  </button>
                );
              })}
            </section>

            <footer className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex-1">
                <button
                  onClick={() => navigate('/dashboard')}
                  className="w-full md:w-auto bg-primary-container text-on-primary-container font-bold py-3 px-6 rounded-lg flex items-center justify-center gap-2 hover:brightness-110 active:scale-[0.98] transition-all duration-200 shadow-lg shadow-primary-container/20"
                >
                  Continue
                </button>
              </div>
              <div>
                <a className="font-label-sm text-label-sm text-on-surface-variant hover:text-on-surface transition-colors" href="#">
                  Skip for now
                </a>
              </div>
            </footer>
          </div>
        </motion.div>

        <div className="absolute bottom-0 right-0 w-28 h-28 opacity-[0.03] pointer-events-none">
          <img alt="" className="w-full h-full object-cover grayscale invert" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA__mrozqT8CqTCjIel8YsjKuaKBR0mCfteGw8A1426teHNHan7E3U-Hmf1h_n8IJQ512vlFUysTzz8a0yFNsDIzdWpaJ8hf0UPSp8zpo8hmLcGMdm2HhXV-nqL1kCSJJjtZWcI4xEgh5MHi7O04UOFnvl-9RE3QyzELLjohnwRD7382Rv6P6TOdZCv2z0BzVC26ygyBLltJb4pBXfBsRBxQVg-DfHgQkSPiEdevpr0KhFvXTAHYtHB1ae3rqZKUUH2vIWEfRhdFoba" />
        </div>
      </div>
    </div>
  );
}
