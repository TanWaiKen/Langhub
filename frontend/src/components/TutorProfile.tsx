/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  Star,
  Briefcase,
  MapPin,
  Clock,
  MessageCircle,
  Calendar,
  ExternalLink
} from 'lucide-react';
import Sidebar from './Sidebar';
import DashboardNavbarLinks from './DashboardNavbarLinks';

const TUTOR_PROFILES: Record<number, {
  id: number;
  name: string;
  rating: number;
  reviews: number;
  dialects: string;
  description: string;
  exp: string;
  price: number;
  tag?: string;
  tagColor?: string;
  image: string;
  bio: string;
  location: string;
  availability: string;
  languages: string[];
  specialties: string[];
  linkedIn?: string;
}> = {
  1: {
    id: 1,
    name: 'Tan Wai Ken',
    rating: 4.9,
    reviews: 128,
    dialects: 'Cantonese • Hokkien',
    description: 'Native Cantonese speaker from Ipoh specializing in conversational Cantonese and Hokkien for everyday Malaysian contexts.',
    exp: '8 Years Exp.',
    price: 45,
    tag: 'Authentic',
    tagColor: 'bg-tertiary/10 text-tertiary border-tertiary/20',
    image: '/tutors/tan-wai-ken.jpg',
    bio: 'Passionate about preserving Chinese dialects in Malaysia. Specializes in teaching conversational Cantonese and Hokkien with a focus on real-world usage — from kopitiam ordering to family conversations. Believes language is the bridge to cultural heritage.',
    location: 'Ipoh, Perak, Malaysia',
    availability: 'Mon–Fri, 6PM–10PM • Weekends flexible',
    languages: ['Cantonese', 'Hokkien', 'Mandarin', 'English', 'Malay'],
    specialties: ['Conversational Cantonese', 'Hokkien for beginners', 'Malaysian Chinese slang', 'Heritage language preservation'],
    linkedIn: 'https://www.linkedin.com/in/tan-wai-ken-92005b266/'
  },
  2: {
    id: 2,
    name: 'Tsang Da Xin',
    rating: 5.0,
    reviews: 242,
    dialects: 'Mandarin • Hakka',
    description: 'Linguistics professor focused on the tonal evolution of Hakka dialects and classical Mandarin pronunciation.',
    exp: '30 Years Exp.',
    price: 65,
    image: '/tutors/Owen_tsang.png',
    bio: 'Dedicated linguist with deep expertise in Hakka tonal systems and classical Mandarin pronunciation. Passionate about making dialect learning accessible through structured, research-backed methods.',
    location: 'Kuala Lumpur, Malaysia',
    availability: 'Tue & Thu, 2PM–6PM • Sat mornings',
    languages: ['Mandarin', 'Hakka', 'English', 'Cantonese'],
    specialties: ['Classical Mandarin pronunciation', 'Hakka tonal systems', 'Academic linguistics', 'Dialect comparison'],
    linkedIn: 'https://www.linkedin.com/in/tsang-da-xin-5218492b4/'
  },
  3: {
    id: 3,
    name: 'Samantha Ker Xin Tee',
    rating: 4.8,
    reviews: 89,
    dialects: 'Teochew • Cantonese',
    description: 'Heritage language advocate teaching Teochew traditions and Cantonese slang used in Penang hawker culture.',
    exp: '5 Years Exp.',
    price: 38,
    tag: 'Trending',
    tagColor: 'bg-secondary/10 text-secondary border-secondary/20',
    image: '/tutors/Samantha.jpg',
    bio: 'Born and raised in Penang, dedicated to keeping Teochew alive among younger generations. Teaches through food culture, storytelling, and everyday scenarios that make dialect learning fun and relevant.',
    location: 'Penang, Malaysia',
    availability: 'Mon–Wed, 7PM–9PM • Weekends all day',
    languages: ['Teochew', 'Cantonese', 'Hokkien', 'Mandarin', 'English'],
    specialties: ['Teochew for heritage learners', 'Penang Cantonese', 'Food & hawker vocabulary', 'Cultural storytelling'],
    linkedIn: 'https://www.linkedin.com/in/sam-tee/'
  },
  4: {
    id: 4,
    name: 'Lucius Wilbert Tjoa',
    rating: 4.9,
    reviews: 128,
    dialects: 'Hokkien • Teochew',
    description: 'Specializes in Hokkien conversational fluency and Teochew cultural expressions for everyday use.',
    exp: '8 Years Exp.',
    price: 52,
    tag: 'Authentic',
    tagColor: 'bg-tertiary/10 text-tertiary border-tertiary/20',
    image: '/tutors/Lucius_wilbert.jpeg',
    bio: 'Passionate about bridging generational gaps through Hokkien and Teochew language education. Focuses on practical, real-world conversation skills that connect learners with their heritage.',
    location: 'Kuala Lumpur, Malaysia',
    availability: 'Mon–Fri, 7PM–10PM • Weekends flexible',
    languages: ['Hokkien', 'Teochew', 'Mandarin', 'English', 'Malay'],
    specialties: ['Conversational Hokkien', 'Teochew idioms', 'Heritage reconnection', 'Dialect storytelling'],
    linkedIn: 'https://www.linkedin.com/in/lucius-wilbert-tjoa/'
  },
  5: {
    id: 5,
    name: 'JiaLeong Lim',
    rating: 5.0,
    reviews: 242,
    dialects: 'Cantonese • Mandarin',
    description: 'Expert in Cantonese tonal nuances and Mandarin fluency for Malaysian Chinese heritage learners.',
    exp: '30 Years Exp.',
    price: 58,
    image: '/tutors/jia_leong.jpeg',
    bio: 'Experienced educator focused on helping learners master Cantonese and Mandarin through immersive conversation practice and cultural context. Believes in learning through real-life scenarios.',
    location: 'Petaling Jaya, Malaysia',
    availability: 'Tue & Thu, 6PM–9PM • Sat all day',
    languages: ['Cantonese', 'Mandarin', 'English', 'Malay'],
    specialties: ['Cantonese tonal mastery', 'Mandarin conversation', 'Business Chinese', 'Cultural immersion'],
    linkedIn: 'https://www.linkedin.com/in/jialeong-lim-a98721270/'
  },
  6: {
    id: 6,
    name: 'Amad Arshad',
    rating: 4.8,
    reviews: 89,
    dialects: 'Hakka • Hokkien',
    description: 'Multilingual educator bridging Hakka and Hokkien traditions with modern teaching approaches.',
    exp: '5 Years Exp.',
    price: 40,
    tag: 'Trending',
    tagColor: 'bg-secondary/10 text-secondary border-secondary/20',
    image: '/tutors/Amad_Arshad.jpeg',
    bio: 'A multilingual advocate for dialect preservation, specializing in Hakka and Hokkien. Brings a fresh, modern approach to teaching heritage languages that resonates with younger learners.',
    location: 'Kuala Lumpur, Malaysia',
    availability: 'Mon–Wed, 7PM–9PM • Weekends all day',
    languages: ['Hakka', 'Hokkien', 'Mandarin', 'English', 'Malay'],
    specialties: ['Hakka for beginners', 'Hokkien slang & idioms', 'Cross-dialect comparison', 'Modern teaching methods'],
    linkedIn: 'https://www.linkedin.com/in/amad-arshad/?skipRedirect=true'
  }
};

export default function TutorProfile() {
  const { id } = useParams<{ id: string }>();
  const tutor = TUTOR_PROFILES[Number(id)];

  if (!tutor) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="font-headline text-4xl text-on-surface mb-4">Tutor Not Found</h1>
          <Link to="/tutors" className="text-primary hover:underline">← Back to Tutors</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary/30 relative">
      <Sidebar />

      {/* TopNavBar */}
      <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-16 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10 shadow-sm flex items-center px-10 gap-6 z-40">
        <DashboardNavbarLinks />
      </header>

      {/* Main Content */}
      <main className="ml-64 pt-24 pb-24 px-10 relative z-10">
        <div className="max-w-5xl mx-auto">
          {/* Back Button */}
          <Link to="/tutors" className="inline-flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors mb-8 group">
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
            <span className="text-sm font-bold uppercase tracking-widest">Back to Tutors</span>
          </Link>

          {/* Profile Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-panel rounded-3xl overflow-hidden border-white/5 shadow-2xl mb-10"
          >
            <div className="flex flex-col md:flex-row">
              {/* Profile Image */}
              <div className="md:w-80 h-80 md:h-auto overflow-hidden flex-shrink-0">
                <img
                  src={tutor.image}
                  alt={tutor.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Profile Info */}
              <div className="flex-1 p-10">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <h1 className="font-headline text-4xl text-on-surface">{tutor.name}</h1>
                      {tutor.tag && (
                        <span className={`${tutor.tagColor} px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest border`}>
                          {tutor.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-primary mb-3">{tutor.dialects}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-on-surface font-headline text-3xl font-bold italic">
                      RM{tutor.price}<span className="text-xs text-on-surface-variant font-body not-italic font-normal">/hr</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 mb-6">
                  <div className="flex items-center gap-1 text-secondary">
                    <Star size={16} fill="currentColor" />
                    <span className="text-sm font-bold">{tutor.rating}</span>
                    <span className="text-xs text-on-surface-variant">({tutor.reviews} reviews)</span>
                  </div>
                  <div className="flex items-center gap-1 text-on-surface-variant">
                    <Briefcase size={14} />
                    <span className="text-xs font-bold uppercase tracking-widest">{tutor.exp}</span>
                  </div>
                </div>

                <p className="text-on-surface-variant leading-relaxed mb-6">{tutor.bio}</p>

                <div className="flex flex-wrap gap-6 text-sm text-on-surface-variant">
                  <div className="flex items-center gap-2">
                    <MapPin size={14} className="text-primary" />
                    <span>{tutor.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock size={14} className="text-primary" />
                    <span>{tutor.availability}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-10">
            {/* Languages */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="glass-panel rounded-2xl p-8 border-white/5"
            >
              <div className="flex items-center gap-2 mb-5">
                <MessageCircle size={18} className="text-primary" />
                <h3 className="font-headline text-lg text-on-surface">Languages</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {tutor.languages.map((lang) => (
                  <span key={lang} className="px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-bold border border-primary/20">
                    {lang}
                  </span>
                ))}
              </div>
            </motion.div>

            {/* Specialties */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="glass-panel rounded-2xl p-8 border-white/5"
            >
              <div className="flex items-center gap-2 mb-5">
                <Calendar size={18} className="text-primary" />
                <h3 className="font-headline text-lg text-on-surface">Specialties</h3>
              </div>
              <ul className="space-y-2">
                {tutor.specialties.map((spec) => (
                  <li key={spec} className="text-sm text-on-surface-variant flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5 flex-shrink-0" />
                    {spec}
                  </li>
                ))}
              </ul>
            </motion.div>

            {/* QR Code / LinkedIn */}
            {tutor.linkedIn && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="glass-panel rounded-2xl p-8 border-white/5 flex flex-col items-center"
              >
                <div className="flex items-center gap-2 mb-5">
                  <ExternalLink size={18} className="text-primary" />
                  <h3 className="font-headline text-lg text-on-surface">Connect</h3>
                </div>
                <div className="bg-white p-4 rounded-xl mb-4">
                  <QRCodeSVG
                    value={tutor.linkedIn}
                    size={140}
                    level="M"
                    includeMargin={false}
                  />
                </div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant text-center mb-3">
                  Scan to view LinkedIn profile
                </p>
                <a
                  href={tutor.linkedIn}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-primary text-xs hover:underline flex items-center gap-1"
                >
                  Open Profile <ExternalLink size={12} />
                </a>
              </motion.div>
            )}
          </div>

          {/* Book Session CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="glass-panel rounded-2xl p-10 border-white/5 text-center"
          >
            <h2 className="font-headline text-2xl text-on-surface mb-3">Ready to start learning?</h2>
            <p className="text-on-surface-variant mb-8 max-w-lg mx-auto">
              Book a session with {tutor.name} and begin your journey into {tutor.dialects.split(' • ')[0]}.
            </p>
            <button className="px-12 py-4 bg-primary text-surface font-bold rounded-full hover:shadow-lg hover:shadow-primary/20 active:scale-95 transition-all">
              Book a Session — RM{tutor.price}/hr
            </button>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
