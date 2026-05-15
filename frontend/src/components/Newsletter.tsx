/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';

export default function Newsletter() {
  return (
    <section className="py-24 px-6 md:px-10">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        whileInView={{ opacity: 1, scale: 1 }}
        viewport={{ once: true }}
        className="max-w-4xl mx-auto glass-panel p-12 rounded-2xl border border-primary/20 relative overflow-hidden text-center"
      >
        <div className="absolute top-0 left-0 w-32 h-32 pattern-bg opacity-20 pointer-events-none"></div>
        <div className="relative z-10">
          <h2 className="font-headline text-3xl md:text-4xl text-on-surface mb-4">Don't Let the Echoes Fade</h2>
          <p className="text-lg text-on-surface-variant mb-10 max-w-2xl mx-auto font-body">
            Get weekly insights into dialect preservation, rare cultural stories, and platform updates.
          </p>
          <form className="flex flex-col md:flex-row gap-4 max-w-lg mx-auto" onSubmit={(e) => e.preventDefault()}>
            <div className="flex-1 relative">
              <input 
                className="w-full bg-surface-container-low border-0 border-b-2 border-outline-variant focus:border-secondary focus:ring-0 text-on-surface py-3 px-0 transition-all font-body placeholder:text-on-surface-variant/50" 
                placeholder="Enter your email" 
                type="email" 
              />
            </div>
            <button className="px-8 py-3 bg-secondary text-surface font-bold rounded-lg active:scale-95 transition-all hover:bg-secondary-container">
              Subscribe
            </button>
          </form>
        </div>
      </motion.div>
    </section>
  );
}
