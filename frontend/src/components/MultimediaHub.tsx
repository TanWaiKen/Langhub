/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { PlayCircle, Headphones, Album, Video, Star, Clock, Heart } from 'lucide-react';
import { HUB_ITEMS } from '../constants';

export default function MultimediaHub() {
  return (
    <section className="py-24 bg-surface-container-low border-y border-white/5">
      <div className="px-6 md:px-10 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="max-w-2xl"
          >
            <h2 className="font-headline text-3xl md:text-4xl text-on-surface mb-4">Multimedia Cultural Hub</h2>
            <p className="text-on-surface-variant font-body">Don't just learn words. Immerse yourself in the rhythm of your heritage through rare recordings, curated podcasts, and traditional melodies re-imagined for today.</p>
          </motion.div>
          <motion.button 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="px-6 py-2 border border-primary/40 text-primary rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-primary/5 transition-all"
          >
            View All Collections
          </motion.button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {HUB_ITEMS.map((item, idx) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              viewport={{ once: true }}
              className="glass-panel p-6 rounded-2xl hover:translate-y-[-8px] transition-all duration-300 group shadow-lg"
            >
              <div className="relative w-full aspect-square rounded-xl overflow-hidden mb-6">
                <img 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                  src={item.image} 
                  alt={item.title} 
                />
                <div className="absolute inset-0 bg-primary/20 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <PlayCircle className="text-white w-16 h-16 fill-white/20" />
                </div>
              </div>
              <span className={`${item.typeColor} text-[10px] font-bold tracking-widest uppercase mb-2 block`}>
                {item.type}
              </span>
              <h3 className="text-xl font-bold text-on-surface mb-2">{item.title}</h3>
              <p className="text-on-surface-variant text-sm mb-4 leading-relaxed line-clamp-2">{item.description}</p>
              
              <div className="flex items-center gap-4 text-on-surface-variant">
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase">
                  {item.icon === 'headphones' && <Headphones size={14} />}
                  {item.icon === 'album' && <Album size={14} />}
                  {item.icon === 'videocam' && <Video size={14} />}
                  {item.id === '1' ? <Clock size={14} /> : null}
                  {item.duration}
                </span>
                <span className="flex items-center gap-1 text-[10px] font-bold uppercase">
                  {item.id === '1' ? <Headphones size={14} /> : null}
                  {item.id === '2' ? <Heart size={14} /> : null}
                  {item.id === '3' ? <Star size={14} /> : null}
                  {item.interaction}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
