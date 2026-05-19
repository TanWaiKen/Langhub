import { useState, useRef, useEffect, useCallback, useMemo } from 'react';
import { Send, RefreshCw, AlertTriangle } from 'lucide-react';
import { useTranscribeStreaming } from '../hooks/useTranscribeStreaming';
import { SCENARIOS, type Message, type ScenarioConfig } from '../data/roleplayScenarios';
import { sendRoleplayMessage } from '../services/roleplayService';
import { synthesizeSpeech } from '../services/pollyService';
import { recordActivity } from '../services/progressService';
import { MessageQueue } from '../utils/messageQueue';
import Sidebar from './Sidebar';
import DashboardNavbarLinks from './DashboardNavbarLinks';
import MissionTracker from './roleplay/MissionTracker';
import ChatWindow from './roleplay/ChatWindow';
import SpeakButton from './roleplay/SpeakButton';

/** Generate a unique message ID */
function generateId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

/**
 * Extract Cantonese text from a mixed Cantonese/English response.
 * Removes English translations in parentheses to get the spoken Cantonese portion.
 */
function extractCantoneseText(text: string): string {
  // Remove English translations in parentheses like "(Hello, what do you want?)"
  return text.replace(/\([^)]*\)/g, '').trim();
}

export default function RoleplayGame() {
  // Load the first scenario
  const scenario: ScenarioConfig = SCENARIOS[0];

  // Browser compatibility check for MediaDevices API
  const isBrowserCompatible = useMemo(() => {
    return typeof navigator !== 'undefined' &&
      typeof navigator.mediaDevices !== 'undefined' &&
      typeof navigator.mediaDevices.getUserMedia === 'function';
  }, []);

  // Message queue for sequential processing of send requests
  const messageQueueRef = useRef<MessageQueue>(new MessageQueue());

  // Core state
  const [messages, setMessages] = useState<Message[]>(() => [
    {
      id: generateId(),
      role: 'assistant',
      content: scenario.initialGreeting,
      timestamp: Date.now(),
      audioUrl: null,
    },
  ]);
  const [missionStatus, setMissionStatus] = useState<'active' | 'completed'>('active');
  const [isLoading, setIsLoading] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [inputText, setInputText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [playingMessageId, setPlayingMessageId] = useState<string | null>(null);

  // Transcribe streaming hook with language identification
  const {
    isRecording,
    transcript,
    partialTranscript,
    error: transcribeError,
    startRecording,
    stopRecording,
    clearTranscript,
  } = useTranscribeStreaming();

  // Audio ref for playback management
  const audioRef = useRef<HTMLAudioElement | null>(null);

  // Sync transcript to input field
  useEffect(() => {
    if (transcript) {
      setInputText(transcript);
    }
  }, [transcript]);

  // Synthesize and play TTS for initial greeting on mount
  useEffect(() => {
    const playInitialGreeting = async () => {
      const cantoneseText = extractCantoneseText(scenario.initialGreeting);
      const audioUrl = await synthesizeSpeech(cantoneseText);
      if (audioUrl) {
        setMessages((prev) =>
          prev.map((msg, idx) => (idx === 0 ? { ...msg, audioUrl } : msg))
        );
        // Auto-play the initial greeting
        playAudio(audioUrl, messages[0]?.id || '');
      }
    };
    playInitialGreeting();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Play audio from a data URL */
  const playAudio = useCallback((audioUrl: string, messageId: string) => {
    // Stop any currently playing audio
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    const audio = new Audio(audioUrl);
    audioRef.current = audio;
    setPlayingMessageId(messageId);

    audio.play().catch(() => {
      // Browser may block autoplay — ignore silently
      setPlayingMessageId(null);
    });

    audio.onended = () => {
      setPlayingMessageId(null);
      audioRef.current = null;
    };

    audio.onerror = () => {
      setPlayingMessageId(null);
      audioRef.current = null;
    };
  }, []);

  /** Handle replay of cached audio from a message */
  const handleReplayMessage = useCallback(
    (messageId: string) => {
      const msg = messages.find((m) => m.id === messageId);
      if (msg?.audioUrl) {
        playAudio(msg.audioUrl, messageId);
      }
    },
    [messages, playAudio]
  );

  /** Handle starting voice recording */
  const handleStartRecording = useCallback(() => {
    console.log('[RoleplayGame] Starting recording...');
    startRecording({
      languages: ['zh-HK'],
      // vocabularyName: 'MalaysianSlang',
      //      enablePartialResults: true,
    });
  }, [startRecording]);

  /** Handle stopping voice recording */
  const handleStopRecording = useCallback(() => {
    stopRecording();
  }, [stopRecording]);

  /** Send message to the roleplay backend */
  const handleSend = useCallback(() => {
    const text = inputText.trim();
    if (!text) return;

    // Clear input and transcript
    setInputText('');
    clearTranscript();
    setError(null);

    // Create user message
    const userMessage: Message = {
      id: generateId(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    // Add user message to chat
    setMessages((prev) => [...prev, userMessage]);

    // Enqueue the API call via MessageQueue
    messageQueueRef.current.enqueue(async () => {
      setIsLoading(true);
      setIsSending(true);

      try {
        // Get current messages including the new user message
        const currentMessages = await new Promise<Message[]>((resolve) => {
          setMessages((prev) => {
            resolve(prev);
            return prev;
          });
        });

        const response = await sendRoleplayMessage({
          messages: currentMessages,
          missionObjective: scenario.missionObjective,
          characterPersona: scenario.characterPersona,
          scenarioContext: scenario.scenarioSetting,
          missionKeyPhrases: scenario.missionKeyPhrases,
        });

        if (response.error) {
          // Show error in chat as a system message
          const errorMessage: Message = {
            id: generateId(),
            role: 'system',
            content: `⚠️ ${response.error}`,
            timestamp: Date.now(),
          };
          setMessages((prev) => [...prev, errorMessage]);
          setError(response.error);
        } else {
          // Append assistant message
          const assistantMessage: Message = {
            id: generateId(),
            role: 'assistant',
            content: response.reply,
            timestamp: Date.now(),
            audioUrl: null,
          };
          setMessages((prev) => [...prev, assistantMessage]);

          // Check mission completion
          if (response.missionComplete && missionStatus !== 'completed') {
            setMissionStatus('completed');

            // Record roleplay progress
            recordActivity('roleplay', 'Cantonese', 'Cafe Ordering');

            // Add congratulations system message
            const congratsMessage: Message = {
              id: generateId(),
              role: 'system',
              content: '🎉 Congratulations! You completed the mission! Well done on your Cantonese ordering skills!',
              timestamp: Date.now(),
            };
            setMessages((prev) => [...prev, congratsMessage]);
          }

          // Synthesize TTS for the Cantonese portion
          const cantoneseText = extractCantoneseText(response.reply);
          if (cantoneseText) {
            const audioUrl = await synthesizeSpeech(cantoneseText);
            if (audioUrl) {
              // Store audioUrl on the message
              setMessages((prev) =>
                prev.map((msg) =>
                  msg.id === assistantMessage.id ? { ...msg, audioUrl } : msg
                )
              );
              // Auto-play the audio
              playAudio(audioUrl, assistantMessage.id);
            }
          }
        }
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'An unexpected error occurred';
        const errorMessage: Message = {
          id: generateId(),
          role: 'system',
          content: `⚠️ ${message}`,
          timestamp: Date.now(),
        };
        setMessages((prev) => [...prev, errorMessage]);
        setError(message);
      } finally {
        setIsLoading(false);
        setIsSending(false);
      }
    });
  }, [inputText, clearTranscript, scenario, missionStatus, playAudio]);

  /** Retry last failed message */
  const handleRetry = useCallback(() => {
    // Remove the last error system message and retry
    setMessages((prev) => {
      const lastSystemIdx = prev.findLastIndex((m) => m.role === 'system' && m.content.startsWith('⚠️'));
      if (lastSystemIdx >= 0) {
        return prev.filter((_, idx) => idx !== lastSystemIdx);
      }
      return prev;
    });
    setError(null);

    // Find the last user message and resend
    const lastUserMessage = [...messages].reverse().find((m) => m.role === 'user');
    if (lastUserMessage) {
      setInputText(lastUserMessage.content);
      // Remove the last user message so handleSend re-adds it
      setMessages((prev) => prev.filter((m) => m.id !== lastUserMessage.id));
      // Trigger send on next tick after state updates
      setTimeout(() => {
        handleSend();
      }, 0);
    }
  }, [messages, handleSend]);

  /** Handle Enter key in input */
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        handleSend();
      }
    },
    [handleSend]
  );

  // Determine live transcript for ChatWindow preview
  const liveTranscript = isRecording ? (partialTranscript || transcript || null) : null;

  // Detect if transcribe error is a microphone permission denied error
  const isMicPermissionDenied = transcribeError
    ? /permission|denied|not allowed|notallowederror/i.test(transcribeError)
    : false;

  // If browser is not compatible, show a full-page message
  if (!isBrowserCompatible) {
    return (
      <div className="min-h-screen bg-background text-on-surface font-body flex items-center justify-center p-8">
        <div className="max-w-md text-center space-y-4" role="alert" aria-live="assertive">
          <AlertTriangle size={48} className="mx-auto text-yellow-400" />
          <h1 className="text-xl font-bold text-on-surface">Modern Browser Required</h1>
          <p className="text-on-surface-variant">
            This feature requires a modern browser with microphone support (MediaDevices API).
            Please use the latest version of Chrome, Firefox, Safari, or Edge.
          </p>
          <p className="text-on-surface-variant text-sm">
            You can still type messages using the text input if your browser supports WebSocket connections.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-surface font-body selection:bg-primary-container/30 relative flex">
      {/* Sidebar - hidden below 1024px */}
      <div className="hidden lg:block">
        <Sidebar />
      </div>

      <div className="flex-1 lg:ml-64 flex flex-col h-screen">
        {/* Top App Bar - 64px */}
        <header className="flex items-center justify-between px-10 h-16 bg-surface/80 backdrop-blur-xl border-b border-outline-variant/10 shrink-0">
          <DashboardNavbarLinks />
          <span className="text-[12px] font-bold tracking-[0.05em] text-on-surface-variant uppercase">
            {scenario.characterName} — {scenario.id.replace(/-/g, ' ')}
          </span>
        </header>

        {/* Mission Tracker Banner */}
        <MissionTracker 
          objective={scenario.missionObjective} 
          status={missionStatus} 
          hint={scenario.hint}
        />

        {/* Chat Window - fills remaining space */}
        <ChatWindow
          messages={messages}
          isLoading={isLoading}
          liveTranscript={liveTranscript}
          isRecording={isRecording}
          playingMessageId={playingMessageId}
          onReplayMessage={handleReplayMessage}
        />

        {/* Error with retry */}
        {error && (
          <div
            className="px-10 py-2 bg-red-500/10 border-t border-red-500/20 flex items-center justify-between"
            role="alert"
            aria-live="assertive"
          >
            <span className="text-red-400 text-sm">{error}</span>
            <button
              onClick={handleRetry}
              className="flex items-center gap-2 text-red-400 hover:text-red-300 text-sm font-bold uppercase tracking-wider"
              aria-label="Retry sending message"
              title="Retry sending message"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        )}

        {/* Transcribe error display */}
        {transcribeError && (
          <div
            className="px-10 py-2 bg-yellow-500/10 border-t border-yellow-500/20 flex items-center justify-between"
            role="alert"
            aria-live="assertive"
          >
            <div className="flex-1">
              <span className="text-yellow-400 text-sm font-medium">
                {isMicPermissionDenied
                  ? '🎤 Microphone permission denied. Please allow microphone access in your browser settings.'
                  : `⚠️ ${transcribeError}`}
              </span>
              {isMicPermissionDenied && (
                <p className="text-yellow-400/70 text-xs mt-1">
                  You can still type your messages using the text input below.
                </p>
              )}
            </div>
            <button
              onClick={handleStartRecording}
              className="flex items-center gap-2 text-yellow-400 hover:text-yellow-300 text-sm font-bold uppercase tracking-wider ml-4 shrink-0"
              aria-label="Retry voice recording"
              title="Retry voice recording"
            >
              <RefreshCw size={14} />
              Retry
            </button>
          </div>
        )}

        {/* Input Footer */}
        <footer className="p-6 bg-surface border-t border-outline-variant/20 shrink-0">
          <div className="max-w-4xl mx-auto flex items-center gap-4">
            {/* Text input */}
            <div className="flex-1 bg-surface-container border border-outline-variant/30 rounded-2xl p-2 flex items-center transition-colors focus-within:border-primary/50">
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type your response or click mic to speak Cantonese..."
                className="w-full bg-transparent border-none outline-none px-4 py-3 text-on-surface placeholder:text-on-surface-variant/50"
                aria-label="Type your Cantonese or English message"
                title="Message input"
              />
            </div>

            {/* Speak Button */}
            <SpeakButton
              isRecording={isRecording}
              onStartRecording={handleStartRecording}
              onStopRecording={handleStopRecording}
              disabled={isMicPermissionDenied}
            />

            {/* Send Button */}
            <button
              onClick={handleSend}
              disabled={!inputText.trim() || isSending}
              className="p-4 rounded-full bg-primary text-on-primary-container hover:brightness-110 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Send message"
              title="Send message"
            >
              <Send size={24} />
            </button>
          </div>
          <p className="text-center text-[10px] text-on-surface-variant font-bold uppercase tracking-widest mt-4">
            Powered by AWS Transcribe Streaming &amp; Bedrock
          </p>
        </footer>
      </div>
    </div>
  );
}
