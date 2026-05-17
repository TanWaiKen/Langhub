import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Info, CheckCircle, Lightbulb } from 'lucide-react';

export interface MissionTrackerProps {
  objective: string;
  status: 'active' | 'completed';
  hint?: string;
}

/**
 * MissionTracker displays the current mission objective and its completion state.
 * Uses aria-live="polite" so screen readers announce status changes.
 */
export default function MissionTracker({ objective, status, hint }: MissionTrackerProps) {
  const [showHint, setShowHint] = useState(false);

  return (
    <div
      aria-live="polite"
      className={`border-b px-10 py-4 flex items-start gap-4 shrink-0 transition-colors duration-300 ${
        status === 'completed'
          ? 'bg-green-500/10 border-green-500/20'
          : 'bg-primary/10 border-primary/20'
      }`}
    >
      <AnimatePresence mode="wait">
        {status === 'active' ? (
          <motion.div
            key="active-icon"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <Info className="text-primary mt-1" size={20} aria-hidden="true" />
          </motion.div>
        ) : (
          <motion.div
            key="completed-icon"
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.8, opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <CheckCircle className="text-green-500 mt-1" size={20} aria-hidden="true" />
          </motion.div>
        )}
      </AnimatePresence>

      <div>
        <h2
          className={`font-bold text-sm uppercase tracking-widest mb-1 transition-colors duration-300 ${
            status === 'completed' ? 'text-green-500' : 'text-primary'
          }`}
        >
          {status === 'completed' ? 'Mission Complete' : 'Current Mission'}
        </h2>
        <p className="text-on-surface font-headline text-lg">{objective}</p>
        
        {hint && status === 'active' && (
          <div className="mt-2">
            {!showHint ? (
              <button
                onClick={() => setShowHint(true)}
                className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-primary/80 hover:text-primary transition-colors bg-primary/10 px-2 py-1 rounded-md"
              >
                <Lightbulb size={12} />
                Show Hint
              </button>
            ) : (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="text-on-surface-variant text-sm mt-1 opacity-80 italic"
              >
                💡 {hint}
              </motion.p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
