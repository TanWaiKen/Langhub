import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2 } from 'lucide-react';
import type { Message } from '../../data/roleplayScenarios';

export interface ChatWindowProps {
  messages: Message[];
  isLoading: boolean;
  liveTranscript: string | null;
  isRecording: boolean;
  playingMessageId: string | null;
  onReplayMessage: (messageId: string) => void;
}

/** Theme colors (inline style values matching the project's dark theme) */
const colors = {
  primary: '#ffb4a5',
  primaryContainer: '#e2725b',
  onPrimaryContainer: '#5a0d02',
  surface: '#111316',
  surfaceContainer: '#1e2024',
  onSurface: '#e2e2e6',
  onSurfaceVariant: '#ddc0ba',
  outlineVariant: '#56423e',
};

export default function ChatWindow({
  messages,
  isLoading,
  liveTranscript,
  isRecording,
  playingMessageId,
  onReplayMessage,
}: ChatWindowProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages, loading state, or live transcript changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading, liveTranscript]);

  return (
    <div
      role="log"
      aria-label="Conversation messages"
      aria-live="polite"
      style={{
        flex: 1,
        overflowY: 'auto',
        padding: '2rem 2.5rem',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem',
      }}
    >
      {messages.map((msg) => {
        const isUser = msg.role === 'user';
        const isPlaying = playingMessageId === msg.id;

        return (
          <motion.div
            key={msg.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            style={{
              maxWidth: '70%',
              alignSelf: isUser ? 'flex-end' : 'flex-start',
            }}
            aria-label={isUser ? 'Your message' : 'Assistant message'}
          >
            <div
              role={isUser ? 'status' : 'article'}
              onClick={!isUser ? () => onReplayMessage(msg.id) : undefined}
              onKeyDown={
                !isUser
                  ? (e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onReplayMessage(msg.id);
                      }
                    }
                  : undefined
              }
              tabIndex={!isUser ? 0 : undefined}
              aria-label={
                !isUser ? 'Click to replay audio for this message' : undefined
              }
              style={{
                padding: '1rem 1.25rem',
                borderRadius: '1rem',
                borderBottomRightRadius: isUser ? '0.25rem' : '1rem',
                borderBottomLeftRadius: isUser ? '1rem' : '0.25rem',
                backgroundColor: isUser
                  ? colors.primaryContainer
                  : colors.surfaceContainer,
                border: isUser
                  ? 'none'
                  : `1px solid ${colors.outlineVariant}33`,
                color: isUser ? colors.onSurface : colors.onSurface,
                cursor: !isUser ? 'pointer' : 'default',
                position: 'relative',
                transition: 'background-color 0.15s ease',
              }}
            >
              <p style={{ fontSize: '1.125rem', margin: 0, lineHeight: 1.5 }}>
                {msg.content}
              </p>

              {/* Speaker icon animation for currently playing message */}
              {isPlaying && !isUser && (
                <motion.span
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  style={{
                    position: 'absolute',
                    top: '0.5rem',
                    right: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                  aria-label="Audio playing"
                >
                  <motion.span
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ repeat: Infinity, duration: 1, ease: 'easeInOut' }}
                  >
                    <Volume2 size={16} color={colors.primary} />
                  </motion.span>
                </motion.span>
              )}
            </div>
          </motion.div>
        );
      })}

      {/* Live transcript preview bubble */}
      <AnimatePresence>
        {isRecording && liveTranscript && (
          <motion.div
            key="live-transcript"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 0.6, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            style={{
              maxWidth: '70%',
              alignSelf: 'flex-end',
            }}
            aria-label="Live transcription preview"
          >
            <div
              style={{
                padding: '1rem 1.25rem',
                borderRadius: '1rem',
                borderBottomRightRadius: '0.25rem',
                backgroundColor: `${colors.primaryContainer}80`,
                color: colors.onSurface,
                fontStyle: 'italic',
                opacity: 0.7,
              }}
            >
              <p style={{ fontSize: '1.125rem', margin: 0, lineHeight: 1.5 }}>
                {liveTranscript}…
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Loading indicator (typing dots) */}
      <AnimatePresence>
        {isLoading && (
          <motion.div
            key="loading-dots"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2 }}
            style={{
              maxWidth: '70%',
              alignSelf: 'flex-start',
            }}
            aria-label="AI is typing"
          >
            <div
              style={{
                padding: '1rem 1.5rem',
                borderRadius: '1rem',
                borderBottomLeftRadius: '0.25rem',
                backgroundColor: colors.surfaceContainer,
                border: `1px solid ${colors.outlineVariant}33`,
                display: 'flex',
                gap: '0.4rem',
                alignItems: 'center',
              }}
            >
              {[0, 1, 2].map((i) => (
                <motion.span
                  key={i}
                  animate={{ y: [0, -6, 0] }}
                  transition={{
                    repeat: Infinity,
                    duration: 0.8,
                    delay: i * 0.15,
                    ease: 'easeInOut',
                  }}
                  style={{
                    width: '0.5rem',
                    height: '0.5rem',
                    borderRadius: '50%',
                    backgroundColor: colors.onSurfaceVariant,
                    display: 'inline-block',
                  }}
                />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Scroll anchor */}
      <div ref={bottomRef} />
    </div>
  );
}
