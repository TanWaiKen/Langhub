/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import Sidebar from './Sidebar';
import DashboardNavbarLinks from './DashboardNavbarLinks';

const WEEK_DAYS = [
  { label: 'M', done: true },
  { label: 'T', done: true },
  { label: 'W', done: true },
  { label: 'T', done: true },
  { label: 'F', done: true },
  { label: 'S', done: true },
  { label: 'S', done: false },
];

const QUESTS = [
  { id: 'q1', title: 'Earn 10 XP', subtitle: 'Dialect Practice', progress: 10, total: 10, claimable: true, icon: 'bolt' },
  { id: 'q2', title: 'Complete 3 Lessons', subtitle: '1/3 Remaining', progress: 1, total: 3, claimable: false, icon: 'translate' },
  { id: 'q4', title: 'Learn 5 New Words', subtitle: '2/5 Remaining', progress: 2, total: 5, claimable: false, icon: 'spellcheck' },
];

const LEADERBOARD = [
  { rank: 4, name: 'Henrietta O\'Connell', handle: '@henrietta', followers: '12,241', points: '2,114,424', reward: 1000, avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA8Z_mrFp5J5GVUUrkrQoCK4z3SkrTqvgdASvYkIgUecs-7pj6LGSVukuHlvR-UFSNYO3nVSZer6Sj8ei0JwpQ6fiteLL4R9zIMdT1OzsFGUPRlU6R8ikjtLQSnWG8BqTKgHpl-7FVCXRPqP53WFOaGHk3Dp1S7q7nb3XZeobsLsZ_mdY8EMQIXX5MLGG2QKbDQDJ0vm5yqOIvDyyJ7Sk4eNlTPCBqdF78Eii_t8KB94CY157R9eIK3a_N5bZwRkWitEOsbfqwQ2yx7', isUser: false },
  { rank: 5, name: 'Darrel Bins', handle: '@darrel', followers: '12,241', points: '2,114,424', reward: 1000, avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDARq11LumI3EJVe0mth5GkjwV3tDVMQHWatJgfXKVOKtGU8Z_QBuopoaixfkWFbZ7j-cvb9hiOt2VmpM-JyCG-7iUG_eU_PgSslxDJD043eSKF4NSz_nsjJqM4yOdujHwLDc6sPCxvWI4NcvOGqg1vVLbxah7F5mu6HOsW1yhGEhF_0S_gsc8wj2-ubviBK-_7vYJZ-YCRHVN3Ehystq5CUOjhMKcUug_2TB53DeeljPxfy_qPDxlL2ZaM6i-PCiMLfwiXF1rAxzbt', isUser: false },
  { rank: 6, name: 'Sally Kovacek', handle: '@sally_k', followers: '12,241', points: '2,114,424', reward: 1000, avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDIE_9L4-IrSJLBpVpz_JHIuxuWnD92mVdU1QQajAsCq5sEOj6GZlezMQ9AasaD8kB9UmyIxGLnNGqf5MTjij7W4j-JRbfZeAAHLKDs8IPfuAAK_vLxGOxR7jW974u02TJw-TE9pL00Iu7UfLPrsMs9DJphLUlcwcsIJBuBVkSKLsaLBUj8lIE-L7-7WCkrX6cKn300-xN1KhSOca0tHVTufRpVBIkGj9sruZmjpd1Qle7MNn5yA_EwxUZzS2_ezuu5IDf38IAKpeGp', isUser: false },
  { rank: 7, name: 'Alex Mercer (You)', handle: '@alex_mercer', followers: '12,241', points: '2,114,424', reward: 1000, avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCmPO6gtncxJys_f7t923XxV68_f4D81qmdPF_C7NIX0UIoNQe_3H0QImPVRDRzI_DpAcCKrbfhbg_pY5d9wEivrHv3b-nC5ULQ3hl2hxQN2o6_-qLgHkCki3HoZycoWT-IZJsiLfOjK99cUNLDVx2AJ_JjjLQ3le2QUgNDv-aUg9ZcvHugIR0dXSWu6WqYPuh9pt3eMMTkAmXPzpFVHVycLy3BAWwFSt3DqtkY4Mpa_UNa-jsTktQQfN6FT1_vpiqbTEfypy-dQeKg', isUser: true },
  { rank: 8, name: 'Ada Leannon', handle: '@ada_lea', followers: '12,241', points: '2,114,424', reward: 1000, avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCQlnfOEibS18sDoCpGHIJ1dk85-_AoRNAE_sc0vORMDfSdWqhyFgaIpHSRjSkl3wjHPllCAS4dG2JDYh0-kg8DYFnctLD2SNYX9-x7qXd1D3WcEfDkp5WahnoK_4qmqD2jgKNQO-eQ9jIwFJCO9IWQ7vKZqdgx1CIxbJL2Eerki6SQjIQVqVZtYluOu8EzO2jlu_d0EXQStRrO98IVrGacAIFrOX0FaEK-7ow9-1xwk27HaUgpkfJo4lcrOVov8eIfvj7cp-XFxGhu', isUser: false },
];

const PODIUM = [
  { rank: 2, name: 'Amara Chen', xp: '50,000', avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBKFn6NDctkMavQ_a0AMrcyNAEXrRh_SLhMBeij2Eqw_xnzUNSqEhi6TIW8Q1poWdT31BoJTri5uEnd63x4tNxLl_g7Flc6Sh2gIbX1WMSv-jKAPV6ER6HNDC2d1mSV5bBtJgekVtmiY8decZz_Uc5aWJ79INxCIUjSrl3SBrdaln6xm7WVBQs8fR9Oi2yiHmLAP-Oph_wQ5lEV5Rmzf2tG8buB0qtv-M07YVkdcyI4zn4J2hyLKt0_kKiQZRMnqCvMgSALbsNE5d94' },
  { rank: 1, name: 'Jolie Joie', xp: '100,000', avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCOsp2VqrQO4Zxxo7yy2A5JdpZBA3qBQlvUZRj3n7C9Ws60ZCwHKKm7OeqbXfwkXtVeRkw5BbxT1_UnWnjHbNE-Zp9gyNO8qTqdJy_367_ime2SM7gaOJfds1Znse64Hu63Ip3deecl2PjMhuyVs4dnsF5UKfvpg3QXWp-QAx7yqCH2RFSV0rnkm6Q84HHWEbAUTKz5QtPv4OxDV7k6sqOwuWq6R8o2e0OEMTeTC7IcVd4WAFIoiLKsUdBj8ltKQrDu0KQ3voc5hky6' },
  { rank: 3, name: 'David Do', xp: '20,000', avatar: 'https://lh3.googleusercontent.com/aida-public/AB6AXuASQkQsruSlZnFNw0o03WISx12XdAYNJ7bPzswbNe6GZBxTIqA4Lh-h1V3p1TDyo6Ly_Npioc23-88Do4vzDZn5f4EvsLDSFCT3kNK4DxtcFsEV47lh8hiIYF1mcQ8zvodZHgo93VNV6YZQNDFjQHywPuqn79cziGJVYWwUYo6UMMRup_ClwMSIcQDOD-ofnfHnOrGar1i9lUnpvBwYkywBgbBZOqieKXCPp5luJumMKxLWBRz3daj-p9r5YxX7cq8xoLofNOBRifBw' },
];

interface Award {
  id: string;
  title: string;
  subtitle: string;
  unlocked: boolean;
  color: string;
  borderColor: string;
  image: string;
  achievements: string[]; // What user did to earn it (unlocked) or needs to do (locked)
  unlockedDate?: string;
}

const AWARDS: Award[] = [
  {
    id: 'scholar',
    title: 'The Scholar',
    subtitle: 'Level 5 Mastery',
    unlocked: true,
    color: 'primary',
    borderColor: 'border-primary-container',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDQrvNWU4M8whUbxyJZJJPat5AGs4avnnX_aCZ45qAjFRaw3CwxCe2IMy3RXKJCvAHER3RJQKWFyI6zvyySTulVM0y6YQH9DLwosKiarXHloHjPaniDVcgnYrc7DMAySXVnGgbiodt8njDoed9wKclM8PU02G9Uce26ZxwalRY2JIsRDGfaDRuCtFEgPa8BHq1NbImcQFQsj7LGCwpYJ0SvvOOrBAm4uNjpJMU6Tob3RR2VispRnoJ4xLtR_5eGNa3QHm6665MXGthf',
    achievements: [
      'Completed 5 scenario lessons',
      'Scored 80%+ on 3 quizzes',
      'Learned 100+ vocabulary words',
      'Finished Kopitiam & Family Gathering paths',
    ],
    unlockedDate: 'May 12, 2026',
  },
  {
    id: 'artisan',
    title: 'The Artisan',
    subtitle: '30 Perfect Days',
    unlocked: true,
    color: 'secondary',
    borderColor: 'border-secondary',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD-oNg9WHC4gKDHhMA5MmM80XurEu9W43d4RC3bZsImWqhu7d3ihpgc90bNKuELyHzRszT_i97W4_boETuciBcs3wS6Uhpf29N411yVccnr0oESEFY5IBkC8Gu6bDG90Bi1_sPO8RkcWS71ZNQxxErGXAHNZ5EZ1HLsVQwyvyFtJPO0QBMUjaUuBbYqijzeOQu5HBW_iWiTE90m0KXJv_nv4oiLwuVpV-hn-CnDkd5vWTALNwXovR3IfCYBfap1XspBT0xs5oQDGh-O',
    achievements: [
      'Maintained a 30-day learning streak',
      'Completed at least 1 activity every day',
      'Earned 500+ XP in a single week',
      'Never missed a daily quest for 30 days',
    ],
    unlockedDate: 'May 16, 2026',
  },
  {
    id: 'performer',
    title: 'The Performer',
    subtitle: 'Speak 1000 Words',
    unlocked: false,
    color: 'tertiary',
    borderColor: 'border-on-surface-variant/20',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAO43MiRm6McWi47-aoe_5V9nuRbwOT2dgAwpJn_e4F0gTGUJqwXZQae-Wh7-WUUrXrR7wKZPEJj6d0tlIt8KHvpZzXm4XjXo7KxB3tEBzS_tcDlztI9UR_uEVIRNG1yi6NnSkCVDNClJF5GFdi-IhRW8fkS-MPjDJAP40x8b41jCzPPJnEd0pqucA5HkSMbIw6aI-yV7B-bNZnQ_92CLGUyHHzIRxOvxkEFMN3waQrie6tbaV0ERixN-zGsKkTtVJZPKrpf9bFFOWg',
    achievements: [
      'Complete 10 roleplay conversations',
      'Speak 1,000 words in Cantonese via voice input',
      'Achieve "fluent" rating in 5 roleplay sessions',
      'Complete all Cafe Ordering missions',
    ],
  },
  {
    id: 'sage',
    title: 'The Sage',
    subtitle: 'Complete 365 Days',
    unlocked: false,
    color: 'primary-container',
    borderColor: 'border-on-surface-variant/20',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCNS8ATw3229J1gPf8LhtpGF94THf39Y7l-M03Th6ZEs_Nqp6AK_kwfq8UucRhCCybOCFA9sDxfYqmnMCs41POFWwdmRubJJQEYOfJl3K7TuvhYV58diNKKnZWWu2ieB-1is3lRrxA4BkjKYlfLcmGer9jq-M5IGN7Vew9gLmXwFxpeX1iN9iUooIdvo8ZPH-8XhH4Jk0-IKSB5kYyXgFto6PtJ6fHf7NDtHTYzX_kj0cVgLZJFOoPQfuzlyx8xJvnGkhbWdxZOU4we',
    achievements: [
      'Maintain a 365-day learning streak',
      'Complete all 8 learning path stages',
      'Earn 10,000+ total XP',
      'Generate 50+ podcasts or videos',
    ],
  },
];

export default function Streak() {
  const [activeTab, setActiveTab] = useState<'streak' | 'leaderboard'>('streak');

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary-container/30 relative">
      <Sidebar />
      <header className="flex items-center px-10 h-20 ml-64 w-[calc(100%-16rem)] sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10">
        <DashboardNavbarLinks />
      </header>

      <main className="ml-64 pt-8 px-10 pb-12 relative overflow-hidden">
        {/* Background */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <div className="absolute top-1/4 -right-1/4 w-[600px] h-[600px] bg-primary/5 rounded-full blur-[120px]" />
          <div className="absolute -bottom-1/4 -left-1/4 w-[600px] h-[600px] bg-secondary/5 rounded-full blur-[120px]" />
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#ffffff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
        </div>

        <div className="relative z-10 max-w-[1280px] mx-auto">
          {/* Back to Dashboard */}
          <div className="mb-6">
            <Link to="/dashboard" className="inline-flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors group">
              <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
              <span className="text-[12px] leading-[16px] tracking-[0.05em] font-bold uppercase">Back to Dashboard</span>
            </Link>
          </div>

          {/* Toggle Switch */}
          <div className="flex justify-center mb-10">
            <div className="bg-surface-container-high p-1.5 rounded-full flex gap-1">
              <button
                onClick={() => setActiveTab('streak')}
                className={`px-8 py-2.5 rounded-full text-sm font-bold transition-all ${
                  activeTab === 'streak'
                    ? 'bg-primary-container text-on-primary-container shadow-lg'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                🔥 Streak
              </button>
              <button
                onClick={() => setActiveTab('leaderboard')}
                className={`px-8 py-2.5 rounded-full text-sm font-bold transition-all ${
                  activeTab === 'leaderboard'
                    ? 'bg-primary-container text-on-primary-container shadow-lg'
                    : 'text-on-surface-variant hover:text-on-surface'
                }`}
              >
                🏆 Leaderboard
              </button>
            </div>
          </div>

          {activeTab === 'streak' ? <StreakView /> : <LeaderboardView />}
        </div>
      </main>
    </div>
  );
}

function StreakView() {
  return (
    <>
      {/* Top Banner */}
      <div className="flex justify-between items-end mb-10">
        <h3 className="font-headline text-[32px] leading-[40px] font-medium text-on-surface border-l-4 border-primary pl-6">
          Your Mastery Journey
        </h3>
        <div className="flex items-center gap-2 text-secondary">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>military_tech</span>
          <span className="text-[12px] leading-[16px] tracking-[0.05em] font-bold">GLOBAL RANK #1,284</span>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-6">
        {/* Left: Hero Streak */}
        <div className="col-span-12 lg:col-span-8">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-panel rounded-xl p-8 flex flex-col items-center shadow-[inset_0_0_10px_rgba(226,114,91,0.1)]">
            <div className="relative w-40 h-40 mb-6 flex items-center justify-center">
              <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl animate-pulse" />
              <motion.span
                className="text-[100px] leading-none relative z-10"
                animate={{
                  scale: [1, 1.08, 1.02, 1.06, 1],
                  rotate: [0, -3, 3, -2, 0],
                  filter: [
                    'drop-shadow(0 0 15px rgba(226,114,91,0.6))',
                    'drop-shadow(0 0 30px rgba(226,114,91,0.9))',
                    'drop-shadow(0 0 20px rgba(240,193,44,0.7))',
                    'drop-shadow(0 0 25px rgba(226,114,91,0.8))',
                    'drop-shadow(0 0 15px rgba(226,114,91,0.6))',
                  ],
                }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
              >🔥</motion.span>
              <motion.div
                className="absolute inset-0 rounded-full"
                animate={{ boxShadow: ['0 0 40px rgba(226,114,91,0.2)', '0 0 80px rgba(226,114,91,0.4)', '0 0 40px rgba(226,114,91,0.2)'] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
              />
            </div>
            <div className="text-center mb-10">
              <h4 className="font-headline text-[80px] leading-none text-on-surface font-bold">95</h4>
              <p className="text-[12px] leading-[16px] tracking-[0.2em] font-bold text-primary uppercase mt-2">DAY STREAK</p>
            </div>
            <div className="grid grid-cols-3 w-full gap-8 border-y border-outline-variant/20 py-8 mb-10">
              <div className="text-center">
                <p className="text-[12px] tracking-[0.05em] font-bold text-on-surface-variant mb-1">STARTED</p>
                <p className="text-[20px] leading-[28px] font-semibold text-on-surface">Nov 25, 2025</p>
              </div>
              <div className="text-center">
                <p className="text-[12px] tracking-[0.05em] font-bold text-on-surface-variant mb-1">RANK</p>
                <p className="text-[20px] leading-[28px] font-semibold text-tertiary">Top 50%</p>
              </div>
              <div className="text-center">
                <p className="text-[12px] tracking-[0.05em] font-bold text-on-surface-variant mb-1">MAX</p>
                <p className="text-[20px] leading-[28px] font-semibold text-on-surface">95</p>
              </div>
            </div>
            {/* Weekly */}
            <div className="w-full mb-10">
              <div className="flex justify-between items-center mb-6">
                <p className="text-[12px] tracking-[0.05em] font-bold text-on-surface-variant">THIS WEEK</p>
                <p className="text-[12px] tracking-[0.05em] font-bold text-primary">6/7 DAYS COMPLETED</p>
              </div>
              <div className="flex justify-between">
                {WEEK_DAYS.map((day, idx) => (
                  <div key={idx} className="flex flex-col items-center gap-2">
                    {day.done ? <span className="text-2xl">🔥</span> : <div className="w-7 h-7 border-2 border-dotted border-outline rounded-full" />}
                    <span className="text-[12px] tracking-[0.05em] font-bold text-on-surface-variant">{day.label}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* Milestone */}
            <div className="w-full bg-surface-container-low p-6 rounded-xl border border-outline-variant/10">
              <div className="flex justify-between items-center mb-4">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>workspace_premium</span>
                  <span className="text-[20px] leading-[28px] font-semibold text-on-surface">100 Day Milestone</span>
                </div>
                <span className="text-[12px] tracking-[0.05em] font-bold text-on-surface-variant">80% JOURNEY</span>
              </div>
              <div className="h-3 w-full bg-surface-variant rounded-full overflow-hidden mb-6">
                <motion.div initial={{ width: 0 }} animate={{ width: '80%' }} transition={{ duration: 1.2, ease: 'easeOut' }} className="h-full bg-primary-container rounded-full" />
              </div>
              <div className="flex justify-between">
                <div className="flex flex-col items-center gap-1 opacity-60"><span className="text-lg">🔥</span><span className="text-[12px] font-bold">60</span></div>
                <div className="flex flex-col items-center gap-1 opacity-60"><span className="text-lg">🔥</span><span className="text-[12px] font-bold">80</span></div>
                <div className="flex flex-col items-center gap-1 scale-125 text-primary"><span className="text-lg">🔥</span><span className="text-[12px] font-bold">100</span></div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Right: Daily Quests */}
        <div className="col-span-12 lg:col-span-4 flex flex-col gap-6">
          <div className="flex justify-between items-center mb-2">
            <h4 className="text-[20px] leading-[28px] font-semibold text-on-surface">Daily Quests</h4>
            <div className="flex items-center gap-2 text-on-surface-variant bg-surface-container px-3 py-1 rounded-full border border-outline-variant/20">
              <span className="material-symbols-outlined text-sm">schedule</span>
              <span className="text-[12px] tracking-[0.05em] font-bold">3 hours</span>
            </div>
          </div>
          {QUESTS.map((quest, idx) => (
            <QuestCard key={quest.id} quest={quest} delay={0.2 + idx * 0.1} />
          ))}
          <LockedQuestCard />
        </div>
      </div>

      {/* Personal Records */}
      <section className="mt-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-headline text-[28px] leading-[36px] font-medium text-on-surface">Personal Records</h2>
          <button className="text-primary text-[11px] font-bold uppercase tracking-widest hover:underline transition-all">View All History</button>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="glass-panel rounded-xl p-5 relative group hover:bg-surface-container-high transition-colors cursor-pointer">
            <span className="material-symbols-outlined text-tertiary mb-3 text-[28px]">military_tech</span>
            <div className="font-headline text-[24px] text-on-surface group-hover:text-primary transition-colors">#14</div>
            <div className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider opacity-70">Highest League</div>
          </div>
          <div className="glass-panel rounded-xl p-5 relative group hover:bg-surface-container-high transition-colors cursor-pointer">
            <span className="material-symbols-outlined text-secondary mb-3 text-[28px]">verified</span>
            <div className="font-headline text-[24px] text-on-surface group-hover:text-primary transition-colors">33</div>
            <div className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider opacity-70">Perfect Lessons</div>
          </div>
          <div className="glass-panel rounded-xl p-5 relative group hover:bg-surface-container-high transition-colors cursor-pointer">
            <span className="material-symbols-outlined text-primary-container mb-3 text-[28px]">bolt</span>
            <div className="font-headline text-[24px] text-on-surface group-hover:text-primary transition-colors">1,026</div>
            <div className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider opacity-70">Most XP</div>
          </div>
          <div className="glass-panel rounded-xl p-5 relative group hover:bg-surface-container-high transition-colors cursor-pointer">
            <span className="material-symbols-outlined text-tertiary mb-3 text-[28px]">timeline</span>
            <div className="font-headline text-[24px] text-on-surface group-hover:text-primary transition-colors">43</div>
            <div className="text-[11px] font-bold text-on-surface-variant uppercase tracking-wider opacity-70">Longest Streak</div>
          </div>
        </div>
      </section>

      {/* Heritage Awards Gallery */}
      <section className="mt-8 pb-10">
        <div className="flex justify-between items-center mb-6">
          <h2 className="font-headline text-[28px] leading-[36px] font-medium text-on-surface">Heritage Awards Gallery</h2>
          <span className="bg-surface-container px-3 py-1 rounded-full text-[10px] text-on-surface-variant border border-white/5 font-bold uppercase tracking-widest">2 / 12 UNLOCKED</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {AWARDS.map((award) => (
            <AwardCard key={award.id} award={award} />
          ))}
        </div>
      </section>
    </>
  );
}

function AwardCard({ award }: { award: Award }) {
  const [showModal, setShowModal] = useState(false);

  return (
    <>
      <div
        onClick={() => setShowModal(true)}
        className={`flex flex-col items-center gap-4 glass-panel p-6 rounded-2xl transition-all cursor-pointer ${
          award.unlocked
            ? `border-${award.color}/20 hover:border-${award.color}/40 hover:scale-[1.02]`
            : 'opacity-40 hover:opacity-60'
        }`}
      >
        <div className="relative">
          <div className={`w-28 h-28 rounded-full ${award.borderColor} border-2 p-1.5 bg-surface-container-lowest shadow-2xl ${!award.unlocked ? 'grayscale' : ''}`}>
            <div className={`w-full h-full rounded-full overflow-hidden border ${award.unlocked ? `border-${award.color}/30` : 'border-on-surface-variant/10'}`}>
              <img alt={`${award.title} Badge`} className="w-full h-full object-cover" src={award.image} />
            </div>
          </div>
          <div className={`absolute -bottom-1 -right-1 rounded-full w-7 h-7 flex items-center justify-center border-4 border-surface-container shadow-lg ${
            award.unlocked
              ? `bg-${award.color} text-on-${award.color}-container`
              : 'bg-surface-container-highest text-on-surface-variant'
          }`}>
            <span className="material-symbols-outlined text-[14px]" style={award.unlocked ? { fontVariationSettings: "'FILL' 1" } : undefined}>
              {award.unlocked ? 'check' : 'lock'}
            </span>
          </div>
        </div>
        <div className="text-center">
          <div className={`font-headline text-[18px] ${award.unlocked ? 'text-on-surface' : 'text-on-surface-variant'}`}>{award.title}</div>
          <div className={`text-[11px] font-bold uppercase tracking-widest mt-1 ${
            award.unlocked ? `text-${award.color}` : 'text-on-surface-variant/50'
          }`}>{award.subtitle}</div>
        </div>
      </div>

      {/* Award Detail Modal */}
      <AnimatePresence>
        {showModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel rounded-2xl max-w-md w-full border border-white/10 shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header with badge */}
              <div className={`p-8 text-center border-b border-white/5 ${
                award.unlocked
                  ? 'bg-gradient-to-br from-primary-container/20 via-surface to-secondary/10'
                  : 'bg-gradient-to-br from-surface-container to-surface'
              }`}>
                <div className={`w-24 h-24 mx-auto mb-4 rounded-full border-2 p-1 ${award.unlocked ? award.borderColor : 'border-on-surface-variant/20'} ${!award.unlocked ? 'grayscale' : ''}`}>
                  <img src={award.image} alt={award.title} className="w-full h-full rounded-full object-cover" />
                </div>
                <h3 className="font-headline text-2xl text-on-surface mb-1">{award.title}</h3>
                <p className={`text-sm font-bold ${award.unlocked ? `text-${award.color}` : 'text-on-surface-variant'}`}>
                  {award.subtitle}
                </p>
                {award.unlocked && award.unlockedDate && (
                  <p className="text-xs text-on-surface-variant mt-2">Unlocked on {award.unlockedDate}</p>
                )}
              </div>

              {/* Achievement list */}
              <div className="p-6">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-4">
                  {award.unlocked ? '✅ What you achieved' : '🎯 Requirements to unlock'}
                </h4>
                <ul className="space-y-3">
                  {award.achievements.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                        award.unlocked
                          ? 'bg-tertiary/20'
                          : 'bg-surface-container border border-outline-variant/30'
                      }`}>
                        {award.unlocked ? (
                          <svg className="w-3 h-3 text-tertiary" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                          </svg>
                        ) : (
                          <span className="text-[10px] text-on-surface-variant font-bold">{idx + 1}</span>
                        )}
                      </div>
                      <span className={`text-sm leading-relaxed ${award.unlocked ? 'text-on-surface' : 'text-on-surface-variant'}`}>
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>

                {!award.unlocked && (
                  <div className="mt-6 p-4 rounded-xl bg-primary/5 border border-primary/10">
                    <p className="text-xs text-on-surface-variant text-center">
                      Keep learning to unlock this award! Complete the requirements above to earn the <span className="font-bold text-primary">{award.title}</span> badge.
                    </p>
                  </div>
                )}
              </div>

              {/* Close button */}
              <div className="px-6 pb-6">
                <button
                  onClick={() => setShowModal(false)}
                  className="w-full py-3 border border-outline-variant/30 text-on-surface-variant rounded-xl font-bold text-sm hover:bg-white/5 transition-all"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function LeaderboardView() {
  return (
    <>
      {/* Title */}
      <div className="flex justify-between items-end mb-10">
        <h3 className="font-headline text-[32px] leading-[40px] font-medium text-on-surface border-l-4 border-secondary pl-6">
          Leaderboard
        </h3>
        <div className="flex items-center gap-2 text-secondary">
          <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>emoji_events</span>
          <span className="text-[12px] leading-[16px] tracking-[0.05em] font-bold">MONTHLY RANKINGS</span>
        </div>
      </div>

      {/* Podium */}
      <section className="grid grid-cols-3 gap-6 items-end max-w-5xl mx-auto mb-16 relative">
        {PODIUM.map((p) => {
          const isFirst = p.rank === 1;
          return (
            <div key={p.rank} className={`flex flex-col items-center ${isFirst ? 'z-10' : ''}`}>
              <div className={`mb-4 relative ${isFirst ? 'scale-110 mb-6' : ''}`}>
                <div className={`${isFirst ? 'w-32 h-32 rounded-3xl border-4 border-secondary' : 'w-24 h-24 rounded-2xl border-2 border-outline-variant'} overflow-hidden shadow-[inset_0_0_15px_rgba(226,114,91,0.1)] ${p.rank === 2 ? 'rotate-[-3deg]' : p.rank === 3 ? 'rotate-[3deg]' : ''}`}>
                  <img className="w-full h-full object-cover" src={p.avatar} alt={p.name} />
                </div>
                <div className={`absolute ${isFirst ? '-top-4 -right-4 w-12 h-12 bg-secondary text-on-secondary text-xl' : '-bottom-2 ' + (p.rank === 2 ? '-right-2' : '-left-2') + ' w-8 h-8 bg-surface-container-highest border border-outline-variant text-sm'} rounded-${isFirst ? 'full' : 'lg'} flex items-center justify-center font-headline font-bold shadow-xl`}>
                  {p.rank}
                </div>
              </div>
              <h3 className={`${isFirst ? 'font-headline text-3xl' : 'text-[20px] leading-[28px] font-semibold'} text-on-surface mb-1`}>{p.name}</h3>
              <div className="glass-panel w-full pt-10 pb-8 px-6 rounded-t-3xl text-center" style={{ background: 'linear-gradient(180deg, rgba(226,114,91,0.1) 0%, rgba(17,19,22,0) 100%)' }}>
                {isFirst && <div className="absolute top-0 left-0 w-full h-1 bg-secondary shadow-[0_0_20px_rgba(240,193,44,0.5)]" />}
                <span className="material-symbols-outlined text-outline-variant block mb-2" style={isFirst ? { fontVariationSettings: "'FILL' 1", color: '#f0c12c', fontSize: '32px' } : {}}>emoji_events</span>
                <p className="text-[12px] tracking-[0.05em] font-bold text-on-surface-variant uppercase mb-4">{isFirst ? 'Mastering Heritage Dialect' : 'Earn 2,000 points'}</p>
                <div className="flex items-center justify-center gap-2 text-secondary">
                  <span className="material-symbols-outlined" style={{ fontVariationSettings: "'FILL' 1" }}>diamond</span>
                  <span className={`font-headline ${isFirst ? 'text-5xl' : 'text-2xl'}`}>{p.xp}</span>
                </div>
                <p className="text-[12px] tracking-[0.05em] font-bold text-on-surface-variant mt-1">XP Prize</p>
                {isFirst && (
                  <div className="inline-flex items-center gap-2 bg-surface-container-highest px-4 py-2 rounded-full border border-outline-variant/30 mt-4">
                    <span className="material-symbols-outlined text-sm">schedule</span>
                    <span className="text-[12px] tracking-[0.05em] font-bold">Ends in: 10d 23h 59m</span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </section>

      {/* User Status Banner */}
      <div className="w-full max-w-5xl mx-auto mb-12 bg-primary-container/10 border border-primary-container/20 py-4 px-8 rounded-2xl flex items-center justify-between">
        <div className="flex items-center gap-4">
          <span className="material-symbols-outlined text-primary-container">stars</span>
          <p className="text-on-surface-variant">You earned <span className="text-primary font-bold">500 XP</span> today and ranked out of <span className="text-on-surface font-semibold">23,141 users</span>. Keep going!</p>
        </div>
        <button className="text-[12px] tracking-[0.05em] font-bold text-primary uppercase hover:underline transition-all">View Analytics</button>
      </div>

      {/* Leaderboard Table */}
      <div className="max-w-5xl mx-auto bg-surface-container-low rounded-3xl overflow-hidden border border-outline-variant/10">
        <div className="grid grid-cols-[80px_1fr_150px_150px_150px] px-8 py-4 border-b border-outline-variant/10 text-[12px] tracking-[0.05em] font-bold text-on-surface-variant uppercase">
          <span>Rank</span><span>Learner</span><span className="text-right">Followers</span><span className="text-right">Points</span><span className="text-right">Reward</span>
        </div>
        {LEADERBOARD.map((user) => (
          <div key={user.rank} className={`grid grid-cols-[80px_1fr_150px_150px_150px] items-center px-8 py-5 border-b border-outline-variant/5 transition-colors ${user.isUser ? 'bg-primary-container relative' : 'hover:bg-surface-container'}`}>
            {user.isUser && <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-on-primary-container" />}
            <span className={`font-headline text-2xl ${user.isUser ? 'text-on-primary font-bold text-3xl' : 'text-on-surface-variant'}`}>{user.rank}</span>
            <div className="flex items-center gap-4">
              <img alt={user.name} className={`${user.isUser ? 'w-12 h-12 border-2 border-white/20' : 'w-10 h-10 border border-outline-variant/20'} rounded-full object-cover`} src={user.avatar} />
              <div>
                <p className={`text-sm font-semibold ${user.isUser ? 'text-on-primary' : 'text-on-surface'}`}>{user.name}</p>
                <p className={`text-xs ${user.isUser ? 'text-on-primary-container/80' : 'text-on-surface-variant'}`}>{user.handle}</p>
              </div>
            </div>
            <span className={`text-right ${user.isUser ? 'text-on-primary font-bold' : 'text-on-surface'}`}>{user.followers}</span>
            <span className={`text-right font-semibold ${user.isUser ? 'text-on-primary font-bold' : 'text-on-surface'}`}>{user.points}</span>
            <div className="flex justify-end">
              <div className={`${user.isUser ? 'bg-white/20 backdrop-blur-sm px-4 py-1.5' : 'bg-secondary/10 px-3 py-1'} rounded-full flex items-center gap-1`}>
                <span className={`material-symbols-outlined text-[14px] ${user.isUser ? 'text-white' : 'text-secondary'}`} style={{ fontVariationSettings: "'FILL' 1" }}>diamond</span>
                <span className={`text-[12px] font-bold ${user.isUser ? 'text-white' : 'text-secondary'}`}>{user.reward}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}


/** Quest card with glow effects and claim animation */
function QuestCard({ quest, delay }: { quest: typeof QUESTS[0]; delay: number }) {
  const [claimed, setClaimed] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  function handleClaim() {
    setClaimed(true);
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2000);
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay }}
      className={`glass-panel rounded-xl p-6 relative overflow-hidden ${quest.claimable && !claimed ? 'border-l-4 border-l-secondary' : !quest.claimable ? 'opacity-60' : 'border-l-4 border-l-tertiary'}`}
    >
      {/* Glow effect for claimable quests */}
      {quest.claimable && !claimed && (
        <motion.div
          className="absolute inset-0 pointer-events-none"
          animate={{ boxShadow: ['inset 0 0 0px rgba(240,193,44,0)', 'inset 0 0 20px rgba(240,193,44,0.1)', 'inset 0 0 0px rgba(240,193,44,0)'] }}
          transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        />
      )}

      <div className="flex justify-between items-start mb-4 relative z-10">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 ${quest.claimable ? 'bg-secondary/20' : 'bg-surface-variant'} flex items-center justify-center rounded-lg`}>
            <motion.span
              className={`material-symbols-outlined ${quest.claimable ? 'text-secondary' : 'text-outline'}`}
              style={quest.claimable ? { fontVariationSettings: "'FILL' 1" } : {}}
              animate={quest.claimable && !claimed ? { filter: ['drop-shadow(0 0 2px rgba(240,193,44,0.3))', 'drop-shadow(0 0 8px rgba(240,193,44,0.7))', 'drop-shadow(0 0 2px rgba(240,193,44,0.3))'] } : {}}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
            >{quest.icon}</motion.span>
          </div>
          <div>
            <p className="text-[18px] leading-[26px] font-semibold text-on-surface">{quest.title}</p>
            <p className="text-[12px] tracking-[0.05em] font-bold text-on-surface-variant">{quest.subtitle}</p>
          </div>
        </div>
      </div>
      <div className="mb-4 relative z-10">
        <div className="flex justify-between text-[12px] tracking-[0.05em] font-bold mb-2">
          <span>Progress</span>
          <span className={quest.claimable ? 'text-secondary' : 'text-on-surface-variant'}>{quest.progress} / {quest.total}</span>
        </div>
        <div className="h-2 w-full bg-surface-variant rounded-full overflow-hidden">
          <div className={`h-full rounded-full ${quest.claimable ? 'bg-secondary-container' : 'bg-tertiary-container'}`} style={{ width: `${(quest.progress / quest.total) * 100}%` }} />
        </div>
      </div>
      {quest.claimable && !claimed && (
        <motion.button
          onClick={handleClaim}
          whileTap={{ scale: 0.95 }}
          className="w-full py-2.5 bg-secondary text-on-secondary font-bold rounded-lg hover:opacity-90 transition-opacity text-sm relative z-10 overflow-hidden"
        >
          CLAIM REWARD
        </motion.button>
      )}
      {claimed && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full py-2.5 bg-tertiary/20 text-tertiary font-bold rounded-lg text-sm text-center flex items-center justify-center gap-2"
        >
          <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
          Claimed! +25 XP
        </motion.div>
      )}

      {/* Confetti animation on claim */}
      <AnimatePresence>
        {showConfetti && (
          <>
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full z-20"
                style={{ backgroundColor: i % 2 === 0 ? '#f0c12c' : '#59de9b', left: '50%', top: '50%' }}
                initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                animate={{ x: (Math.random() - 0.5) * 200, y: (Math.random() - 0.5) * 150, opacity: 0, scale: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8, ease: 'easeOut' }}
              />
            ))}
          </>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/** Locked quest card with live countdown */
function LockedQuestCard() {
  const [timeLeft, setTimeLeft] = useState('');

  useEffect(() => {
    function updateCountdown() {
      const now = new Date();
      const tomorrow = new Date(now);
      tomorrow.setHours(24, 0, 0, 0);
      const diff = tomorrow.getTime() - now.getTime();
      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);
      setTimeLeft(`${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`);
    }
    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="glass-panel rounded-xl p-8 border-dashed border-2 border-outline-variant/30 flex flex-col items-center justify-center text-center">
      <div className="w-12 h-12 bg-surface-container-high rounded-full flex items-center justify-center mb-4">
        <span className="material-symbols-outlined text-outline">lock</span>
      </div>
      <p className="text-[16px] leading-[24px] text-on-surface-variant">More quests unlock soon</p>
      <div className="mt-3 flex items-center gap-2 bg-surface-container px-4 py-2 rounded-full border border-outline-variant/20">
        <span className="material-symbols-outlined text-primary text-[16px]">timer</span>
        <span className="text-[14px] font-bold text-on-surface font-mono tracking-wider">{timeLeft}</span>
      </div>
    </div>
  );
}
