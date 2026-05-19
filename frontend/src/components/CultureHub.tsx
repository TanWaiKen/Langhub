/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import {
  Eye,
  PlayCircle,
  ArrowRight,
  X,
  Home,
  Library,
  GraduationCap,
  History,
  Play,
  ExternalLink,
  Headphones,
  Video,
  Loader2,
  XCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import DashboardNavbarLinks from './DashboardNavbarLinks';
import Sidebar from './Sidebar';
import type { DialectVideos, VideoItem } from '../services/videoService';
import { fetchVideos } from '../services/videoService';
import { createPodcast } from '../services/podcastService';
import { recordActivity } from '../services/progressService';

/** Dialect-specific hero content */
const HERO_CONTENT: Record<string, { title: string; subtitle: string; description: string; image: string; videoUrl: string }> = {
  Cantonese: {
    title: 'Cantonese Heritage:',
    subtitle: 'The Voice of the Pearl River Delta',
    description: 'Explore the rich tonal landscape of Cantonese — from bustling Hong Kong streets to the heritage kopitiam culture of Malaysia. Discover how nine tones carry centuries of poetry, opera, and trade.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCNc9skK5iJ08pgXEppWFTflwUWP2RWla7sHwaUSRvzs-2iVtsOdXY-siIQsuv3sEmzrJ1oyapIFO59odJtHKy8KuPSwO_D_ORxuwc8xbuA2ARQdXs8nSiM73ASW7ifL-kscfZwc1kHTTlL7XTNACUSpYJDBdzXQIHHmnxuFEQcdE6sT4tjuqRs_RYHbf7PmkpO0McBrPpxqLSrEwii8afJt9rRK7JW7Cgx5-agbxaWq7qz3Vd6uvAPSk15FkmSmLgGDfYlHO_e6hGr',
    videoUrl: 'https://www.youtube.com/watch?v=qu_FSptjRic',
  },
  Hokkien: {
    title: 'Hokkien Origins:',
    subtitle: 'The Echo of Maritime History',
    description: 'Dive deep into the Minnan dialect that traveled across oceans. Explore the unique linguistic traits and the cultural resilience of the Hokkien-speaking diaspora through immersive AI-restored field recordings.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBU-6tgB1N1eShSGsIJcpF5d190B8DHHiz7CNVKVF1n6y7OeGP4Baj_lv4fQHXqe3rWLta5B7sSFqojP_UbvOrZHR0axqCnTxOnk2As-QOOca-hs_Yv4mHanLj5NCoh_TvBASzGTd3A_H94ODw3MN8-7NaxnFqNHN_xWS-SFu4lhN73eBhIGBb2FRu83NuhnJnCd2ynnabxAHg07wzEGuV0f9ChXnvXogRofSH0c1VShrgqHts1E5vhDmWM1Au92Me6EZvw4HHm340I',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  Hakka: {
    title: 'Hakka Traditions:',
    subtitle: 'Songs of the Mountain People',
    description: 'The Hakka people carried their language through centuries of migration. Discover the mountain songs, Tulou architecture, and the resilient spirit encoded in every syllable of this ancient dialect.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBQ14OdZ9-vBEZKpwMCWDzkUUshk93o1XjWahH7B7CcuFpRqNF-7ZKKbeaWl7fgW10JXtRS1e8WC2YwHNrSHWHVQ7yzIXNAaNi13H0l_8SJ2kIqHWqfOgRETCbXZrfE8z2IrRGB0p6z-324oWshogX821b8db8C80333xeaKbguoM5Fhh-XHFSBe246fJxOCbRu0VnYiFnuxBfPp1Tv2yNiOZkXvMp4VXb9KXlPIHsrQpYEaBGOAo79lzj1xpNfvlyEGSWWlg_QG5nZ',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  Teochew: {
    title: 'Teochew Culture:',
    subtitle: 'Flavors of the Swatow Coast',
    description: 'From the porcelain trade routes to the aromatic Gongfu tea ceremony, Teochew dialect carries the essence of coastal Guangdong. Experience the culinary and linguistic heritage of the Chaoshan region.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCSoMY1PO67tf9tIkEAL5Xs-xlui4ST7UwZJNqYOpzyn6fBWM2YalOSXzJy7NWkOTzQwhFzTfXfv9aRYABlaT5UoB_Kp0qKeDO9GKThMbmABMeNdA9Kr5DJY6SGE99qsd3nr9hHEb9xymNEuekX-K85i5V9KNIoo7n2lJP86X9p2t4BzGhismqgpe4EVhNboRHAbno-aRIkLeDIxh-uyKr2Py5SvPstnIXcgtqjUQcfi36Nk9j9fPw6yuQLeQnjUf85OcOS6BSRsSLx',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
  Mandarin: {
    title: 'Mandarin Roots:',
    subtitle: 'The Common Thread of Chinese Heritage',
    description: 'While Mandarin connects over a billion speakers, its Malaysian variant carries unique flavors — blending Malay loanwords, local slang, and the distinctive rhythm of Southeast Asian Chinese communities.',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAd56tbd0M-EnfnmsSppVErJxK72bVKr6jTpuLr_tYdtVSRC0kZjzc1NScxEoOYmyp6AiG73cV5EpiDwWNqGFiZXznmuRkYiMqK0mQNocanivpMAAk9b6oi0axFa1YED17Nd03OC1WGrTQjQb0PGl3MtyOmMsHhpUNVEzUHSuNZk0m1hqzq_jFolomifq6YyF1BwnOOa8CGI0Hs0R6NDs35LJERwN5TZdngij2hiz9kWLhxjtfgMRRTAacOUonox1kXQN69re03s-l_',
    videoUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
  },
};

/** Dialect-specific articles */
const ARTICLES: Record<string, { title: string; description: string; image: string; url: string }[]> = {
  Cantonese: [
    { title: 'The Art of Dim Sum Ordering in Cantonese', description: 'Master the vocabulary of yum cha culture and traditional tea house etiquette.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBLIZjKJCqr5babgxKeFvqCfJEECMkVkp58RAS9j6MpL9DzZhLbiKCK10v87nemE4n2JIo4G0i70sPNelU3xNGh0Y5fm33unbVucFQwTS1_qumpi26qHwwdSxT7uGtPdTbyhtDN4_UitiJ9vMKzeymuNkQC9NCkoSZsFpyi72VnbtSG58OSLWZE9seENTdlz3NsftUSIVIgz1oMowvRnXI6JRlgLUzIZA-INkF9Oy69eQ_3DDoBV5KhzNoDaacEBgfje5b5etf0-aDg', url: 'https://www.youtube.com/results?search_query=cantonese+dim+sum+culture' },
    { title: 'Cantonese Opera: A Living Heritage', description: 'How centuries-old performance art preserves dialect through song and drama.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuACbgRs0EMLr5kZM1HILXEs4pB4E88OdSQ1BkZciEjqiAwDRJ8b7ruPXgUNh57a_dbUaxVwMfoVvVFzNic8zkvrZMXEEGOHVkVn1hznSNdcovpogsDQP3mALwcYFyOT3KRRnzJ0xrEjGLBBQYLMgJsOF4S0sq8zponWdCSB_ZmPPJzZWQpuVFXlZWgHIv7zi1c4DYf2DeMUvFJLohEmKQKTKHDcwdEtuICiu0fgSVAYIQHaKjDqI9SDGqeNM9sEZe6Pfz_o5f3ZHcAE', url: 'https://www.youtube.com/results?search_query=cantonese+opera+heritage' },
    { title: 'Hong Kong Street Slang Decoded', description: 'From "Diu" to "Leng Lui" — understanding modern Cantonese expressions.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDS18FqTHJQsT23KbOBN6a-x3vvFFxhs6BdaM2WGyq4Oees5QPbD3ztZ0ArX0UuAUndTmrgr2wudy1vqryXxevHfUuRnsKzzJSz60L7x7MWJdTqIzJk-WGMu7sV7sil5BnOR1N0zAarGQyaxJJZV_C4ixJHOWpz4-yMXyW9PJDsMh2Lj4HyMWE7XsRTaM4xkYn6jAtjgR7jFiDiQKPuIpU8AZ3rYYKgHp749p5TNGYQa-DT5-05qI25EegGpMMjrdvsc_MJvrTMLIb7', url: 'https://www.youtube.com/results?search_query=cantonese+slang+hong+kong' },
  ],
  Hokkien: [
    { title: 'Kopitiam Culture: The Hokkien Coffee Ritual', description: 'How "kopi" became a cultural institution across Southeast Asia.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBN0Ty6TXxB0c45vYaaTW_tB3xAHK67yYmzeXiz_DCTDyopqP-7MXnA2GnSAyFTnccJNCqZrpFSLeoVBaey0pnmhogQGdrZfTjWVW4nnFGo90yIsboeVCRfTLxrhflSy-X5WwNERyAhonPgqUoRul6xyGVttmH_ewwD3Cu3jtIojhhKz-9Hfg0wx8BZznotrVgHLEN7WedcToNnNcAauaD8giT5byvnh0keTByuUp9zSCbBT7MDCPNlXijZoueeHlxfn4xT5fjiaYsy', url: 'https://www.youtube.com/results?search_query=hokkien+kopitiam+culture' },
    { title: 'Hokkien Pantun: Poetry of the Sea', description: 'Maritime poetry traditions that sailed from Fujian to Penang.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCIsFWA46UOnu_lbbzRuWn2QIuiinK51EEoY1oN5n8qdz-DwZTl0Qk0b58btOEqMLn8ct7Z4RMfsSFs9K9mCms8KFQZP6-kwRp0CoH1MSTiRvFmDmwlylcxK8wBSfR3HrToh8xACkAISaRSvjj8Ivug7X011lah8BgpY_CK4YGx0V--B7YwIFTRLP6qyEedv2tnArz_PMGko_VWihKpGOx0RpjwOlWDx0bTDaoIs1HVSAifGk21HckDr8QzERQMibJ3_mB37DVUOW0j', url: 'https://www.youtube.com/results?search_query=hokkien+poetry+culture' },
    { title: 'The Nine Emperor Gods Festival', description: 'How Hokkien communities celebrate this ancient Taoist tradition.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAE-vdhytOjp7PEH4WvvqPGT7T5Uu_eGgs7QjCPbnUP-TO4y1-CpxPFZM3Jnoh-52RkL0nfV8ZFdFfh0sPPYfXtk5-4Bp_xRhTpkPi2RXvYnPxEjH-ZzVkLnXwfE5aQEhMS8o_Sl4RVVaGO8yFX9T9m9oRwyAVIaYpUXefI3AHY4Gt5ETkeCr4gFCJqhRE2gxjsp8sBS2AuixPMq4Ix1pradkOXw02WeUKGClX_rGLFt7pcx_OArfte1KKAiBh3y2-4CU5gHJ6MieIY', url: 'https://www.youtube.com/results?search_query=hokkien+nine+emperor+gods+festival' },
  ],
  Hakka: [
    { title: 'Tulou Architecture: Homes That Speak', description: 'The circular fortresses of Fujian and the communal Hakka spirit.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBQ14OdZ9-vBEZKpwMCWDzkUUshk93o1XjWahH7B7CcuFpRqNF-7ZKKbeaWl7fgW10JXtRS1e8WC2YwHNrSHWHVQ7yzIXNAaNi13H0l_8SJ2kIqHWqfOgRETCbXZrfE8z2IrRGB0p6z-324oWshogX821b8db8C80333xeaKbguoM5Fhh-XHFSBe246fJxOCbRu0VnYiFnuxBfPp1Tv2yNiOZkXvMp4VXb9KXlPIHsrQpYEaBGOAo79lzj1xpNfvlyEGSWWlg_QG5nZ', url: 'https://www.youtube.com/results?search_query=hakka+tulou+architecture' },
    { title: 'Hakka Mountain Songs (Shan Ge)', description: 'Love songs echoing through the hills — a tradition spanning millennia.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAd56tbd0M-EnfnmsSppVErJxK72bVKr6jTpuLr_tYdtVSRC0kZjzc1NScxEoOYmyp6AiG73cV5EpiDwWNqGFiZXznmuRkYiMqK0mQNocanivpMAAk9b6oi0axFa1YED17Nd03OC1WGrTQjQb0PGl3MtyOmMsHhpUNVEzUHSuNZk0m1hqzq_jFolomifq6YyF1BwnOOa8CGI0Hs0R6NDs35LJERwN5TZdngij2hiz9kWLhxjtfgMRRTAacOUonox1kXQN69re03s-l_', url: 'https://www.youtube.com/results?search_query=hakka+mountain+songs' },
    { title: 'Hakka Cuisine: Lei Cha & Thunder Tea', description: 'The health-conscious culinary traditions of the guest people.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAKGzoE7u7aIzUmSd1dYs5l0h9dUH5IN1_yDJhUl55_ctp3iCVUv6G-MmKdmNWd-qnKVuuZ9TME44KT_4zzL52cio2FafeLaJZutxOGZL4NlrYFjkTZ8ssIBo_UWlelLyCsG8qMV76jQySSjm9FJ0XOthmxJil8KxQ7fQTUYrwPJ_pPUKM8rwD6blb2xPTqVgLwkluSZ6hxBLfB52_XfQepgo3gtDUNU42Nnyofj6cF7eSrk5WPqNrOyAYU2hQHSsBnxF1-bkBXcyh2', url: 'https://www.youtube.com/results?search_query=hakka+lei+cha+cuisine' },
  ],
  Teochew: [
    { title: 'Gongfu Tea: The Teochew Way', description: 'The meditative art of brewing that defines Teochew hospitality.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCSoMY1PO67tf9tIkEAL5Xs-xlui4ST7UwZJNqYOpzyn6fBWM2YalOSXzJy7NWkOTzQwhFzTfXfv9aRYABlaT5UoB_Kp0qKeDO9GKThMbmABMeNdA9Kr5DJY6SGE99qsd3nr9hHEb9xymNEuekX-K85i5V9KNIoo7n2lJP86X9p2t4BzGhismqgpe4EVhNboRHAbno-aRIkLeDIxh-uyKr2Py5SvPstnIXcgtqjUQcfi36Nk9j9fPw6yuQLeQnjUf85OcOS6BSRsSLx', url: 'https://www.youtube.com/results?search_query=teochew+gongfu+tea' },
    { title: 'Teochew Opera: Puppets & Passion', description: 'One of the oldest surviving Chinese opera forms, rich in dialect.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBLIZjKJCqr5babgxKeFvqCfJEECMkVkp58RAS9j6MpL9DzZhLbiKCK10v87nemE4n2JIo4G0i70sPNelU3xNGh0Y5fm33unbVucFQwTS1_qumpi26qHwwdSxT7uGtPdTbyhtDN4_UitiJ9vMKzeymuNkQC9NCkoSZsFpyi72VnbtSG58OSLWZE9seENTdlz3NsftUSIVIgz1oMowvRnXI6JRlgLUzIZA-INkF9Oy69eQ_3DDoBV5KhzNoDaacEBgfje5b5etf0-aDg', url: 'https://www.youtube.com/results?search_query=teochew+opera+culture' },
    { title: 'Swatow Porcelain & Trade Language', description: 'How commerce shaped the Teochew dialect across Southeast Asia.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuACbgRs0EMLr5kZM1HILXEs4pB4E88OdSQ1BkZciEjqiAwDRJ8b7ruPXgUNh57a_dbUaxVwMfoVvVFzNic8zkvrZMXEEGOHVkVn1hznSNdcovpogsDQP3mALwcYFyOT3KRRnzJ0xrEjGLBBQYLMgJsOF4S0sq8zponWdCSB_ZmPPJzZWQpuVFXlZWgHIv7zi1c4DYf2DeMUvFJLohEmKQKTKHDcwdEtuICiu0fgSVAYIQHaKjDqI9SDGqeNM9sEZe6Pfz_o5f3ZHcAE', url: 'https://www.youtube.com/results?search_query=teochew+swatow+porcelain+trade' },
  ],
  Mandarin: [
    { title: 'Malaysian Mandarin: A Unique Dialect', description: 'How Southeast Asian Mandarin diverged from standard Putonghua.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDS18FqTHJQsT23KbOBN6a-x3vvFFxhs6BdaM2WGyq4Oees5QPbD3ztZ0ArX0UuAUndTmrgr2wudy1vqryXxevHfUuRnsKzzJSz60L7x7MWJdTqIzJk-WGMu7sV7sil5BnOR1N0zAarGQyaxJJZV_C4ixJHOWpz4-yMXyW9PJDsMh2Lj4HyMWE7XsRTaM4xkYn6jAtjgR7jFiDiQKPuIpU8AZ3rYYKgHp749p5TNGYQa-DT5-05qI25EegGpMMjrdvsc_MJvrTMLIb7', url: 'https://www.youtube.com/results?search_query=malaysian+mandarin+dialect' },
    { title: 'Chinese New Year Traditions in Malaysia', description: 'The unique blend of Mandarin greetings and local customs.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCIsFWA46UOnu_lbbzRuWn2QIuiinK51EEoY1oN5n8qdz-DwZTl0Qk0b58btOEqMLn8ct7Z4RMfsSFs9K9mCms8KFQZP6-kwRp0CoH1MSTiRvFmDmwlylcxK8wBSfR3HrToh8xACkAISaRSvjj8Ivug7X011lah8BgpY_CK4YGx0V--B7YwIFTRLP6qyEedv2tnArz_PMGko_VWihKpGOx0RpjwOlWDx0bTDaoIs1HVSAifGk21HckDr8QzERQMibJ3_mB37DVUOW0j', url: 'https://www.youtube.com/results?search_query=chinese+new+year+malaysia+mandarin' },
    { title: 'Wuxia Literature & Mandarin Idioms', description: 'How martial arts novels shaped modern Chinese expressions.', image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBN0Ty6TXxB0c45vYaaTW_tB3xAHK67yYmzeXiz_DCTDyopqP-7MXnA2GnSAyFTnccJNCqZrpFSLeoVBaey0pnmhogQGdrZfTjWVW4nnFGo90yIsboeVCRfTLxrhflSy-X5WwNERyAhonPgqUoRul6xyGVttmH_ewwD3Cu3jtIojhhKz-9Hfg0wx8BZznotrVgHLEN7WedcToNnNcAauaD8giT5byvnh0keTByuUp9zSCbBT7MDCPNlXijZoueeHlxfn4xT5fjiaYsy', url: 'https://www.youtube.com/results?search_query=wuxia+mandarin+idioms' },
  ],
};

function VideoModal({ video, onClose }: { video: VideoItem; onClose: () => void }) {
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }} className="w-full max-w-5xl aspect-video bg-black rounded-3xl overflow-hidden shadow-2xl relative" onClick={(e) => e.stopPropagation()}>
        <button onClick={onClose} className="absolute top-4 right-4 z-10 w-10 h-10 bg-black/50 hover:bg-black/80 text-white rounded-full flex items-center justify-center transition-colors border border-white/10"><X size={20} /></button>
        <iframe src={video.embed_url} title={video.title} className="w-full h-full border-none" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowFullScreen />
      </motion.div>
    </motion.div>
  );
}

export default function CultureHub() {
  const [videoData, setVideoData] = useState<DialectVideos | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedDialect, setSelectedDialect] = useState<string>('Cantonese');

  // Podcast / video generation state
  const [podcastLoading, setPodcastLoading] = useState(false);
  const [podcastMode, setPodcastMode] = useState<'audio' | 'video' | null>(null);
  const [podcastError, setPodcastError] = useState<string | null>(null);
  const [showFormatPicker, setShowFormatPicker] = useState(false);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      const data = await fetchVideos(selectedDialect);
      setVideoData(data);
      setLoading(false);
    }
    loadData();
  }, [selectedDialect]);

  async function handleGeneratePodcast(mode: 'audio' | 'video') {
    setShowFormatPicker(false);
    setPodcastMode(mode);
    setPodcastLoading(true);
    setPodcastError(null);
    try {
      const result = await createPodcast(
        {
          learning_focus: selectedDialect + ' culture',
          dialect: (selectedDialect === 'Cantonese' || selectedDialect === 'Mandarin')
            ? selectedDialect as 'Cantonese' | 'Mandarin'
            : 'Cantonese',
          skill_level: 'beginner',
          generate_video: mode === 'video' ? 'yes' : 'no',
        },
        180_000,
      );
      // Store result in sessionStorage then open the player in a new tab
      sessionStorage.setItem(
        'langhub-podcast-result',
        JSON.stringify({
          result,
          mode,
          dialect: selectedDialect,
          skill_level: 'beginner',
          learning_focus: selectedDialect + ' culture',
        }),
      );
      // Record podcast generation progress
      recordActivity('podcast', selectedDialect, selectedDialect + ' culture');
      window.open('/culture/podcast', '_blank');
    } catch (e: any) {
      setPodcastError(e.message || 'Failed to generate content');
    } finally {
      setPodcastLoading(false);
    }
  }

  const DIALECTS = ['Cantonese', 'Hokkien', 'Hakka', 'Teochew', 'Mandarin'];
  const hero = HERO_CONTENT[selectedDialect];
  const articles = ARTICLES[selectedDialect] || [];

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary/30 relative">
      <Sidebar />
      <AnimatePresence>{selectedVideo && <VideoModal video={selectedVideo} onClose={() => setSelectedVideo(null)} />}</AnimatePresence>

      <header className="fixed top-0 right-0 w-[calc(100%-16rem)] h-16 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10 shadow-sm flex items-center px-10 z-40">
        <DashboardNavbarLinks />
      </header>

      <main className="ml-64 pt-24 pb-20 px-10 relative z-10">
        <div className="max-w-7xl mx-auto">
          {/* Dialect Selector */}
          <div className="flex items-center justify-center gap-3 mb-8">
            {DIALECTS.map((d) => (
              <button key={d} onClick={() => setSelectedDialect(d)} className={`px-5 py-2.5 rounded-full text-sm font-bold transition-all ${selectedDialect === d ? 'bg-primary-container text-on-primary-container shadow-lg shadow-primary-container/20' : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface border border-outline-variant/20'}`}>
                {d}
              </button>
            ))}
          </div>

          {/* Hero — changes per dialect */}
          <section className="mb-12 relative overflow-hidden rounded-2xl h-[420px] shadow-2xl group cursor-pointer" onClick={() => window.open(hero.videoUrl, '_blank')}>
            <div className="absolute inset-0 bg-gradient-to-r from-surface via-surface/50 to-transparent z-10" />
            <img className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" src={hero.image} alt={hero.title} />
            <div className="relative z-20 h-full flex flex-col justify-center px-12 max-w-2xl">
              <motion.div key={selectedDialect} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center gap-2 mb-4">
                <span className="bg-primary/20 text-primary px-3 py-1 rounded-full text-[10px] font-bold border border-primary/30 uppercase tracking-widest">Premium Series</span>
                <span className="bg-tertiary/10 text-tertiary px-3 py-1 rounded-full text-[10px] font-bold border border-tertiary/20 uppercase tracking-widest">{selectedDialect}</span>
              </motion.div>
              <motion.h2 key={`title-${selectedDialect}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="font-headline text-4xl md:text-5xl text-on-surface mb-4 leading-tight">
                {hero.title} <br /><span className="text-primary italic">{hero.subtitle}</span>
              </motion.h2>
              <motion.p key={`desc-${selectedDialect}`} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="text-base text-on-surface-variant mb-8 line-clamp-3 font-body">
                {hero.description}
              </motion.p>
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="flex gap-4">
                <span className="bg-primary text-surface px-8 py-3 rounded-xl font-bold flex items-center gap-2 hover:shadow-[0_0_20px_rgba(255,180,165,0.4)] transition-all group/btn">
                  <PlayCircle size={20} className="group-hover/btn:scale-110 transition-transform" /> Watch Now
                </span>
              </motion.div>
            </div>
          </section>

          {/* Music Section — full width */}
          <section className="mb-12">
            <div className="flex justify-between items-end mb-8">
              <div>
                <h3 className="font-headline text-3xl text-on-surface">Linguistic Harmonies</h3>
                <p className="text-on-surface-variant font-body text-sm mt-1">Traditional folk and modern dialect fusion • {selectedDialect}</p>
              </div>
              <button className="text-primary text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 hover:underline group">
                View All <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
              {(videoData?.music || []).slice(0, 4).map((track, idx) => (
                <motion.div key={idx} whileHover={{ y: -5 }} className="glass-panel rounded-2xl overflow-hidden p-4 group cursor-pointer" onClick={() => setSelectedVideo(track)}>
                  <div className="relative mb-4 overflow-hidden rounded-xl">
                    <img src={track.thumbnail} alt={track.title} className="w-full h-36 object-cover transition-transform duration-500 group-hover:scale-105" />
                    <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                      <Play size={36} className="text-white fill-white/20" />
                    </div>
                  </div>
                  <h4 className="text-sm font-bold text-on-surface mb-1 line-clamp-2 group-hover:text-primary transition-colors">{track.title}</h4>
                  <p className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest line-clamp-1">{track.channel_title}</p>
                </motion.div>
              ))}
              {loading && [1,2,3,4].map(i => <div key={i} className="animate-pulse glass-panel rounded-2xl p-4 h-56 bg-surface-container" />)}
            </div>
          </section>

          {/* Reels + Articles side by side */}
          <div className="grid grid-cols-12 gap-8 mb-12">
            {/* Reels */}
            <div className="col-span-12 lg:col-span-7">
              <div className="flex justify-between items-end mb-6">
                <div>
                  <h3 className="font-headline text-3xl text-on-surface">Dialect Reels</h3>
                  <p className="text-on-surface-variant font-body text-sm mt-1">Bite-sized culture and slang • {selectedDialect}</p>
                </div>
                <button className="text-primary text-[10px] font-bold uppercase tracking-widest flex items-center gap-1 hover:underline group">
                  Explore <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {(videoData?.shorts || []).slice(0, 4).map((reel, idx) => (
                  <motion.div key={idx} whileHover={{ y: -5 }} className="aspect-[9/16] relative rounded-xl overflow-hidden group cursor-pointer" onClick={() => setSelectedVideo(reel)}>
                    <img src={reel.thumbnail} alt={reel.title} className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex flex-col justify-end p-3">
                      <p className="text-white text-xs font-bold mb-1 line-clamp-2">{reel.title}</p>
                      <div className="flex items-center gap-2 text-white/60 text-[10px] font-bold"><Eye size={12} /> YouTube</div>
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <PlayCircle size={36} className="text-white/60" />
                    </div>
                  </motion.div>
                ))}
                {loading && [1,2,3,4].map(i => <div key={i} className="animate-pulse aspect-[9/16] bg-surface-container rounded-xl" />)}
              </div>
            </div>

            {/* Articles — dialect specific */}
            <div className="col-span-12 lg:col-span-5">
              <div className="flex justify-between items-end mb-6">
                <h3 className="font-headline text-2xl text-on-surface">Cultural Deep Dives</h3>
              </div>
              <div className="space-y-4">
                {articles.map((article, idx) => (
                  <motion.a
                    key={idx}
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ x: 4 }}
                    className="flex gap-4 glass-panel rounded-xl p-4 group cursor-pointer hover:border-primary/30 transition-all"
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                      <img src={article.image} alt={article.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-bold text-on-surface group-hover:text-primary transition-colors line-clamp-1">{article.title}</h4>
                      <p className="text-xs text-on-surface-variant mt-1 line-clamp-2">{article.description}</p>
                      <span className="text-[10px] font-bold text-primary uppercase tracking-widest mt-2 flex items-center gap-1">
                        Read More <ExternalLink size={10} />
                      </span>
                    </div>
                  </motion.a>
                ))}
              </div>
            </div>
          </div>

          {/* ── Listen & Learn — AI Podcast / Video ── */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mb-12 glass-panel rounded-2xl p-8 border-l-4 border-tertiary bg-tertiary/5"
          >
            <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🎙️</span>
                  <h3 className="font-headline text-2xl text-tertiary">Listen & Learn</h3>
                </div>
                <p className="text-sm text-on-surface-variant max-w-lg leading-relaxed">
                  Generate a personalized AI podcast or video for <span className="font-bold text-on-surface">{selectedDialect}</span> culture.
                  Opens in a new tab with live captions and a cultural etiquette guide.
                </p>
              </div>
              <button
                onClick={() => setShowFormatPicker(true)}
                className="flex-shrink-0 flex items-center gap-3 px-8 py-4 bg-tertiary text-surface rounded-xl font-bold text-sm uppercase tracking-widest hover:brightness-110 active:scale-[0.98] transition-all shadow-lg shadow-tertiary/20"
              >
                <Headphones size={20} />
                Generate Podcast / Video
              </button>
            </div>
          </motion.section>
        </div>
      </main>

      {/* Format Picker Modal */}
      <AnimatePresence>
        {showFormatPicker && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm"
            onClick={() => setShowFormatPicker(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="glass-panel rounded-2xl p-8 max-w-md w-full border border-white/10 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-headline text-2xl text-on-surface">Choose Format</h3>
                <button onClick={() => setShowFormatPicker(false)} className="p-2 hover:bg-white/5 rounded-full transition-colors">
                  <X size={20} className="text-on-surface-variant" />
                </button>
              </div>
              <p className="text-on-surface-variant text-sm mb-8">
                Generate personalized <span className="font-bold text-on-surface">{selectedDialect}</span> learning content. Opens in a new tab.
              </p>
              <div className="flex flex-col gap-4">
                <button
                  onClick={() => handleGeneratePodcast('audio')}
                  className="flex items-center gap-4 p-5 rounded-xl bg-surface-container border border-outline-variant/20 hover:border-tertiary/50 hover:bg-tertiary/5 transition-all group"
                >
                  <div className="w-14 h-14 rounded-xl bg-tertiary/10 border border-tertiary/20 flex items-center justify-center flex-shrink-0">
                    <Headphones size={28} className="text-tertiary" />
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-on-surface group-hover:text-tertiary transition-colors">Podcast</h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">Audio with dialogue script & live captions</p>
                  </div>
                </button>
                <button
                  onClick={() => handleGeneratePodcast('video')}
                  className="flex items-center gap-4 p-5 rounded-xl bg-surface-container border border-outline-variant/20 hover:border-primary-container/50 hover:bg-primary-container/5 transition-all group"
                >
                  <div className="w-14 h-14 rounded-xl bg-primary-container/10 border border-primary-container/20 flex items-center justify-center flex-shrink-0">
                    <Video size={28} className="text-primary-container" />
                  </div>
                  <div className="text-left">
                    <h4 className="font-bold text-on-surface group-hover:text-primary-container transition-colors">Visual Focus Video</h4>
                    <p className="text-xs text-on-surface-variant mt-0.5">Video with background visuals & audio</p>
                  </div>
                </button>
              </div>
              <p className="mt-6 text-[11px] text-on-surface-variant/70 leading-relaxed border-t border-outline-variant/10 pt-4">
                ⚠️ AI-generated content may contain inaccuracies. Dialect pronunciations, translations, and cultural context should be verified with native speakers. Content is for educational purposes only.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Podcast Generating Overlay */}
      {podcastLoading && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 backdrop-blur-sm"
        >
          <div className="glass-panel rounded-2xl p-10 text-center max-w-sm border border-white/10">
            <Loader2 size={48} className="animate-spin text-tertiary mx-auto mb-6" />
            <h4 className="font-bold text-on-surface text-lg mb-2">
              Generating {podcastMode === 'video' ? 'Video' : 'Podcast'}...
            </h4>
            <p className="text-on-surface-variant text-sm">
              This may take up to 90 seconds. Crafting your personalized {selectedDialect} content.
            </p>
          </div>
        </motion.div>
      )}

      {/* Podcast Error */}
      {podcastError && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          onClick={() => setPodcastError(null)}
        >
          <div
            className="bg-surface-container border border-outline-variant/30 rounded-2xl p-8 max-w-md w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center">
                <XCircle size={24} className="text-red-400" />
              </div>
              <h3 className="text-lg font-semibold text-on-surface">Generation Failed</h3>
            </div>
            <p className="text-on-surface-variant text-sm leading-relaxed mb-6">{podcastError}</p>
            <button
              onClick={() => setPodcastError(null)}
              className="w-full py-3 bg-primary-container text-on-primary-container rounded-xl font-bold text-sm hover:brightness-110 active:scale-[0.98] transition-all"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Mobile Nav */}
      <nav className="md:hidden fixed bottom-0 left-0 w-full flex justify-around items-center pt-2 pb-6 px-4 bg-surface/80 backdrop-blur-xl border-t border-white/5 z-50">
        <MobileNavItem icon={<Home size={20} />} label="Home" to="/" />
        <MobileNavItem icon={<History size={20} />} label="Scenarios" to="/scenario" />
        <MobileNavItem icon={<Library size={20} />} label="Culture" to="/culture" active />
        <MobileNavItem icon={<GraduationCap size={20} />} label="Tutors" to="/tutors" />
      </nav>
    </div>
  );
}

function MobileNavItem({ icon, label, to, active = false }: { icon: any; label: string; to: string; active?: boolean }) {
  return (
    <Link to={to} className={`flex flex-col items-center gap-1 ${active ? 'text-primary' : 'text-on-surface-variant'}`}>
      {icon}
      <span className="text-[8px] font-bold uppercase tracking-widest">{label}</span>
    </Link>
  );
}
