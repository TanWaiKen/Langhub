/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import {
  Search,
  ChevronDown,
  Star,
  Briefcase,
  Home,
  Library,
  GraduationCap,
  History,
  Bot,
  Sparkles
} from 'lucide-react';
import { Link } from 'react-router-dom';
import DashboardNavbarLinks from './DashboardNavbarLinks';
import Sidebar from './Sidebar';

const TUTORS = [
  {
    id: 1,
    name: 'Amira Al-Farsi',
    rating: 4.9,
    reviews: 128,
    dialects: 'Levantine Arabic • Archaic Yemeni',
    description: 'Specializing in preserving the rhythmic nuances of mountain dialects and pre-modern poetic structures.',
    exp: '8 Years Exp.',
    price: 45,
    tag: 'Authentic',
    tagColor: 'bg-tertiary/10 text-tertiary border-tertiary/20',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA_tAq-PZW42UEzCnAq4QdwHyTmuTfO3dgJ3rMFtd_vTVPwFjHwlHtTtF3tbsybDlk4DWQ-0JUNKwLx-2OomUy5ZMCnu6uHOXP5Il-k48CHIptHqW5arDYgi6nWgZa8p3BpYgVpFpq2qKM-g7GKyz0g_yXK-CJFQ5eyiQ_GeR_UFE7drOtpqh95xE8FznWoARg3X0BWDZ5CTSVuKfD76v7MBL1tnN_f04XHBMdYzccE9o9U5JDJbri-nDYvsmmxsPYfM6K2StaYDYwc'
  },
  {
    id: 2,
    name: 'Prof. Chen Wei',
    rating: 5.0,
    reviews: 242,
    dialects: 'Classical Mandarin • Hokkien',
    description: 'Linguistics professor emeritus focused on the tonal evolution of coastal Chinese dialects and trade language history.',
    exp: '30 Years Exp.',
    price: 65,
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB2lw7pWMPNGtlF5kZFJZ_xo3Sa6uznr-ghgqlPh8YcpLfGecdy--MSSxzMBWy6puAB-mrbnXGNK2Dxxtj7HurxZHuhMr9B-C5i9dwFkkpRJY0ZpN_U88nUix-BkfaYewN8U09qxoTf4aQcoCpUPHIMUa_DuKo4eyMJRQOyJNGA9Rgoi-M_9MpvpDxRkuKJ9FfPruvl7odCWER53yuP-0K9yZ8V4ruMM6n87js0I-TWdCZpx-neGYvZFuAj7FMnPn0LFh1fpvqIidQw'
  },
  {
    id: 3,
    name: 'Zahara Mbeki',
    rating: 4.8,
    reviews: 89,
    dialects: 'isiXhosa • Zulu Colloquial',
    description: 'Urban anthropologist teaching the intersection of traditional Bantu languages and modern South African slang.',
    exp: '5 Years Exp.',
    price: 38,
    tag: 'Trending',
    tagColor: 'bg-secondary/10 text-secondary border-secondary/20',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCDmAevdZA-ELFMFLO3ImZ66GmsdL2As4GV1q_0olwx5szElthEPF8a3IhucH4NpyT5hp-9885vZq6oinOJ5RG0vMNp2QRsWMUYjMRcqDWHLprS--gKb9S2sQjYtuz_r4rsD7CwgMofhhQwWldRveVfJJt1W7_ICg_JHgZBIWkAD4gqaHRwUpKlLvw8TMgtVbRsd7S_JIqTDSTHNeRcpr2dWUTEQBv055EW3bj0O439sh5lTeoa9ngOM7v8Se4U7f1SoA6y4KAayvti'
  }
];

export default function Tutors() {
  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary/30 relative">
      <Sidebar />

      {/* TopNavBar */}
      <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-16 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10 shadow-sm flex items-center px-10 gap-6 z-40">
        <DashboardNavbarLinks />
      </header>

      {/* Main Content */}
      <main className="ml-64 pt-24 pb-24 px-10 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Search & Filter Section */}
          <section className="mb-16 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-10"
            >
              <h1 className="font-headline text-4xl md:text-6xl text-primary mb-4 leading-tight italic">Connect with <span className="not-italic">Heritage</span></h1>
              <p className="text-lg text-on-surface-variant max-w-2xl mx-auto font-body">Master rare dialects and cultural nuances with native speakers who preserve history through conversation.</p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-panel p-6 rounded-2xl max-w-4xl mx-auto border-white/5 shadow-2xl relative overflow-hidden"
            >
              {/* Lattice pattern detail */}
              <div className="absolute top-0 right-0 w-32 h-32 opacity-5 pointer-events-none"
                style={{ backgroundImage: 'radial-gradient(circle at center, #ffb4a5 1px, transparent 1px)', backgroundSize: '8px 8px' }} />

              <div className="relative mb-6">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-primary" size={20} />
                <input
                  className="w-full bg-surface-container-lowest border-0 border-b-2 border-outline-variant py-4 pl-12 pr-4 focus:border-secondary focus:ring-0 transition-all font-body text-on-surface placeholder:text-on-surface-variant/30 rounded-t-lg"
                  placeholder="Search by language, dialect, or keyword..."
                  type="text"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <span className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mr-2">Filters:</span>
                <FilterBtn label="Dialect" />
                <FilterBtn label="Specialty" />
                <FilterBtn label="Price" />
                <FilterBtn label="Availability" />
                <div className="ml-auto">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-secondary">124 tutors found</span>
                </div>
              </div>
            </motion.div>
          </section>

          {/* AI Tutor - Free Alternative */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="mb-16"
          >
            <Link to="/tutors/roleplay" className="block">
              <div className="relative overflow-hidden rounded-2xl glass-panel border border-primary/30 hover:border-primary/60 shadow-xl hover:shadow-2xl hover:shadow-primary/10 transition-all duration-300 group">
                <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#ffb4a5 1px, transparent 1px)', backgroundSize: '16px 16px' }} />
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 p-8 md:p-12">
                  <div className="flex-shrink-0 w-20 h-20 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Bot size={40} className="text-primary" />
                  </div>
                  <div className="flex-1 text-center md:text-left">
                    <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                      <h2 className="font-headline text-2xl md:text-3xl text-on-surface">AI Roleplay Tutor</h2>
                      <span className="px-3 py-1 rounded-full bg-secondary/10 text-secondary border border-secondary/20 text-[10px] font-bold uppercase tracking-widest">Free</span>
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-3">Cantonese • Voice-Driven • Gamified</p>
                    <p className="text-sm text-on-surface-variant font-body leading-relaxed max-w-2xl">
                      Practice spoken Cantonese with an AI Cafe Waiter. Complete real-world missions like ordering food and drinks — no booking required, available 24/7.
                    </p>
                  </div>
                  <div className="flex-shrink-0 flex items-center gap-2 text-primary group-hover:translate-x-1 transition-transform">
                    <Sparkles size={20} />
                    <span className="font-bold text-sm uppercase tracking-widest">Start Now</span>
                  </div>
                </div>
              </div>
            </Link>
          </motion.section>

          {/* Tutor Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {TUTORS.map((tutor, idx) => (
              <TutorCard key={tutor.id} tutor={tutor} idx={idx} />
            ))}
            {/* Example extra cards for layout density as per request visuals */}
            <TutorCard key={4} tutor={{ ...TUTORS[0], id: 4, name: 'Lucas Moretti', dialects: 'Venetian • Medieval Italian', price: 52, image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuACU4c0wyhLyHn6SJcQdpDsySc7Z8SiAggHLsL4iLY0DwJEr0QuT5pamEODZaZdqh_yo5lwadyDgnnZYtELkZVG3jXzWLBjq6T9K2xSNAyz1UhHZ6DkXgrSnap30rhqLDKqBQjMh-a9cChA_YL3K_Ers_tALUl7_C4cau0eCjcp8VtoAhiAPBhlTKdBtU8KJuhZo6UKKDQMxgs0WlafRFYwVXfiwguP3ZHeLekq02dv9IjpuSm6tzGf5WhouGqAspVyqhSASQuA_Vkz' }} idx={3} />
            <TutorCard key={5} tutor={{ ...TUTORS[1], id: 5, name: 'Sanae Tanaka', dialects: 'Kyoto Dialect (Kyo-kotoba)', price: 58, image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB5wcGSuc3RtJvlvmWvsA5yUIR9RckP94aaQtM4sGuOoGRBhvUpORpfmENqqP6RgqDubOh0mU0CuOG6a_nQM4s47rHvmK51bi84zFoctIw6Hgsx5sLZk0TVQRWbSz93ueNecHPo6V7AHnKJFGyNDCi5RTyvSpKwOsWGNMTWHJdNXBjqmHXVpZ0WUau0diUGA2JZI3jk8DCl0hrsIHQmB-j51HqEvHbgNpiyD16mZ6R96WnMlXHCz9Tt7BzICYZI-0BamYiYbbv_WG-U' }} idx={4} />
            <TutorCard key={6} tutor={{ ...TUTORS[2], id: 6, name: 'Liam O\'Connor', dialects: 'Scottish Gaelic • Hebridean Dialect', price: 40, image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCnD7ML_BQhAx1NmwhlPboXjXZl_wtMDwbuIxilOVvZHlD4X68k4vMxPzhuRoNw9TWfNidh7p3980QJIb2rhs2aSYr4mqKi-RSTfawwpvhCWR0TeVPGOn0lmQ6264b1bqcK4pSNLd1a_4ym6jevYJYUUREt8CDNmkh2AaLjRYxjzMo15QSewyzDrlJpisSutqDXHGYf0Xs1eninVmbiA8ZQ6Cvcpkih4Gro1-WeG4Gzd6-czascmGMjJhpsMl1CTVZBKXaFcyuPAGPt' }} idx={5} />
          </section>

          {/* Community CTA Section */}
          <motion.section
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="mt-24"
          >
            <div className="relative overflow-hidden rounded-2xl glass-panel p-12 md:p-20 text-center border-white/10 shadow-3xl">
              <div className="absolute inset-0 opacity-5 pointer-events-none" style={{ backgroundImage: 'radial-gradient(#ffb4a5 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
              <div className="relative z-10 max-w-3xl mx-auto">
                <h2 className="font-headline text-4xl md:text-5xl text-primary mb-6 italic">Are you a <span className="not-italic">native speaker?</span></h2>
                <p className="text-lg text-on-surface-variant mb-10 font-body">
                  Join our mission to document and revitalize the world's most unique linguistic treasures. Share your heritage, set your own rates, and connect with global learners.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <button className="px-10 py-4 bg-primary text-surface font-bold rounded-full hover:shadow-lg hover:shadow-primary/20 active:scale-95 transition-all">Apply to Teach</button>
                  <button className="px-10 py-4 border border-outline text-on-surface font-bold rounded-full hover:bg-white/5 transition-all">Learn More</button>
                </div>
              </div>
            </div>
          </motion.section>
        </div>
      </main>

      {/* Mobile Nav (simplified) */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center pt-2 pb-6 px-4 bg-surface/80 backdrop-blur-xl border-t border-white/5 z-50">
        <MobileNavItem icon={<Home size={20} />} label="Home" to="/" />
        <MobileNavItem icon={<History size={20} />} label="Scenarios" to="/scenario" />
        <MobileNavItem icon={<Library size={20} />} label="Culture" to="/culture" />
        <MobileNavItem icon={<GraduationCap size={20} />} label="Tutors" to="/tutors" active />
      </nav>
    </div>
  );
}

// @ts-ignore - Helper function may be used in future
function NavItem({ icon, label, to, active = false }: { icon: any, label: string, to: string, active?: boolean }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-4 py-3 px-4 rounded-lg transition-all duration-300 active:scale-95 group ${active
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

function FilterBtn({ label }: { label: string }) {
  return (
    <button className="px-4 py-2 rounded-full border border-outline-variant/30 bg-surface-container text-on-surface-variant font-bold text-[10px] uppercase tracking-widest hover:border-primary/50 transition-colors flex items-center gap-2">
      {label} <ChevronDown size={14} />
    </button>
  );
}

function TutorCard({ tutor, idx }: { tutor: any, idx: number, key?: any }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.1 }}
      className="glass-panel rounded-2xl overflow-hidden group shadow-lg border-white/5 hover:border-primary/20 transition-all duration-300"
    >
      <div className="relative h-56 overflow-hidden">
        <img
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          src={tutor.image}
          alt={tutor.name}
        />
        {tutor.tag && (
          <div className={`absolute top-4 right-4 ${tutor.tagColor} px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border backdrop-blur-md`}>
            {tutor.tag}
          </div>
        )}
      </div>
      <div className="p-8">
        <div className="flex justify-between items-start mb-2">
          <h3 className="font-headline text-2xl text-on-surface">{tutor.name}</h3>
          <div className="flex items-center gap-1 text-secondary">
            <Star size={14} fill="currentColor" />
            <span className="text-xs font-bold">{tutor.rating} ({tutor.reviews})</span>
          </div>
        </div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-4">{tutor.dialects}</p>
        <p className="text-sm text-on-surface-variant mb-8 line-clamp-2 leading-relaxed font-body">{tutor.description}</p>

        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2 text-on-surface-variant">
            <Briefcase size={16} />
            <span className="text-[10px] font-bold uppercase tracking-widest">{tutor.exp}</span>
          </div>
          <div className="text-on-surface font-headline text-2xl font-bold italic">
            ${tutor.price}<span className="text-xs text-on-surface-variant font-body not-italic font-normal">/hr</span>
          </div>
        </div>
        <button className="w-full py-4 bg-primary text-surface font-bold rounded-xl hover:shadow-lg hover:shadow-primary/20 active:scale-[0.98] transition-all">Book Session</button>
      </div>
    </motion.div>
  );
}
