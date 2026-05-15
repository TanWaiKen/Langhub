/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Hero() {
  return (
    <section className="relative min-h-[80vh] flex items-center justify-center overflow-hidden px-6 md:px-10">
      <div className="absolute inset-0 z-0">
        <motion.img 
          initial={{ scale: 1.1, opacity: 0 }}
          animate={{ scale: 1, opacity: 0.4 }}
          transition={{ duration: 1.5 }}
          className="w-full h-full object-cover mix-blend-luminosity"
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuAKprTTw0m7Zmm3_F0mXlW_YiQAvlyRVDZl9Wz4TGDNBdl-P10lykSWff2f9-tcdM5wmnoKjHuPPJx4IrE0ucwM-yhAXmQF50W0xXrmFendKMwT4SFFoDfIkExX3xnBU7DkvZxcjMRhaZLwe0O-ewHwOOr_uWthVn8oMJA3_SnODlr_0UREyYrdcgPbISZhKcTjmjtv235LoESE0vRvLJdTbsra6tyWTVQRQ6SGQcoB3dCOsvyLX71Yowfn4es9sN3kTniQxYMXrf2R" 
          alt="Atmospheric traditional coffee shop"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-surface/20 via-surface/60 to-background"></div>
      </div>
      
      <div className="relative z-10 max-w-7xl w-full text-center md:text-left">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary-container/10 border border-primary/20 mb-8"
        >
          <Sparkles className="w-4 h-4 text-primary fill-primary" />
          <span className="text-[10px] md:text-xs font-bold text-primary uppercase tracking-widest">Heritage AI Preservation</span>
        </motion.div>
        
        <motion.h1 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="font-headline text-5xl md:text-7xl text-on-surface mb-6 max-w-4xl italic leading-[1.1]"
        >
          Preserve Your Voice, <br/>
          <span className="text-primary not-italic">Protect Your Heritage</span>
        </motion.h1>
        
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="text-lg md:text-xl text-on-surface-variant max-w-2xl mb-10 leading-relaxed font-body"
        >
          Bridge the gap between generations. Master the dialects of your ancestors using our cultural AI that understands the soul of Hokkien, Cantonese, and Teochew.
        </motion.p>
        
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
          className="flex flex-col md:flex-row gap-4"
        >
          <Link to="/signup" className="px-8 py-4 bg-primary-container text-on-primary-container font-bold rounded-lg shadow-lg hover:shadow-primary/20 transition-all active:scale-95 flex items-center justify-center gap-2 group">
            Start Your Journey
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
          <button className="px-8 py-4 glass-panel border border-white/10 text-on-surface font-bold rounded-lg hover:bg-white/5 transition-all active:scale-95">
            Explore Cultural Hub
          </button>
        </motion.div>
      </div>
    </section>
  );
}
