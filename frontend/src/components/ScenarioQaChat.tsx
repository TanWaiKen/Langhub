/**
 * ScenarioQaChat — A self-contained QA chat panel for asking follow-up questions
 * about generated scenarios using the RAG Knowledge Base.
 */

import { useState, useRef, useEffect, useCallback } from 'react';
import { Send, Loader2, RotateCcw, MessageCircle, BookOpen } from 'lucide-react';
import { askQuestion, type Citation } from '../services/scenarioQaService';

/** A single message in the QA conversation */
interface QaMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  timestamp: number;
}

interface ScenarioQaChatProps {
  scenarioContext: string;
}

/** Maximum number of QA message pairs (user + assistant) kept in history */
const MAX_PAIRS = 50;

export default function ScenarioQaChat({ scenarioContext }: ScenarioQaChatProps) {
  const [messages, setMessages] = useState<QaMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastQuestionRef = useRef<string>('');

  // Auto-scroll chat container to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages, isLoading]);

  const isSubmitDisabled = !input.trim() || isLoading;

  /**
   * Trim conversation history to at most MAX_PAIRS question-answer pairs.
   * Each pair = 2 messages (user + assistant). Discards oldest when exceeded.
   */
  const trimHistory = useCallback((msgs: QaMessage[]): QaMessage[] => {
    const maxMessages = MAX_PAIRS * 2;
    if (msgs.length <= maxMessages) return msgs;
    return msgs.slice(msgs.length - maxMessages);
  }, []);

  const handleSubmit = async (questionOverride?: string) => {
    const question = questionOverride ?? input.trim();
    if (!question || isLoading) return;

    lastQuestionRef.current = question;
    setError(null);

    // Add user message
    const userMessage: QaMessage = {
      id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      role: 'user',
      content: question,
      timestamp: Date.now(),
    };

    setMessages((prev) => trimHistory([...prev, userMessage]));
    setInput('');
    setIsLoading(true);

    try {
      const response = await askQuestion({
        question,
        scenarioContext,
      });

      if (response.error) {
        setError(response.error);
      } else {
        const assistantMessage: QaMessage = {
          id: `assistant-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
          role: 'assistant',
          content: response.answer ?? '',
          citations: response.citations,
          timestamp: Date.now(),
        };

        setMessages((prev) => trimHistory([...prev, assistantMessage]));
      }
    } catch (e: unknown) {
      const message = e instanceof Error ? e.message : 'An unexpected error occurred';
      setError(message);
    } finally {
      setIsLoading(false);
      inputRef.current?.focus();
    }
  };

  const handleRetry = () => {
    if (lastQuestionRef.current) {
      setError(null);
      handleSubmit(lastQuestionRef.current);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey && !isSubmitDisabled) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="glass-panel rounded-2xl p-6 flex flex-col" data-testid="scenario-qa-chat">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 rounded-lg bg-secondary/10 border border-secondary/20 flex items-center justify-center">
          <MessageCircle size={16} className="text-secondary" />
        </div>
        <div>
          <h3 className="font-headline text-lg text-on-surface">Ask a Question</h3>
          <p className="text-[10px] text-on-surface-variant uppercase tracking-widest font-bold">
            RAG Knowledge Base
          </p>
        </div>
      </div>

      {/* Conversation History */}
      <div className="flex-1 overflow-y-auto max-h-[300px] space-y-4 mb-4 pr-1 scrollbar-thin">
        {messages.length === 0 && !isLoading && (
          <div className="text-center py-8 text-on-surface-variant/60">
            <BookOpen size={32} className="mx-auto mb-3 opacity-40" />
            <p className="text-sm">Ask follow-up questions about this scenario.</p>
            <p className="text-xs mt-1 opacity-60">Answers are grounded in dialect learning materials.</p>
          </div>
        )}

        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div
              className={`max-w-[85%] rounded-xl px-4 py-3 ${
                msg.role === 'user'
                  ? 'bg-primary/20 border border-primary/30 text-on-surface'
                  : 'bg-surface-container border border-outline-variant/20 text-on-surface'
              }`}
            >
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.content}</p>

              {/* Citations */}
              {msg.citations && msg.citations.length > 0 && (
                <div className="mt-3 pt-3 border-t border-outline-variant/10 space-y-2">
                  <p className="text-[9px] font-bold text-on-surface-variant uppercase tracking-widest">
                    Sources
                  </p>
                  {msg.citations.map((citation, idx) => (
                    <div
                      key={idx}
                      className="bg-surface-dim/50 rounded-lg p-2 border border-outline-variant/10"
                    >
                      <p className="text-[10px] text-secondary font-bold truncate" title={citation.source}>
                        📄 {citation.source.split('/').pop()?.replace(/\+/g, ' ') || citation.source}
                      </p>
                      <p className="text-xs text-on-surface-variant mt-1 line-clamp-2 leading-relaxed">
                        {citation.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {/* Loading indicator */}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-surface-container border border-outline-variant/20 rounded-xl px-4 py-3 flex items-center gap-2">
              <Loader2 size={14} className="animate-spin text-secondary" />
              <span className="text-sm text-on-surface-variant">Searching knowledge base...</span>
            </div>
          </div>
        )}

        {/* Error message with retry */}
        {error && (
          <div className="flex justify-start">
            <div className="bg-red-500/5 border border-red-500/20 rounded-xl px-4 py-3 max-w-[85%]">
              <p className="text-sm text-red-400">{error}</p>
              <button
                onClick={handleRetry}
                className="mt-2 flex items-center gap-1.5 text-xs font-bold text-red-400 hover:text-red-300 transition-colors"
              >
                <RotateCcw size={12} />
                Retry
              </button>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Area */}
      <div className="flex items-center gap-3 pt-3 border-t border-outline-variant/10">
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={500}
          placeholder="Ask about this scenario..."
          disabled={isLoading}
          className="flex-1 bg-surface-dim border border-outline-variant/20 rounded-xl px-4 py-3 text-sm text-on-surface placeholder:text-on-surface-variant/50 outline-none focus:border-secondary/50 transition-colors disabled:opacity-50"
        />
        <button
          onClick={() => handleSubmit()}
          disabled={isSubmitDisabled}
          className="p-3 rounded-xl bg-secondary text-surface font-bold hover:brightness-110 active:scale-95 transition-all disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:brightness-100"
          aria-label="Send question"
        >
          <Send size={16} />
        </button>
      </div>

      {/* Character count */}
      {input.length > 400 && (
        <p className="text-[10px] text-on-surface-variant/60 text-right mt-1">
          {input.length}/500
        </p>
      )}
    </div>
  );
}
