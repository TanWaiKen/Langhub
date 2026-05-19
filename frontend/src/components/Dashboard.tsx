/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, 
  Music,
  PlayCircle,
  Heart,
  MoreVertical,
  X,
  Star,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import Sidebar from './Sidebar';
import DashboardNavbarLinks from './DashboardNavbarLinks';
import type { DialectVideos, VideoItem } from '../services/videoService';
import { fetchVideos } from '../services/videoService';
import { getDashboardStats, type DashboardStats } from '../services/progressService';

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
  const [selectedDialect, setSelectedDialect] = useState<string>('Cantonese');
  const [showShareModal, setShowShareModal] = useState(false);
  const [stats, setStats] = useState<DashboardStats>(getDashboardStats());

  useEffect(() => {
    // Refresh stats when dashboard mounts (picks up any new activity)
    setStats(getDashboardStats());
  }, []);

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

      {/* Share Streak Modal */}
      <AnimatePresence>
        {showShareModal && <ShareStreakModal onClose={() => setShowShareModal(false)} />}
      </AnimatePresence>

      {/* TopAppBar */}
      <header className="flex items-center px-10 h-20 ml-64 w-[calc(100%-16rem)] sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10">
        <DashboardNavbarLinks />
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
                <Link to="/culture" className="bg-primary-container text-on-primary-container px-10 py-4 rounded-xl font-bold hover:shadow-[0_0_20px_rgba(226,114,91,0.4)] transition-all">Explore Dialects</Link>
                <button className="glass-panel text-on-surface px-10 py-4 rounded-xl font-bold hover:bg-white/10 transition-all border border-white/20">Learn More</button>
              </div>
            </div>
          </motion.section>

          {/* Your Learning Track & Daily Progress */}
          <div className="grid grid-cols-12 gap-8 mb-10">
            {/* Your Learning Track */}
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="col-span-12 lg:col-span-8 glass-panel p-10 rounded-3xl relative overflow-hidden shadow-xl"
            >
              <div className="relative z-10">
                {/* Header + Progress Ring row */}
                <div className="flex items-start justify-between mb-8">
                  {/* Left: Title + Description + Session Cards */}
                  <div className="flex-1 mr-8">
                    <h3 className="font-headline text-3xl text-on-surface mb-2">Your Learning Track</h3>
                    <p className="text-on-surface-variant font-body mb-8">
                      {stats.totalActivities === 0
                        ? 'Start your journey through Malaysian Chinese dialects.'
                        : `Continuing your journey through ${stats.selectedDialect} dialects.`}
                    </p>

                    {/* Session Cards — horizontal */}
                    <div className="flex gap-4">
                      {/* Completed Session */}
                      {(() => {
                        const completed = stats.learningPath.filter(p => p.status === 'completed');
                        const lastCompleted = completed[completed.length - 1];
                        return lastCompleted ? (
                          <div className="bg-surface-container border border-outline-variant/20 rounded-xl px-5 py-4 flex-1">
                            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest block mb-2">Completed</span>
                            <div className="flex items-center gap-3">
                              <div className="w-6 h-6 rounded-full bg-tertiary/20 flex items-center justify-center flex-shrink-0">
                                <svg className="w-3.5 h-3.5 text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                              <span className="font-bold text-on-surface text-sm">{lastCompleted.title}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-surface-container border border-outline-variant/20 rounded-xl px-5 py-4 flex-1">
                            <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest block mb-2">Get Started</span>
                            <div className="flex items-center gap-3">
                              <div className="w-6 h-6 rounded-full border-2 border-outline-variant flex items-center justify-center flex-shrink-0">
                                <div className="w-2.5 h-2.5 rounded-full bg-outline-variant" />
                              </div>
                              <span className="font-bold text-on-surface text-sm">No sessions yet</span>
                            </div>
                          </div>
                        );
                      })()}

                      {/* Next Session */}
                      {(() => {
                        const current = stats.learningPath.find(p => p.status === 'current');
                        return current ? (
                          <div className="bg-surface-container border border-primary-container/30 rounded-xl px-5 py-4 flex-1">
                            <span className="text-[10px] font-bold text-primary uppercase tracking-widest block mb-2">Next Session</span>
                            <div className="flex items-center gap-3">
                              <div className="w-6 h-6 rounded-full border-2 border-primary-container flex items-center justify-center flex-shrink-0">
                                <div className="w-2.5 h-2.5 rounded-full bg-primary-container" />
                              </div>
                              <span className="font-bold text-on-surface text-sm">{current.title}</span>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-surface-container border border-tertiary/30 rounded-xl px-5 py-4 flex-1">
                            <span className="text-[10px] font-bold text-tertiary uppercase tracking-widest block mb-2">All Complete!</span>
                            <div className="flex items-center gap-3">
                              <div className="w-6 h-6 rounded-full bg-tertiary/20 flex items-center justify-center flex-shrink-0">
                                <svg className="w-3.5 h-3.5 text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                              </div>
                              <span className="font-bold text-on-surface text-sm">Path mastered!</span>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  </div>

                  {/* Right: Progress Ring */}
                  <div className="flex-shrink-0">
                    <div className="relative w-40 h-40">
                      <svg className="w-full h-full -rotate-90" viewBox="0 0 120 120">
                        <circle cx="60" cy="60" r="48" fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="12" />
                        <circle cx="60" cy="60" r="48" fill="none" stroke="#ffb4a5" strokeWidth="12" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 48}`} strokeDashoffset={`${2 * Math.PI * 48 * (1 - stats.overallProgress / 100)}`} className="drop-shadow-[0_0_8px_rgba(255,180,165,0.5)]" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-3xl font-bold text-on-surface">{stats.overallProgress}%</span>
                        <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mt-1">{stats.selectedDialect}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-4">
                  <Link to="/heritage" className="bg-primary text-on-primary-container px-8 py-3.5 rounded-xl font-bold text-sm hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-primary/20">
                    Continue Learning
                  </Link>
                  <Link to="/streak" className="bg-primary text-on-primary-container px-8 py-3.5 rounded-xl font-bold text-sm hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-primary/20">
                    View My Streak
                  </Link>
                </div>

                {/* Streak Banner */}
                {stats.streakDays > 0 && (
                <div className="mt-8 relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#1a0a00] via-[#2d1200] to-[#1a0a00] border border-orange-900/30 px-8 py-6">
                  <div className="absolute inset-0 bg-gradient-to-t from-orange-600/10 to-transparent pointer-events-none" />
                  <div className="relative z-10 flex items-center">
                    {/* Fire emojis left */}
                    <div className="flex items-end gap-1 mr-5 flex-shrink-0">
                      <span className="text-3xl leading-none">🔥</span>
                      <span className="text-4xl leading-none -mb-0.5">🔥</span>
                      <span className="text-2xl leading-none">🔥</span>
                    </div>
                    {/* Text */}
                    <div className="flex-1">
                      <h4 className="font-headline text-2xl text-orange-300 font-bold">You're on fire!</h4>
                      <p className="text-on-surface-variant text-sm mt-1">{stats.streakDays}-day learning streak! Keep it going.</p>
                    </div>
                    {/* Share button */}
                    <button onClick={() => setShowShareModal(true)} className="ml-6 flex-shrink-0 bg-orange-500/20 border border-orange-500/30 text-orange-300 px-6 py-2.5 rounded-full font-bold text-sm hover:bg-orange-500/30 transition-all flex items-center gap-2">
                      Share <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
                )}
              </div>
            </motion.div>

            {/* Daily Progress & Weekly Progress */}
            <motion.div 
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
              className="col-span-12 lg:col-span-4 glass-panel p-8 rounded-3xl flex flex-col border-primary/10 shadow-xl"
            >
              {/* Daily Progress */}
              <div className="mb-8">
                <h4 className="text-xl font-bold text-on-surface mb-6">Daily Progress</h4>
                <div className="space-y-5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-tertiary/10 border border-tertiary/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-tertiary">quiz</span>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Quizzes Done</p>
                      <p className="text-2xl font-bold text-on-surface">{stats.quizzesCompleted}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-secondary/10 border border-secondary/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-secondary">translate</span>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Words Learned</p>
                      <p className="text-2xl font-bold text-on-surface">{stats.wordsLearned}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary">bolt</span>
                    </div>
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant">Total XP</p>
                      <p className="text-2xl font-bold text-on-surface">{stats.xp}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="border-t border-outline-variant/20 my-2" />

              {/* Weekly Progress */}
              <div className="mt-6 flex-1">
                <h4 className="text-lg font-bold text-on-surface mb-5">Weekly Progress</h4>
                <div className="space-y-5">
                  {/* Complete 5 Scenarios */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-on-surface-variant">Complete 5 Scenarios</span>
                      <span className="text-sm font-bold text-primary">{Math.min(stats.weeklyScenarios, 5)}/5</span>
                    </div>
                    <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-primary-container rounded-full transition-all duration-500" style={{ width: `${Math.min((stats.weeklyScenarios / 5) * 100, 100)}%` }} />
                    </div>
                  </div>

                  {/* Practice 10 New Words */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-on-surface-variant">Learn 50 New Words</span>
                      <span className="text-sm font-bold text-tertiary">{Math.min(stats.weeklyWords, 50)}/50</span>
                    </div>
                    <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-tertiary rounded-full transition-all duration-500" style={{ width: `${Math.min((stats.weeklyWords / 50) * 100, 100)}%` }} />
                    </div>
                  </div>

                  {/* Activities today */}
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-on-surface-variant">3 Activities Today</span>
                      <span className="text-sm font-bold text-secondary">{Math.min(stats.todayActivities, 3)}/3</span>
                    </div>
                    <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-secondary rounded-full transition-all duration-500" style={{ width: `${Math.min((stats.todayActivities / 3) * 100, 100)}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              <button className="w-full border border-outline-variant/30 py-3.5 rounded-xl text-[10px] font-bold uppercase tracking-widest text-on-surface-variant hover:bg-white/5 transition-all mt-8">View Detailed Analytics</button>
            </motion.div>
          </div>

          {/* Cultural Hub Section */}
          <section className="mb-14">
            <div className="flex justify-between items-center mb-10">
              <h2 className="font-headline text-3xl text-on-surface flex items-center gap-4">
                <span className="w-10 h-1 bg-primary-container rounded-full"></span>
                Cultural Hub
              </h2>
              <div className="flex items-center gap-4">
                <div className="flex gap-2">
                  {['Cantonese', 'Hokkien', 'Hakka', 'Teochew', 'Mandarin'].map((d) => (
                    <button
                      key={d}
                      onClick={() => setSelectedDialect(d)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${
                        selectedDialect === d
                          ? 'bg-primary-container text-on-primary-container'
                          : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-highest'
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                </div>
                <Link to="/culture" className="text-primary text-[10px] font-bold uppercase tracking-[0.2em] hover:underline transition-all">Explore Full Archive</Link>
              </div>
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
                      <span className="text-primary font-headline text-2xl font-bold italic">RM{tutor.price}<small className="text-[10px] font-body not-italic font-normal text-on-surface-variant">/hr</small></span>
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


function ShareStreakModal({ onClose }: { onClose: () => void }) {
  const [shared, setShared] = useState(false);
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);

  const platforms = [
    { id: 'linkedin', name: 'LinkedIn', icon: '💼', color: 'bg-blue-600/20 border-blue-500/30 text-blue-400', url: 'https://www.linkedin.com/sharing/share-offsite/?url=' },
    { id: 'facebook', name: 'Facebook', icon: '📘', color: 'bg-blue-500/20 border-blue-400/30 text-blue-300', url: 'https://www.facebook.com/sharer/sharer.php?u=' },
    { id: 'x', name: 'X (Twitter)', icon: '𝕏', color: 'bg-white/10 border-white/20 text-white', url: 'https://twitter.com/intent/tweet?text=' },
  ];

  function handleShare(platform: typeof platforms[0]) {
    setSelectedPlatform(platform.id);
    setShared(true);
    const shareText = encodeURIComponent("🔥 I just hit a 30-day learning streak on LangHub! Preserving my heritage dialect one day at a time. #LangHub #HeritageLanguage #DialectPreservation");
    const shareUrl = platform.id === 'x'
      ? `${platform.url}${shareText}`
      : `${platform.url}${encodeURIComponent('https://langhub.app')}`;
    setTimeout(() => window.open(shareUrl, '_blank', 'width=600,height=400'), 500);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="glass-panel rounded-2xl max-w-md w-full border border-white/10 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Badge / Certificate */}
        <div className="bg-gradient-to-br from-primary-container/20 via-surface to-secondary/10 p-8 text-center border-b border-white/5">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
            className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-primary-container to-primary flex items-center justify-center shadow-2xl shadow-primary/30"
          >
            <span className="text-5xl">🔥</span>
          </motion.div>
          <motion.h3
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="font-headline text-2xl text-on-surface mb-1"
          >
            30-Day Streak!
          </motion.h3>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-on-surface-variant text-sm"
          >
            You've earned the <span className="text-primary font-bold">Heritage Keeper</span> badge
          </motion.p>
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-4 inline-flex items-center gap-2 bg-surface-container px-4 py-2 rounded-full border border-outline-variant/20"
          >
            <span className="text-[10px] font-bold text-primary uppercase tracking-widest">LangHub Certified</span>
            <span className="material-symbols-outlined text-primary text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
          </motion.div>
        </div>

        {/* Share Options */}
        <div className="p-6">
          {!shared ? (
            <>
              <p className="text-on-surface-variant text-sm text-center mb-6">Share your achievement with your network!</p>
              <div className="space-y-3">
                {platforms.map((platform, idx) => (
                  <motion.button
                    key={platform.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + idx * 0.1 }}
                    onClick={() => handleShare(platform)}
                    className={`w-full flex items-center gap-4 p-4 rounded-xl border ${platform.color} hover:brightness-125 active:scale-[0.98] transition-all`}
                  >
                    <span className="text-2xl">{platform.icon}</span>
                    <span className="font-bold text-sm flex-1 text-left">Share on {platform.name}</span>
                    <ExternalLink size={16} className="opacity-50" />
                  </motion.button>
                ))}
              </div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-6"
            >
              <motion.div
                animate={{ rotate: [0, 10, -10, 5, 0] }}
                transition={{ duration: 0.5 }}
                className="text-5xl mb-4"
              >
                🎉
              </motion.div>
              <h4 className="font-bold text-on-surface text-lg mb-2">Shared Successfully!</h4>
              <p className="text-on-surface-variant text-sm">Your achievement is being shared on {platforms.find(p => p.id === selectedPlatform)?.name}.</p>
            </motion.div>
          )}

          <button
            onClick={onClose}
            className="w-full mt-6 py-3 border border-outline-variant/30 text-on-surface-variant rounded-xl font-bold text-sm hover:bg-white/5 transition-all"
          >
            {shared ? 'Done' : 'Maybe Later'}
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
