/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * PodcastPlayer — dedicated full-page player that opens in a new tab.
 * Reads podcast result from sessionStorage (key: langhub-podcast-result).
 */

import { motion, AnimatePresence } from 'motion/react';
import { useState, useEffect, useRef } from 'react';
import {
  Headphones,
  Video,
  Download,
  Copy,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Loader2,
  AlertCircle,
  Home,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { CreatePodcastSuccess, ScriptSegment } from '../services/podcastService';

// ── Types ─────────────────────────────────────────────────────────────────────

interface StoredPodcastPayload {
  result: CreatePodcastSuccess;
  mode: 'audio' | 'video';
  dialect: string;
  skill_level: string;
  learning_focus: string;
}

// ── Player with live captions below media ─────────────────────────────────────

function PlayerWithCaptions({
  url,
  script,
  isVideo,
}: {
  url: string;
  script: ScriptSegment[];
  isVideo: boolean;
}) {
  const [currentTime, setCurrentTime] = useState(0);
  const mediaRef = useRef<HTMLVideoElement | HTMLAudioElement>(null);

  const active = script.find(
    (s) => currentTime >= s.start_time && currentTime <= s.end_time,
  );

  return (
    <div className="w-full space-y-3">
      {isVideo ? (
        <div className="w-full rounded-xl overflow-hidden bg-black">
          <video
            ref={mediaRef as React.RefObject<HTMLVideoElement>}
            controls
            src={url}
            className="w-full aspect-video"
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          />
        </div>
      ) : (
        <div className="p-4 bg-surface-container rounded-xl">
          <audio
            ref={mediaRef as React.RefObject<HTMLAudioElement>}
            controls
            src={url}
            className="w-full"
            onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          />
        </div>
      )}

      {/* Live caption — always below, never overlapping */}
      <div className="min-h-[56px] flex items-center justify-center">
        {active ? (
          <div className="w-full text-center bg-black/80 backdrop-blur-sm px-4 py-3 rounded-lg border border-white/10 transition-opacity duration-200">
            <span className="text-tertiary font-bold text-xs">{active.speaker}:</span>
            <p className="text-white text-sm mt-0.5 leading-relaxed">{active.script_display}</p>
          </div>
        ) : (
          <p className="text-on-surface-variant/40 text-xs italic">
            Live captions appear here during playback
          </p>
        )}
      </div>
    </div>
  );
}

// ── Main page ─────────────────────────────────────────────────────────────────

export default function PodcastPlayer() {
  const [payload, setPayload] = useState<StoredPodcastPayload | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [scriptOpen, setScriptOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('langhub-podcast-result');
      if (!raw) { setNotFound(true); return; }
      const p: StoredPodcastPayload = JSON.parse(raw);
      setPayload(p);
    } catch {
      setNotFound(true);
    }
  }, []);

  function handleCopy() {
    if (!payload) return;
    navigator.clipboard.writeText(payload.result.s3_url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  // ── Not found ──────────────────────────────────────────────────────────────
  if (notFound) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-6 text-center px-6">
        <AlertCircle size={48} className="text-on-surface-variant/40" />
        <h2 className="font-headline text-2xl text-on-surface">No podcast found</h2>
        <p className="text-on-surface-variant text-sm max-w-sm">
          Generate a podcast from the Culture Hub or Scenario Learning page first.
        </p>
        <Link
          to="/culture"
          className="flex items-center gap-2 px-6 py-3 bg-primary text-on-primary rounded-xl font-bold text-sm hover:brightness-110 transition-all"
        >
          <Home size={16} /> Go to Culture Hub
        </Link>
      </div>
    );
  }

  if (!payload) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 size={40} className="animate-spin text-tertiary" />
      </div>
    );
  }

  const { result, mode, dialect, learning_focus } = payload;
  const isVideo = mode === 'video';

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary/30">
      {/* Top bar */}
      <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-outline-variant/10 px-6 md:px-10 h-14 flex items-center justify-between">
        <div className="flex items-center gap-3">
          {isVideo ? (
            <Video size={20} className="text-primary-container" />
          ) : (
            <Headphones size={20} className="text-tertiary" />
          )}
          <span className="font-bold text-sm text-on-surface">
            {isVideo ? 'Visual Focus Video' : 'Podcast'} — {learning_focus}
          </span>
          <span className="hidden sm:inline text-[10px] font-bold text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full uppercase tracking-widest">
            {dialect}
          </span>
        </div>
        <Link
          to="/culture"
          className="flex items-center gap-1.5 text-xs font-bold text-on-surface-variant hover:text-primary transition-colors"
        >
          <Home size={14} /> Culture Hub
        </Link>
      </header>

      <main className="max-w-4xl mx-auto px-4 md:px-8 py-8 space-y-6">

        {/* ── Player ── */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass-panel rounded-2xl p-6 border border-white/10"
        >
          <div className="flex items-center gap-2 mb-4">
            {isVideo ? (
              <Video size={18} className="text-primary-container" />
            ) : (
              <Headphones size={18} className="text-tertiary" />
            )}
            <h2 className="font-headline text-xl text-on-surface">
              {isVideo ? 'Video' : 'Podcast'} Player
            </h2>
            <span className="ml-auto text-[10px] text-on-surface-variant font-bold uppercase tracking-widest">
              {result.segments} segments
            </span>
          </div>

          <PlayerWithCaptions
            url={result.s3_url}
            script={result.script || []}
            isVideo={isVideo}
          />

          {/* Actions */}
          <div className="flex gap-3 mt-4">
            <a
              href={result.s3_url}
              download
              className="flex-1 py-2.5 bg-tertiary text-surface rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:brightness-110 active:scale-95 transition-all"
            >
              <Download size={15} /> Download
            </a>
            <button
              onClick={handleCopy}
              className="flex-1 py-2.5 bg-surface-container border border-outline-variant rounded-xl font-bold text-sm flex items-center justify-center gap-2 hover:bg-surface-container-high transition-all"
            >
              <Copy size={15} />
              {copied ? 'Copied!' : 'Copy URL'}
            </button>
          </div>
        </motion.section>

        {/* ── Script accordion ── */}
        {result.script && result.script.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="glass-panel rounded-2xl border border-outline-variant/20 overflow-hidden"
          >
            <button
              onClick={() => setScriptOpen((v) => !v)}
              className="w-full flex items-center justify-between px-6 py-4 hover:bg-white/5 transition-colors"
            >
              <div className="flex items-center gap-3">
                <BookOpen size={18} className="text-on-surface-variant" />
                <h3 className="font-headline text-lg text-on-surface">Full Script</h3>
                <span className="text-[10px] font-bold text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full">
                  {result.script.length} lines
                </span>
              </div>
              {scriptOpen ? (
                <ChevronUp size={18} className="text-on-surface-variant" />
              ) : (
                <ChevronDown size={18} className="text-on-surface-variant" />
              )}
            </button>

            <AnimatePresence initial={false}>
              {scriptOpen && (
                <motion.div
                  key="script-body"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25 }}
                  className="overflow-hidden"
                >
                  <div className="px-6 pb-6 border-t border-outline-variant/10 pt-4 space-y-3 max-h-[480px] overflow-y-auto">
                    {result.script.map((seg: ScriptSegment, idx: number) => (
                      <div
                        key={idx}
                        className="flex gap-3 p-3 rounded-lg bg-surface-container/50 border border-white/5"
                      >
                        <div className="flex-shrink-0 pt-0.5">
                          <span
                            className={`text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded ${
                              seg.speaker === 'Host 1'
                                ? 'bg-primary/10 text-primary'
                                : 'bg-tertiary/10 text-tertiary'
                            }`}
                          >
                            {seg.speaker}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[10px] text-on-surface-variant mb-1">
                            <span className="text-tertiary font-bold">{seg.segment}</span>
                            <span className="ml-2 opacity-50">
                              {seg.start_time.toFixed(1)}s – {seg.end_time.toFixed(1)}s
                            </span>
                          </p>
                          <p className="text-sm text-on-surface leading-relaxed">{seg.script_display}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.section>
        )}

        {/* AI Generation Disclaimer */}
        {result && (
          <div className="max-w-3xl mx-auto mt-8 mb-4 px-4">
            <p className="text-[11px] text-on-surface-variant/70 leading-relaxed text-center">
              ⚠️ AI-generated content may contain inaccuracies. Dialect pronunciations, translations, and cultural context should be verified with native speakers. Content is for educational purposes only.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
