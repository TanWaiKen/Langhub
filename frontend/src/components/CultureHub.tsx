/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { 
  Eye, 
  UserCircle, 
  PlayCircle, 
  ArrowRight, 
  CheckCircle2, 
  XCircle, 
  Download, 
  ExternalLink,
  X,
  Settings,
  BookOpen,
  Home,
  Library,
  GraduationCap,
  History,
  Play
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import DashboardNavbarLinks from './DashboardNavbarLinks';
import Sidebar from './Sidebar';
import type { DialectVideos, VideoItem } from '../services/videoService';
import { fetchVideos } from '../services/videoService';

function VideoModal({ video, onClose }: { video: VideoItem, onClose: () => void }) {
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-5xl aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl relative"
        onClick={e => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/50 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-colors border border-white/10"
        >
          <X size={20} />
        </button>
        <iframe 
          src={video.embed_url} 
          title={video.title}
          className="w-full h-full border-none"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" 
          referrerPolicy="no-referrer"
          allowFullScreen
        ></iframe>
      </motion.div>
    </motion.div>
  );
}

/*
// Unused REELS constant - commented out for now
const REELS = [
  {
    id: 1,
    title: 'Shanghai Slang 101',
    views: '12.4k',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDosV2sxDTlKNbA7KFWMH90JVmv-lzNGIxSQhR593N2uS_kiwiOgK1l_eqUHZPrcz2j7_TWC7vlfNwdAW291yBzR_ggaSfTGqu7CI7KjpZSoTWYCJEvoDamC5Fm9EanuyHStmjiJUGyec8IOHtAZBeD4AEGmeeUBD_i91j753sPyiFju7486gZfD_HqZgOu_RmbSRBmDjdp7cR2jCy8b4a0phTNwaaxcV8OnIg7OV8MZp9GlZngv7OF3DycNVDzUU75pFzc6FhiCv56'
  },
  {
    id: 2,
    title: 'The Tea Ceremony',
    views: '8.9k',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDJd27pVWLSWiLDVcceVYKlKl2na50CW_hjAe24HXK9SncR9Imh0fRar-REK3yT5Qcnmq-ZB0T3PcbqtbIoD5Wfb1wVeyMisiXemJlyxVjUF-9c5NvPdURUJcAye5vtHegg2iuFSj_7idXLloMvZaYUhmQVZXEgqUlVz7RER0dJqYmjg4Zl28b-wwbg3wvqBzpWknkblB-MGTEhtruUPEuhA4GlgDglsNYD_IKTicu7PboctiCjET-NGbqD9-p-XDIYVYU11vMwc0Q2'
  },
  {
    id: 3,
    title: 'Dining Etiquette',
    views: '15.1k',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBIZhix5iWmuhZTRH9hfbrHfa8PvJBfZgIF528kle5n5LiLKxohUoS2qYlSe9ZL_mCvkWm830DcZYvP4DB6ksduodwKxI6yaO3QgNReJRgSrHtxqTC_UGANieyovU8T2SakyPZ3ZGCfs0W9BdDIVo7NfuZx0UD8rwo6qtIizk7AWddlK5dKz_rLdDKpoP2ZMApOoOGJi5-0u2_uruEe7zlXW2jrM4fAgnzeS-VHvDR1J7oVhVezfqWroVoboTRCx2Z8bPelU6BjfsoT'
  },
  {
    id: 4,
    title: 'Fabrics of History',
    views: '6.7k',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAfaB3hiNvTJPjnlvX3RRX7F-6ldXsUshyg8hpx0s5vwEcwctePbUNSmUJ-_u8ptyNmHgzpP9-MChLsLTBo_xnqhNaUXmz_gXRkXRMfPerG6fI246_typ6Fu7ly55wAbkg5j8qfXNyUtCfxxLlBo8Qm-ubMnHITGKjtbTT5j-bfk4h1zrOfK5k2dZe-E1ssjKs1mRZF1SCruYH3_3nOQozeslXjRB2A8-XiZT2ohcqN9_ZIpS7OYQ8TUCtJx_ZxQE-0yfmnZaeswGM8'
  }
];
*/

export default function CultureHub() {
  const [videoData, setVideoData] = useState<DialectVideos | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDialect, setSelectedDialect] = useState<string>('hokkien');

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const data = await fetchVideos(selectedDialect);
      setVideoData(data);
      setLoading(false);
    }
    loadData();
  }, [selectedDialect]);

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary/30 relative">
      <Sidebar />
      <AnimatePresence>
        {selectedVideo && (
          <VideoModal 
            video={selectedVideo} 
            onClose={() => setSelectedVideo(null)} 
          />
        )}
      </AnimatePresence>

      {/* TopNavBar */}
      <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-16 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10 shadow-sm flex justify-between items-center px-10 z-40">
        <DashboardNavbarLinks />
        <div className="flex items-center gap-4">
          <div className="w-8 h-8 rounded-full bg-primary-container flex items-center justify-center overflow-hidden">
            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuBtCzHVcxkhNQ7RBhA03MSroRcd2NLh0pbN93gz9uPKip_DP1He7Q5NQeaAKYB-zvpTN390TRnRz_aWRoQeczqH6tL-0uyJZaXmIhqS_Ui91BNoi3CX27ZJzUNi6YY0lAwCAI5JUT9L5ZZwKwxQPiNRSRUPeMYau788bPCyObpVFY4h0ooFU1KyQgKqtdVuRUBo0AStQIORXD_SVPoKVi7_j1jHtqszojYKhdZdUB_Mp2OFVc-XVJMXUPV5c4A1wn75sKD-1vXCArLR" alt="Profile" className="w-full h-full object-cover" />
          </div>
          <h1 className="font-headline text-xl font-bold text-primary">LangHub Culture</h1>
        </div>
        <div className="flex items-center gap-6">
          <select 
            value={selectedDialect} 
            onChange={(e) => setSelectedDialect(e.target.value)}
            className="px-3 py-2 rounded-lg bg-surface-container text-on-surface border border-outline-variant/30 hover:border-primary/50 transition-colors font-bold text-sm cursor-pointer focus:outline-none focus:border-primary"
          >
            <option value="hokkien">Hokkien</option>
            <option value="cantonese">Cantonese</option>
          </select>
          <button className="text-on-surface-variant hover:text-primary transition-colors">
            <Settings size={20} />
          </button>
          <div className="flex items-center gap-3 border-l border-outline-variant/30 pl-6">
            <UserCircle size={24} className="text-on-surface-variant hover:text-secondary cursor-pointer" />
          </div>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="ml-64 pt-24 pb-20 px-10 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Hero Premium Series */}
          <section className="mb-12 relative overflow-hidden rounded-2xl h-[480px] shadow-2xl">
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/40 to-transparent z-10" />
            <img 
              className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuBU-6tgB1N1eShSGsIJcpF5d190B8DHHiz7CNVKVF1n6y7OeGP4Baj_lv4fQHXqe3rWLta5B7sSFqojP_UbvOrZHR0axqCnTxOnk2As-QOOca-hs_Yv4mHanLj5NCoh_TvBASzGTd3A_H94ODw3MN8-7NaxnFqNHN_xWS-SFu4lhN73eBhIGBb2FRu83NuhnJnCd2ynnabxAHg07wzEGuV0f9ChXnvXogRofSH0c1VShrgqHts1E5vhDmWM1Au92Me6EZvw4HHm340I" 
              alt="Hokkien Origins" 
            />
            <div className="relative z-20 h-full flex flex-col justify-center px-12 max-w-2xl">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex items-center gap-2 mb-4"
              >
                <span className="bg-primary/20 text-primary px-3 py-1 rounded-full text-[10px] font-bold border border-primary/30 uppercase tracking-widest">Premium Series</span>
                <span className="bg-tertiary/10 text-tertiary px-3 py-1 rounded-full text-[10px] font-bold border border-tertiary/20 uppercase tracking-widest">New Episode</span>
              </motion.div>
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="font-headline text-4xl md:text-6xl text-on-surface mb-6 leading-tight"
              >
                Hokkien Origins: <br/>
                <span className="text-primary italic">The Echo of Maritime History</span>
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-lg text-on-surface-variant mb-10 line-clamp-3 font-body"
              >
                Dive deep into the Minnan dialect that traveled across oceans. Explore the unique linguistic traits and the cultural resilience of the Hokkien-speaking diaspora through immersive AI-restored field recordings.
              </motion.p>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="flex gap-4"
              >
                <button className="bg-primary text-surface px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:shadow-[0_0_20px_rgba(255,180,165,0.4)] transition-all active:scale-95 group">
                  <PlayCircle size={20} className="group-hover:scale-110 transition-transform" />
                  Watch Now
                </button>
                <button className="glass-panel px-8 py-3 rounded-xl font-bold text-on-surface flex items-center gap-2 hover:bg-white/5 transition-all active:scale-95 border border-white/10">
                  Details
                </button>
              </motion.div>
            </div>
            {/* Carousel Pagination */}
            <div className="absolute bottom-8 right-12 z-20 flex gap-2">
              <div className="w-12 h-1 bg-primary rounded-full" />
              <div className="w-12 h-1 bg-white/20 rounded-full" />
              <div className="w-12 h-1 bg-white/20 rounded-full" />
            </div>
          </section>

          <div className="grid grid-cols-12 gap-8">
            {/* Left Column: Media Discovery */}
            <div className="col-span-12 lg:col-span-8 space-y-16">
              {/* Music Section */}
              <section>
                <div className="flex justify-between items-end mb-8">
                  <div>
                    <h3 className="font-headline text-3xl text-on-surface">Linguistic Harmonies</h3>
                    <p className="text-on-surface-variant font-body text-sm mt-1">Traditional folk and modern dialect fusion</p>
                  </div>
                  <button className="text-primary text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 hover:underline group">
                    View All <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {videoData?.music.map((track, idx) => (
                    <div key={idx} onClick={() => setSelectedVideo(track)}>
                      <MusicCard 
                        title={track.title} 
                        sub={`${track.channel_title} • YouTube`} 
                        tags={[videoData.dialect, 'Authentic']}
                        image={track.thumbnail}
                      />
                    </div>
                  ))}
                  {loading && [1,2].map(i => (
                    <div key={i} className="animate-pulse glass-panel rounded-2xl p-5 h-64 bg-surface-container"></div>
                  ))}
                </div>
              </section>

              {/* Reels / Shorts Grid */}
              <section>
                <div className="flex justify-between items-end mb-8">
                  <div>
                    <h3 className="font-headline text-3xl text-on-surface">Dialect Reels {videoData?.dialect && <span className="text-sm font-normal opacity-50">({videoData.dialect})</span>}</h3>
                    <p className="text-on-surface-variant font-body text-sm mt-1">Bite-sized culture and slang tutorials</p>
                  </div>
                  <button className="text-primary text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 hover:underline group">
                    Explore <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {(videoData?.shorts || []).map((reel, idx) => (
                    <motion.div 
                      key={idx}
                      whileHover={{ y: -5 }}
                      className="aspect-[9/16] relative rounded-xl overflow-hidden group cursor-pointer"
                      onClick={() => setSelectedVideo(reel)}
                    >
                      <img src={reel.thumbnail} alt={reel.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-4">
                        <p className="text-white text-xs font-bold mb-1 line-clamp-2">{reel.title}</p>
                        <div className="flex items-center gap-2 text-white/60 text-[10px] font-bold">
                          <Eye size={12} /> YouTube
                        </div>
                      </div>
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                        <PlayCircle size={40} className="text-white/60" />
                      </div>
                    </motion.div>
                  ))}
                  {loading && [1,2,3,4].map(i => (
                    <div key={i} className="animate-pulse aspect-[9/16] bg-surface-container rounded-xl"></div>
                  ))}
                </div>
              </section>
            </div>

            {/* Right Column: Sidebar */}
            <aside className="col-span-12 lg:col-span-4 space-y-8">
              <section className="glass-panel rounded-2xl p-8 border-l-4 border-primary">
                <div className="flex items-center gap-3 mb-8">
                  <BookOpen size={24} className="text-primary" />
                  <h3 className="font-headline text-2xl text-on-surface">Etiquette Guide</h3>
                </div>
                
                <div className="space-y-10">
                  <EtiquetteSection 
                    title="Greetings & Respect" 
                    level="Level 1"
                    doText="Use both hands when giving or receiving a business card or a gift."
                    dontText="Address elders by their first names unless explicitly invited."
                  />
                  <EtiquetteSection 
                    title="Dining Habits" 
                    level="Level 2"
                    doText="Tapping two fingers on the table when someone pours you tea is a silent 'thank you'."
                    dontText="Stick your chopsticks vertically into a bowl of rice."
                  />
                </div>
                <button className="w-full mt-10 py-3 bg-white/5 border border-white/10 rounded-xl text-on-surface-variant text-[10px] font-bold uppercase tracking-widest hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                  <Download size={14} />
                  Download PDF Guide
                </button>
              </section>

              {/* Cultural Deep Dive Card */}
              <motion.div 
                whileHover={{ y: -5 }}
                className="relative rounded-2xl overflow-hidden h-56 group cursor-pointer"
              >
                <img className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBN0Ty6TXxB0c45vYaaTW_tB3xAHK67yYmzeXiz_DCTDyopqP-7MXnA2GnSAyFTnccJNCqZrpFSLeoVBaey0pnmhogQGdrZfTjWVW4nnFGo90yIsboeVCRfTLxrhflSy-X5WwNERyAhonPgqUoRul6xyGVttmH_ewwD3Cu3jtIojhhKz-9Hfg0wx8BZznotrVgHLEN7WedcToNnNcAauaD8giT5byvnh0keTByuUp9zSCbBT7MDCPNlXijZoueeHlxfn4xT5fjiaYsy" alt="Deep Dive" />
                <div className="absolute inset-0 bg-primary-container/40 backdrop-blur-[1px] group-hover:bg-primary-container/30 transition-all" />
                <div className="absolute inset-0 p-8 flex flex-col justify-end">
                  <h4 className="font-headline text-2xl text-white leading-tight mb-3">Deep Dive: The History of Tea Dialects</h4>
                  <span className="text-white/80 text-[10px] font-bold uppercase tracking-widest flex items-center gap-2">
                    Read Article <ExternalLink size={14} />
                  </span>
                </div>
              </motion.div>
            </aside>
          </div>
        </div>
      </main>

      {/* Mobile Nav (simplified representation) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center pt-2 pb-6 px-4 bg-surface/80 backdrop-blur-xl border-t border-white/5 z-50">
         <MobileNavItem icon={<Home size={20} />} label="Home" to="/" />
         <MobileNavItem icon={<History size={20} />} label="Scenarios" to="/scenario" />
         <MobileNavItem icon={<Library size={20} />} label="Culture" to="/culture" active />
         <MobileNavItem icon={<GraduationCap size={20} />} label="Tutors" to="/tutors" />
      </nav>
    </div>
  );
}

// @ts-ignore - Helper function may be used in future
function NavItem({ icon, label, to, active = false }: { icon: any, label: string, to: string, active?: boolean }) {
  return (
    <Link 
      to={to} 
      className={`flex items-center gap-4 py-3 px-4 rounded-lg transition-all duration-300 active:scale-95 group ${
        active 
          ? 'text-primary font-bold border-r-4 border-primary bg-primary-container/10' 
          : 'text-on-surface-variant font-medium hover:text-on-surface hover:bg-surface-container-high/50'
      }`}
    >
      <span className={active ? 'text-primary' : 'group-hover:text-primary transition-colors'}>{icon}</span>
      <span className="text-sm uppercase tracking-widest">{label}</span>
    </Link>
  );
}

function MobileNavItem({ icon, label, to, active = false }: { icon: any, label: string, to: string, active?: boolean }) {
  return (
    <Link to={to} className={`flex flex-col items-center gap-1 ${active ? 'text-primary' : 'text-on-surface-variant'}`}>
      {icon}
      <span className="text-[8px] font-bold uppercase tracking-widest">{label}</span>
    </Link>
  );
}

function MusicCard({ title, sub, tags, image }: { title: string, sub: string, tags: string[], image: string }) {
  return (
    <motion.div 
      whileHover={{ y: -5 }}
      className="glass-panel rounded-2xl overflow-hidden p-5 relative group cursor-pointer"
    >
      <div className="relative mb-5 overflow-hidden rounded-xl">
        <img src={image} alt={title} className="w-full h-48 object-cover transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Play size={40} className="text-white fill-white/20" />
        </div>
      </div>
      <h4 className="text-xl font-bold text-on-surface mb-1">{title}</h4>
      <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest mb-4">{sub}</p>
      <div className="flex gap-2">
        {tags.map(tag => (
          <span key={tag} className="bg-primary/10 text-primary text-[8px] font-bold px-2 py-1 rounded uppercase tracking-widest border border-primary/20">
            {tag}
          </span>
        ))}
      </div>
    </motion.div>
  );
}

function EtiquetteSection({ title, level, doText, dontText }: { title: string, level: string, doText: string, dontText: string }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="text-[10px] font-bold text-primary uppercase tracking-widest">{title}</h4>
        <span className="bg-primary/10 text-[8px] font-bold px-2 py-0.5 rounded text-primary">{level}</span>
      </div>
      <div className="space-y-3">
        <div className="flex gap-3 p-3 rounded-xl bg-tertiary/5 border border-tertiary/20">
          <CheckCircle2 size={16} className="text-tertiary shrink-0 mt-0.5" />
          <div>
            <p className="text-[8px] font-bold text-tertiary uppercase tracking-widest mb-1">DO</p>
            <p className="text-xs text-on-surface-variant font-body">{doText}</p>
          </div>
        </div>
        <div className="flex gap-3 p-3 rounded-xl bg-primary/5 border border-primary/20">
          <XCircle size={16} className="text-primary shrink-0 mt-0.5" />
          <div>
            <p className="text-[8px] font-bold text-primary uppercase tracking-widest mb-1">DON'T</p>
            <p className="text-xs text-on-surface-variant font-body">{dontText}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
