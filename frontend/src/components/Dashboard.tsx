/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Flame, 
  Eye, 
  Play, 
  Mic, 
  Music,
  PlayCircle,
  Heart,
  MoreVertical,
  X,
  History as HistoryIcon,
  Star
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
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
const VIDEOS = [
  {
    id: 1,
    title: 'Tea Ceremony Ritual',
    subtitle: 'Regional Hokkien Accents',
    duration: '12:45',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBLIZjKJCqr5babgxKeFvqCfJEECMkVkp58RAS9j6MpL9DzZhLbiKCK10v87nemE4n2JIo4G0i70sPNelU3xNGh0Y5fm33unbVucFQwTS1_qumpi26qHwwdSxT7uGtPdTbyhtDN4_UitiJ9vMKzeymuNkQC9NCkoSZsFpyi72VnbtSG58OSLWZE9seENTdlz3NsftUSIVIgz1oMowvRnXI6JRlgLUzIZA-INkF9Oy69eQ_3DDoBV5KhzNoDaacEBgfje5b5etf0-aDg'
  },
  {
    id: 2,
    title: 'Festival Streets',
    subtitle: 'Colloquial Slang & Phrasings',
    duration: '08:20',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuACbgRs0EMLr5kZM1HILXEs4pB4E88OdSQ1BkZciEjqiAwDRJ8b7ruPXgUNh57a_dbUaxVwMfoVvVFzNic8zkvrZMXEEGOHVkVn1hznSNdcovpogsDQP3mALwcYFyOT3KRRnzJ0xrEjGLBBQYLMgJsOF4S0sq8zponWdCSB_ZmPPJzZWQpuVFXlZWgHIv7zi1c4DYf2DeMUvFJLohEmKQKTKHDcwdEtuICiu0fgSVAYIQHaKjDqI9SDGqeNM9sEZe6Pfz_o5f3ZHcAE'
  },
  {
    id: 3,
    title: 'The Master Artisan',
    subtitle: 'Terminology of Craft',
    duration: '15:10',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDS18FqTHJQsT23KbOBN6a-x3vvFFxhs6BdaM2WGyq4Oees5QPbD3ztZ0ArX0UuAUndTmrgr2wudy1vqryXxevHfUuRnsKzzJSz60L7x7MWJdTqIzJk-WGMu7sV7sil5BnOR1N0zAarGQyaxJJZV_C4ixJHOWpz4-yMXyW9PJDsMh2Lj4HyMWE7XsRTaM4xkYn6jAtjgR7jFiDiQKPuIpU8AZ3rYYKgHp749p5TNGYQa-DT5-05qI25EegGpMMjrdvsc_MJvrTMLIb7'
  },
  {
    id: 4,
    title: 'Southern Waters',
    subtitle: 'Poems of the Sea',
    duration: '05:45',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCIsFWA46UOnu_lbbzRuWn2QIuiinK51EEoY1oN5n8qdz-DwZTl0Qk0b58btOEqMLn8ct7Z4RMfsSFs9K9mCms8KFQZP6-kwRp0CoH1MSTiRvFmDmwlylcxK8wBSfR3HrToh8xACkAISaRSvjj8Ivug7X011lah8BgpY_CK4YGx0V--B7YwIFTRLP6qyEedv2tnArz_PMGko_VWihKpGOx0RpjwOlWDx0bTDaoIs1HVSAifGk21HckDr8QzERQMibJ3_mB37DVUOW0j'
  }
];
*/

const TUTORS = [
  {
    id: 1,
    name: 'Mei Ling',
    rating: 4.9,
    reviews: 124,
    price: 45,
    tag: 'Hokkien Master',
    tagColor: 'bg-primary-container text-on-primary-container',
    description: 'Specializes in Minnan classical literature and traditional opera phrasings.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBZImAnmz1eLEUpCbzjmmQ6M1BsO3y1jnUe6pavQIMIc_d5pNMvgWZ0Uvg_GsOMLvU_t1ZtHM5EFGctPRkyuEccejuNeiLl4xyudiE7E5HKWgPPfru9WPRnbZnH90DOnnVMvWsOLVNC0BTGnVR_e8junLHZEGj6mbR1E-4lBJpkFEYiwz8iQE9eByjq9JqS2Rm-S_-osRY-1gkvqXQok5rPTh0fv1OSHWWtkXeqV2aRMCj1U0SyPzQeFKcSt_TjrLvn2KU-YEyFWNSc'
  },
  {
    id: 2,
    name: 'Kevin Tan',
    rating: 5.0,
    reviews: 89,
    price: 55,
    tag: 'Linguistics Specialist',
    tagColor: 'bg-tertiary-container text-on-tertiary-container',
    description: 'Expert in comparative dialects and tonal shifts in modern Hakka speech.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBgjHgH8zWECm_4i15V7GinlKJzZlvJDdwPXshH-PMgbgUrJoSY-7uwJCf-pK3uCokfYJhkiVMmfbn3VRJ7gDh7ZlUp8dy0SG_UATJnXoAmcxdMMErSaZBUKMng7hRcpkT0NdlnUvefTjXfKJD20vAC20W8pZKxGmpclPlCZLFhL947d_J6GNnQ1uUCcYLCO4-hmHJFzMec2Qf_KlXqBvCN052_Q9ii1mehHr8PN9kQk5xN8fOs0TiUKxvatyWbjQ7SokEc1ChPQIi4'
  },
  {
    id: 3,
    name: 'Li Wei',
    rating: 4.8,
    reviews: 215,
    price: 40,
    tag: 'Heritage Guardian',
    tagColor: 'bg-secondary-container text-on-secondary-container',
    description: 'Focus on conversational Cantonese for elders and genealogical research.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB6bohBl-FcK88rjEGsYJhKfXWoONWP3TDukqj4YU5GtIjRiW4kWviScndsYXtvuXZv7LInVcInReBCTqeEbznYG4yc8i1laem5lMbiIQgViJsu43P5iOpRW5OusKL_M8wZx9fRY4_9zWkijL3_hwnPH6dvY2QAX8RZfdhOlQHEYRIL1XIreYJm8kkpTHkI7CBW8wUDlGQMvIyOfS8PG0MyZJq1Z1NxJqZY65xDeDIYF32Xa0jhe5dbXaav4lDK_5xZZbw2CUu72IjM'
  }
];

export default function Dashboard() {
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
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary-container selection:text-on-primary-container relative">
      <Sidebar />
      <AnimatePresence>
        {selectedVideo && (
          <VideoModal 
            video={selectedVideo} 
            onClose={() => setSelectedVideo(null)} 
          />
        )}
      </AnimatePresence>

      {/* TopAppBar */}
      <header className="flex justify-between items-center px-10 h-20 ml-64 w-[calc(100%-16rem)] sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10">
        <h2 className="font-headline text-3xl text-primary">Welcome back, Chen Wei!</h2>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-6">
            <select 
              value={selectedDialect} 
              onChange={(e) => setSelectedDialect(e.target.value)}
              className="px-3 py-2 rounded-lg bg-surface-container text-on-surface border border-outline-variant/30 hover:border-primary/50 transition-colors font-bold text-sm cursor-pointer focus:outline-none focus:border-primary"
            >
              <option value="hokkien">Hokkien</option>
              <option value="cantonese">Cantonese</option>
            </select>
            <div className="flex items-center gap-2">
              <Flame className="text-secondary fill-secondary" size={24} />
              <span className="font-bold text-lg">12 Day Streak</span>
            </div>
            <div className="flex items-center gap-2">
              <Eye className="text-tertiary" size={24} />
              <span className="font-bold text-lg">2,450 XP</span>
            </div>
          </div>
          <div className="h-10 w-10 rounded-full overflow-hidden border-2 border-primary-container scale-95 active:scale-90 transition-transform cursor-pointer">
            <img src="https://lh3.googleusercontent.com/aida-public/AB6AXuC3OCQy2RRdONWTs3zzEK1fWICePfNIVOKfUjREyf7VcmkTRzz8GcpGf24eM09F3cundEqUHlV3X2pC9wllcBaT2c4Zpakd-nFOvEgYO6m0Cyvy7bDewDX-gWEVw0_jv9vP6T2645PmWJzsczmyxBv7VdsNpfVPyybBzWPH3ubbpHV9v06TH1Pujobl8lznXlty8InPuhpdXVrkRwQX0QfapvwNmAok2d1M6iVxTtGtfYXk1lTbSxVt4gzHUSdrYDxJj9qfASfWkkjh" alt="Profile" className="w-full h-full object-cover" />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="ml-64 p-10 min-h-screen relative overflow-hidden">
        {/* Heritage Pattern Detail */}
        <div className="absolute inset-0 pointer-events-none opacity-5 z-0" 
             style={{ backgroundImage: 'radial-gradient(#e2725b 0.5px, transparent 0.5px)', backgroundSize: '24px 24px' }} />

        <div className="relative z-10 max-w-7xl mx-auto">
          {/* Hero Section */}
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative rounded-3xl overflow-hidden mb-10 h-[420px] flex items-center px-16 group shadow-2xl"
          >
            <div className="absolute inset-0 z-0">
              <img 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" 
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAMtKzIkf2vBcFgYq61PmDruJ-CXok0iAxHnGhSRaWFChSowZQ3UwLJzT5LyhB5eDb2KGbYuOrPZ1fudSGklQUQxqwugvjhD3-tUrWVEPMlfvEpCU4Wmun65trlLlulbwRas2a0mScQgoyclyZzXqDcMt1Q8TkhmIx_D6nl_UQ_7hma46c3k1Vp1XL34LPFaQg1rqJ3GhA5fZSB6fubihsdrWwpvyUYGO_uwUXGmkptBGFJOhDIFy6Iir-URB1YRgQRWuS8Mjs8TXUH" 
                alt="Heritage Background" 
              />
              <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent"></div>
            </div>
            <div className="relative z-10 max-w-2xl">
              <h1 className="font-headline text-5xl md:text-6xl mb-6 text-white leading-tight italic">Learn Your <span className="not-italic">Heritage</span></h1>
              <p className="text-lg text-on-surface-variant mb-10 max-w-lg font-body">Connect with your roots through AI-powered dialect preservation and cultural immersion. Explore the nuances of Hokkien, Cantonese, and Hakka.</p>
              <div className="flex items-center gap-4">
                <Link to="/onboarding" className="bg-primary-container text-on-primary-container px-10 py-4 rounded-xl font-bold hover:shadow-[0_0_20px_rgba(226,114,91,0.4)] transition-all">Explore Dialects</Link>
                <button className="glass-panel text-on-surface px-10 py-4 rounded-xl font-bold hover:bg-white/10 transition-all border border-white/20">Learn More</button>
              </div>
            </div>
          </motion.section>

          {/* Current Track & Metrics Grid */}
          <div className="grid grid-cols-12 gap-8 mb-10">
            {/* Current Track */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="col-span-12 lg:col-span-8 glass-panel p-10 rounded-3xl relative overflow-hidden group shadow-xl"
            >
              <div className="absolute top-0 right-0 p-8 opacity-5">
                <LayoutDashboard size={140} />
              </div>
              <div className="flex justify-between items-start mb-10 relative z-10">
                <div>
                  <span className="text-[10px] font-bold text-primary uppercase tracking-widest block mb-1">Active Track</span>
                  <h3 className="font-headline text-4xl text-on-surface">Hokkien (Southern Min)</h3>
                  <p className="text-lg text-on-surface-variant font-body mt-1">Focus: Family Traditions & Kitchen Dialogue</p>
                </div>
                <button className="bg-primary-container text-on-primary-container p-5 rounded-full flex items-center justify-center hover:scale-110 active:scale-95 transition-all shadow-xl shadow-primary-container/20">
                  <Play size={24} fill="currentColor" />
                </button>
              </div>
              <div className="space-y-6 relative z-10">
                <div className="flex justify-between items-end text-[10px] font-bold uppercase tracking-widest">
                  <span className="text-on-surface">Proficiency: Level 4</span>
                  <span className="text-primary">65% to Next Level</span>
                </div>
                <div className="w-full h-2.5 bg-surface-container rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: '65%' }}
                    transition={{ duration: 1.5, ease: 'easeOut' }}
                    className="h-full bg-primary-container rounded-full shadow-[0_0_15px_rgba(226,114,91,0.5)]" 
                  />
                </div>
              </div>
            </motion.div>

            {/* Stats Card */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="col-span-12 lg:col-span-4 glass-panel p-10 rounded-3xl flex flex-col justify-between border-primary/10 shadow-xl"
            >
              <div>
                <h4 className="text-xl font-bold text-on-surface mb-8">Daily Progress</h4>
                <div className="space-y-8">
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-tertiary/10 border border-tertiary/20 flex items-center justify-center">
                      <Mic className="text-tertiary" size={28} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Speech Accuracy</p>
                      <p className="text-2xl font-bold text-on-surface">88.4%</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-secondary/10 border border-secondary/20 flex items-center justify-center">
                      <HistoryIcon className="text-secondary" size={28} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Characters Learned</p>
                      <p className="text-2xl font-bold text-on-surface">428</p>
                    </div>
                  </div>
                </div>
              </div>
              <button className="w-full border border-outline-variant/30 py-3.5 rounded-xl text-[10px] font-bold uppercase tracking-widest text-on-surface-variant hover:bg-white/5 transition-all mt-10">View Detailed Analytics</button>
            </motion.div>
          </div>

          {/* Cultural Hub Section */}
          <section className="mb-14">
            <div className="flex justify-between items-center mb-10">
              <h2 className="font-headline text-3xl text-on-surface flex items-center gap-4">
                <span className="w-10 h-1 bg-primary-container rounded-full"></span>
                Cultural Hub
              </h2>
              <Link to="/culture" className="text-primary text-[10px] font-bold uppercase tracking-[0.2em] hover:underline transition-all">Explore Full Archive</Link>
            </div>

            {/* Videos & Reels */}
            <div className="mb-14">
              <h3 className="text-lg font-bold text-on-surface mb-6 flex items-center gap-3">
                <PlayCircle className="text-tertiary" size={24} />
                Videos & Reels {videoData?.dialect && <span className="text-xs font-normal opacity-50">({videoData.dialect})</span>}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {(videoData?.shorts || []).slice(0, 4).map((video, idx) => (
                  <motion.div 
                    key={idx} 
                    whileHover={{ y: -5 }} 
                    className="group cursor-pointer"
                    onClick={() => setSelectedVideo(video)}
                  >
                    <div className="relative aspect-video rounded-2xl overflow-hidden mb-4 shadow-lg border border-white/5">
                      <img className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 opacity-80" src={video.thumbnail} alt={video.title} />
                      <div className="absolute inset-0 bg-black/40 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                        <PlayCircle className="text-white opacity-0 group-hover:opacity-100 transition-opacity" size={48} fill="currentColor" fillOpacity={0.2} />
                      </div>
                      <span className="absolute bottom-3 right-3 bg-black/70 backdrop-blur-md px-2 py-1 rounded-lg text-[10px] font-bold text-white border border-white/10">YouTube</span>
                    </div>
                    <h4 className="font-bold text-on-surface mb-1 group-hover:text-primary transition-colors line-clamp-1">{video.title}</h4>
                    <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest">{video.channel_title}</p>
                  </motion.div>
                ))}
                {loading && [1,2,3,4].map(i => (
                  <div key={i} className="animate-pulse">
                    <div className="aspect-video bg-surface-container rounded-2xl mb-4"></div>
                    <div className="h-4 bg-surface-container rounded w-3/4 mb-2"></div>
                    <div className="h-3 bg-surface-container rounded w-1/2"></div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dialect Music */}
            <div>
              <h3 className="text-lg font-bold text-on-surface mb-6 flex items-center gap-3">
                <Music className="text-secondary" size={24} />
                Dialect Music
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {(videoData?.music || []).slice(0, 4).map((track, idx) => (
                  <motion.div 
                    key={idx} 
                    whileHover={{ scale: 1.01 }}
                    className="glass-panel p-5 rounded-2xl flex items-center gap-6 hover:bg-white/5 transition-all group border-white/5 cursor-pointer"
                    onClick={() => setSelectedVideo(track)}
                  >
                    <div className="w-16 h-16 bg-surface-container rounded-xl flex items-center justify-center relative overflow-hidden shadow-xl border border-white/10 shrink-0">
                      <img className="w-full h-full object-cover opacity-60 group-hover:opacity-90 transition-opacity" src={track.thumbnail} alt={track.title} />
                      <Play className="absolute text-white opacity-0 group-hover:opacity-100 transition-opacity" size={24} fill="currentColor" />
                    </div>
                    <div className="flex-grow">
                      <h4 className="font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-1">{track.title}</h4>
                      <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mt-1 opacity-70 line-clamp-1">{track.channel_title}</p>
                    </div>
                    <div className="flex items-center gap-8 px-4">
                      <span className="text-[10px] font-bold text-on-surface-variant opacity-40">YouTube</span>
                      <Heart className="text-primary cursor-pointer hover:scale-110 transition-transform" size={20} fill={idx === 0 ? "currentColor" : "none"} />
                      <MoreVertical className="text-on-surface-variant opacity-60 cursor-pointer" size={20} />
                    </div>
                  </motion.div>
                ))}
                {loading && [1,2].map(i => (
                  <div key={i} className="animate-pulse glass-panel p-5 rounded-2xl flex items-center gap-6">
                    <div className="w-16 h-16 bg-surface-container rounded-xl"></div>
                    <div className="flex-grow space-y-2">
                      <div className="h-4 bg-surface-container rounded w-3/4"></div>
                      <div className="h-3 bg-surface-container rounded w-1/2"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* Tutors Section */}
          <section className="mb-14">
            <div className="flex justify-between items-center mb-10">
              <h2 className="font-headline text-3xl text-on-surface flex items-center gap-4">
                <span className="w-10 h-1 bg-primary-container rounded-full"></span>
                Find Your Tutor
              </h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {TUTORS.map((tutor) => (
                <motion.div 
                  key={tutor.id} 
                  whileHover={{ y: -5 }}
                  className="glass-panel rounded-3xl overflow-hidden group border border-outline-variant/10 shadow-xl"
                >
                  <div className="h-44 overflow-hidden relative">
                    <img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" src={tutor.image} alt={tutor.name} />
                    <div className={`absolute top-4 right-4 ${tutor.tagColor} px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border border-white/10 backdrop-blur-md`}>
                      {tutor.tag}
                    </div>
                  </div>
                  <div className="p-8">
                    <div className="flex justify-between items-start mb-5">
                      <div>
                        <h4 className="font-headline text-2xl text-on-surface">{tutor.name}</h4>
                        <div className="flex items-center gap-1.5 mt-2">
                          <Star className="text-secondary fill-secondary" size={14} />
                          <span className="text-xs font-bold text-on-surface-variant">{tutor.rating} ({tutor.reviews} reviews)</span>
                        </div>
                      </div>
                      <span className="text-primary font-headline text-2xl font-bold italic">${tutor.price}<small className="text-[10px] font-body not-italic font-normal text-on-surface-variant">/hr</small></span>
                    </div>
                    <p className="text-sm text-on-surface-variant mb-8 leading-relaxed font-body line-clamp-2">{tutor.description}</p>
                    <button className="w-full bg-surface-container-highest hover:bg-primary-container hover:text-on-primary-container py-4 rounded-xl font-bold text-[10px] uppercase tracking-widest transition-all border border-outline-variant/20 shadow-lg">Book Session</button>
                  </div>
                </motion.div>
              ))}
            </div>
          </section>
        </div>

        {/* Global Heritage Decorative Corner */}
        <div className="fixed bottom-0 right-0 p-12 pointer-events-none opacity-10 z-0">
          <svg width="120" height="120" viewBox="0 0 120 120" fill="none" className="text-primary fill-current">
            <path d="M0 0H20V20H0V0Z" />
            <path d="M40 0H60V20H40V0Z" />
            <path d="M80 0H100V20H80V0Z" />
            <path d="M0 40H20V60H0V40Z" />
            <path d="M0 80H20V100H0V80Z" />
            <path d="M100 100H120V120H100V100Z" />
          </svg>
        </div>
      </main>
    </div>
  );
}
