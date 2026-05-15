/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import { DIALECTS } from '../constants';

export default function DialectGrid() {
  const [hokkien, cantonese, teochew] = DIALECTS;

  return (
    <section className="py-24 px-6 md:px-10 max-w-7xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-16"
      >
        <h2 className="font-headline text-3xl md:text-4xl text-on-surface mb-2">Learn Your Ancestral Dialect</h2>
        <div className="h-1 w-24 bg-primary-container rounded-full"></div>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Hokkien (Large) */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="md:col-span-8 group relative overflow-hidden rounded-2xl glass-panel p-2 shadow-2xl hover:border-primary/30 transition-all duration-500"
        >
          <div className="relative h-[400px] md:h-full min-h-[400px] overflow-hidden rounded-xl">
            <img 
              className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700" 
              src={hokkien.image} 
              alt={hokkien.name} 
            />
            <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent"></div>
            <div className="absolute bottom-0 left-0 p-8">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border ${hokkien.tagColor}`}>
                  {hokkien.tag}
                </span>
                <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest">{hokkien.stats}</span>
              </div>
              <h3 className="font-headline text-3xl text-primary mb-2">{hokkien.name}</h3>
              <p className="text-on-surface-variant max-w-md font-body leading-relaxed">{hokkien.description}</p>
            </div>
          </div>
        </motion.div>

        {/* Column for Cantonese & Teochew */}
        <div className="md:col-span-4 flex flex-col gap-6">
          {[cantonese, teochew].map((dialect, idx) => (
            <motion.div 
              key={dialect.id}
              initial={{ opacity: 0, x: 20 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.2 }}
              viewport={{ once: true }}
              className="group relative flex-1 overflow-hidden rounded-2xl glass-panel p-2 inner-glow transition-all duration-300 hover:border-primary/30"
            >
              <div className="h-48 overflow-hidden rounded-xl">
                <img 
                  className="w-full h-full object-cover rounded-lg opacity-40 group-hover:scale-110 transition-transform duration-500" 
                  src={dialect.image} 
                  alt={dialect.name} 
                />
              </div>
              <div className="mt-4 p-4">
                <h3 className={`text-xl font-bold mb-1 ${idx === 0 ? 'text-secondary' : 'text-tertiary'}`}>{dialect.name}</h3>
                <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest mb-3">{dialect.description}</p>
                <button className="text-primary text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 group-hover:gap-2 transition-all">
                  Explore Syllabus <ArrowRight className="w-3 h-3" />
                </button>
              </div>
              {/* Heritage Corner Detail */}
              <div className="absolute top-4 right-4 w-8 h-8 opacity-20 pointer-events-none">
                <div className="w-full h-full pattern-bg"></div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
