/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { CheckCircle2, UserPlus } from 'lucide-react';
import { MENTORS } from '../constants';

export default function Mentors() {
  return (
    <section className="py-24 px-6 md:px-10 max-w-7xl mx-auto">
      <div className="flex flex-col lg:flex-row gap-16 items-center">
        <motion.div 
          initial={{ opacity: 0, x: -30 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex-1"
        >
          <h2 className="font-headline text-4xl md:text-5xl text-on-surface mb-6 italic">
            Learn from the <span className="text-primary not-italic">Living Libraries</span>
          </h2>
          <p className="text-lg text-on-surface-variant mb-8 leading-relaxed font-body">
            Technology preserves the data, but mentors preserve the spirit. Connect 1-on-1 with native speakers from around the world who are dedicated to passing on their linguistic heritage.
          </p>
          
          <div className="space-y-6 mb-10">
            <div className="flex gap-4">
              <div className="h-10 w-10 shrink-0 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <h4 className="text-lg font-bold text-on-surface">Vetted Cultural Mentors</h4>
                <p className="text-sm text-on-surface-variant">Every mentor is a verified native speaker with a passion for teaching heritage.</p>
              </div>
            </div>
            <div className="flex gap-4">
              <div className="h-10 w-10 shrink-0 rounded-full bg-secondary/10 border border-secondary/20 flex items-center justify-center text-secondary">
                <CheckCircle2 size={24} />
              </div>
              <div>
                <h4 className="text-lg font-bold text-on-surface">Flexible Virtual Sessions</h4>
                <p className="text-sm text-on-surface-variant">Schedule lessons that fit your time zone, focusing on conversation or specific literature.</p>
              </div>
            </div>
          </div>
          
          <button className="px-8 py-4 bg-primary-container text-on-primary-container font-bold rounded-lg shadow-lg active:scale-95 transition-all">
            Find Your Mentor
          </button>
        </motion.div>

        <div className="flex-1 grid grid-cols-2 gap-4">
          <div className="space-y-4">
            <MentorCard mentor={MENTORS[0]} />
            <MentorCard mentor={MENTORS[2]} extraClass="translate-x-4" />
          </div>
          <div className="space-y-4 mt-8">
            <MentorCard mentor={MENTORS[1]} />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="glass-panel p-4 rounded-xl border border-white/10 inner-glow translate-x-4 group cursor-pointer"
            >
              <div className="w-full aspect-square bg-surface-container-highest rounded-lg flex flex-col items-center justify-center text-center p-4 group-hover:bg-primary/5 transition-colors">
                <UserPlus size={40} className="text-on-surface-variant group-hover:text-primary transition-colors mb-2" />
                <p className="text-[10px] font-bold uppercase text-on-surface-variant tracking-widest">Join as a Mentor</p>
                <p className="text-sm text-primary mt-1 font-bold">150+ Openings</p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

function MentorCard({ mentor, extraClass = "" }: { mentor: any, extraClass?: string }) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      className={`glass-panel p-4 rounded-xl border border-white/10 inner-glow group cursor-pointer ${extraClass}`}
    >
      <div className="relative overflow-hidden rounded-lg mb-3">
        <img 
          className="w-full aspect-square object-cover transition-transform duration-500 group-hover:scale-110" 
          src={mentor.image} 
          alt={mentor.name} 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
      </div>
      <h5 className="text-lg font-bold text-on-surface leading-tight">{mentor.name}, {mentor.age}</h5>
      <p className={`text-[10px] font-bold uppercase tracking-widest ${mentor.roleColor}`}>{mentor.role}</p>
    </motion.div>
  );
}
