/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { PlayCircle, Music, Video, Loader2, AlertCircle } from 'lucide-react';
import { Dialog, DialogContent } from './ui/dialog';

interface VideoItem {
  title: string;
  channel_title: string;
  embed_url: string;
  original_url: string;
  thumbnail: string;
}

interface CulturalHubData {
  dialect: string;
  music: VideoItem[];
  shorts: VideoItem[];
}

export default function CulturalHub() {
  const [data, setData] = useState<CulturalHubData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<VideoItem | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const response = await fetch(
          'https://4u41d94776.execute-api.ap-southeast-1.amazonaws.com/default/getVideos'
        );
        if (!response.ok) throw new Error('Failed to fetch data');
        const jsonData = await response.json();
        setData(jsonData);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load content');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <section className="py-24 bg-surface-container-low border-y border-white/5">
        <div className="px-6 md:px-10 max-w-7xl mx-auto">
          <div className="flex items-center justify-center min-h-96">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        </div>
      </section>
    );
  }

  if (error || !data) {
    return (
      <section className="py-24 bg-surface-container-low border-y border-white/5">
        <div className="px-6 md:px-10 max-w-7xl mx-auto">
          <div className="flex items-center justify-center gap-3 p-6 bg-error/10 border border-error/20 rounded-lg">
            <AlertCircle className="w-5 h-5 text-error" />
            <p className="text-error">{error || 'Failed to load cultural content'}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24 bg-surface-container-low border-y border-white/5">
      <div className="px-6 md:px-10 max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-16"
        >
          <h2 className="font-headline text-3xl md:text-4xl text-on-surface mb-4">
            {data.dialect} Cultural Hub
          </h2>
          <p className="text-on-surface-variant font-body max-w-2xl">
            Explore authentic {data.dialect} dialect music and cultural videos from around the world.
          </p>
        </motion.div>

        {/* Dialect Music Section */}
        <div className="mb-16">
          <motion.h3
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xl md:text-2xl font-bold text-on-surface mb-8 flex items-center gap-3"
          >
            <Music className="w-6 h-6 text-primary" />
            Dialect Music
          </motion.h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.music.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="glass-panel rounded-lg overflow-hidden hover:translate-y-[-4px] transition-all duration-300 group"
              >
                <div
                  className="relative w-full aspect-video rounded-lg overflow-hidden mb-4 cursor-pointer"
                  onClick={() => setSelectedVideo(item)}
                >
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <PlayCircle className="w-12 h-12 text-white fill-white/30" />
                  </div>
                </div>

                <div className="p-4">
                  <h4 className="font-bold text-on-surface mb-1 line-clamp-2">{item.title}</h4>
                  <p className="text-xs text-on-surface-variant mb-3">{item.channel_title}</p>
                  <a
                    href={item.original_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-primary hover:text-primary/80 font-semibold transition-colors"
                  >
                    Watch on YouTube →
                  </a>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Videos & Reels Section */}
        <div>
          <motion.h3
            initial={{ opacity: 0, y: 10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-xl md:text-2xl font-bold text-on-surface mb-8 flex items-center gap-3"
          >
            <Video className="w-6 h-6 text-secondary" />
            Videos & Reels
          </motion.h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {data.shorts.map((item, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className="glass-panel rounded-lg overflow-hidden hover:translate-y-[-4px] transition-all duration-300 group"
              >
                <div
                  className="relative w-full aspect-video rounded-lg overflow-hidden mb-4 cursor-pointer"
                  onClick={() => setSelectedVideo(item)}
                >
                  <img
                    src={item.thumbnail}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <PlayCircle className="w-12 h-12 text-white fill-white/30" />
                  </div>
                </div>

                <div className="p-4">
                  <h4 className="font-bold text-on-surface mb-1 line-clamp-2">{item.title}</h4>
                  <p className="text-xs text-on-surface-variant">{item.channel_title}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Video Player Modal */}
      <Dialog open={!!selectedVideo} onOpenChange={() => setSelectedVideo(null)}>
        <DialogContent className="w-full max-w-4xl p-0">
          {selectedVideo && (
            <div className="w-full">
              <iframe
                width="100%"
                height="600"
                src={selectedVideo.embed_url}
                title={selectedVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="rounded-lg"
              />
              <div className="p-6">
                <h3 className="text-lg font-bold text-on-surface mb-2">{selectedVideo.title}</h3>
                <p className="text-sm text-on-surface-variant mb-4">{selectedVideo.channel_title}</p>
                <a
                  href={selectedVideo.original_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-content rounded-lg font-semibold hover:bg-primary/80 transition-colors"
                >
                  Watch Full Video
                </a>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}
