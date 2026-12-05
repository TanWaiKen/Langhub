import { useState, useRef, useCallback } from 'react';
import {
  TranscribeStreamingClient,
  StartStreamTranscriptionCommand,
} from '@aws-sdk/client-transcribe-streaming';
import { fromCognitoIdentityPool } from '@aws-sdk/credential-provider-cognito-identity';

/**
 * Options for configuring the Transcribe Streaming session.
 */
export interface TranscribeStreamingOptions {
  languages: string[];
  vocabularyName?: string;
  enablePartialResults?: boolean;
}

export interface UseTranscribeStreamingReturn {
  isRecording: boolean;
  transcript: string;
  partialTranscript: string;
  error: string | null;
  startRecording: (optionsOrLanguageCode?: TranscribeStreamingOptions | string) => Promise<void>;
  stopRecording: () => void;
  setTranscript: (value: string | ((prev: string) => string)) => void;
  clearTranscript: () => void;
}

/** Convert Float32 samples to 16-bit PCM encoded as Uint8Array */
function pcmEncode(input: Float32Array): Uint8Array {
  const buffer = new ArrayBuffer(input.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  return new Uint8Array(buffer);
}

/** Downsample audio from source rate to target rate */
function downsampleBuffer(buffer: Float32Array, sourceRate: number, targetRate: number): Float32Array {
  if (sourceRate === targetRate) return buffer;
  const ratio = sourceRate / targetRate;
  const newLength = Math.round(buffer.length / ratio);
  const result = new Float32Array(newLength);
  for (let i = 0; i < newLength; i++) {
    const index = Math.round(i * ratio);
    result[i] = buffer[index];
  }
  return result;
}

export function useTranscribeStreaming(): UseTranscribeStreamingReturn {
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [partialTranscript, setPartialTranscript] = useState('');
  const [error, setError] = useState<string | null>(null);

  const audioContextRef = useRef<AudioContext | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const workletNodeRef = useRef<ScriptProcessorNode | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const audioBufferRef = useRef<Uint8Array[]>([]);
  const streamActiveRef = useRef(false);

  const startRecording = useCallback(async (optionsOrLanguageCode?: TranscribeStreamingOptions | string) => {
    let options: TranscribeStreamingOptions;
    if (typeof optionsOrLanguageCode === 'string') {
      options = { languages: [optionsOrLanguageCode] };
    } else if (optionsOrLanguageCode) {
      options = optionsOrLanguageCode;
    } else {
      options = { languages: ['en-US'] };
    }

    const { languages, vocabularyName, enablePartialResults = false } = options;

    try {
      setError(null);
      setTranscript('');
      setPartialTranscript('');

      // Temporary guest credentials from a Cognito identity pool, scoped to Transcribe streaming only
      const identityPoolId = import.meta.env.VITE_COGNITO_IDENTITY_POOL_ID;
      const region = import.meta.env.VITE_AWS_REGION || 'us-east-1';

      if (!identityPoolId) {
        throw new Error("VITE_COGNITO_IDENTITY_POOL_ID is not configured");
      }

      // 1. Get microphone
      const mediaStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = mediaStream;

      // 2. Set up Web Audio API to capture PCM
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(mediaStream);
      const processor = audioContext.createScriptProcessor(4096, 1, 1);
      workletNodeRef.current = processor;

      const TARGET_SAMPLE_RATE = 16000;
      audioBufferRef.current = [];
      streamActiveRef.current = true;

      processor.onaudioprocess = (e) => {
        if (!streamActiveRef.current) return;
        const inputData = e.inputBuffer.getChannelData(0);
        const downsampled = downsampleBuffer(inputData, audioContext.sampleRate, TARGET_SAMPLE_RATE);
        const pcm = pcmEncode(downsampled);
        audioBufferRef.current.push(pcm);
      };

      source.connect(processor);
      processor.connect(audioContext.destination);

      // 3. Create async generator that yields buffered PCM chunks
      const audioStream = async function* () {
        while (streamActiveRef.current) {
          // Wait a bit for audio to accumulate
          await new Promise((r) => setTimeout(r, 100));
          while (audioBufferRef.current.length > 0) {
            const chunk = audioBufferRef.current.shift()!;
            yield { AudioEvent: { AudioChunk: chunk } };
          }
        }
        // Flush remaining
        while (audioBufferRef.current.length > 0) {
          const chunk = audioBufferRef.current.shift()!;
          yield { AudioEvent: { AudioChunk: chunk } };
        }
      };

      // 4. Setup Transcribe client
      const client = new TranscribeStreamingClient({
        region,
        credentials: fromCognitoIdentityPool({ identityPoolId, clientConfig: { region } }),
      });

      abortControllerRef.current = new AbortController();

      // 5. Build command
      const commandInput: Record<string, unknown> = {
        MediaEncoding: 'pcm',
        MediaSampleRateHertz: TARGET_SAMPLE_RATE,
        AudioStream: audioStream(),
      };

      if (languages.length > 1) {
        commandInput.IdentifyLanguage = true;
        commandInput.LanguageOptions = languages.join(',');
      } else {
        commandInput.LanguageCode = languages[0];
      }

      if (vocabularyName) {
        commandInput.VocabularyName = vocabularyName;
      }

      const command = new StartStreamTranscriptionCommand(commandInput as any);

      setIsRecording(true);

      // 6. Send and listen
      const response = await client.send(command, {
        abortSignal: abortControllerRef.current.signal,
      });

      if (response.TranscriptResultStream) {
        for await (const event of response.TranscriptResultStream) {
          if (event.TranscriptEvent) {
            const results = event.TranscriptEvent.Transcript?.Results;
            if (results && results.length > 0) {
              const result = results[0];
              const text = result.Alternatives?.[0]?.Transcript;

              if (result.IsPartial) {
                if (enablePartialResults && text) {
                  setPartialTranscript(text);
                }
              } else {
                if (text) {
                  setTranscript((prev) => (prev ? prev + ' ' + text : text));
                }
                setPartialTranscript('');
              }
            }
          }
        }
      }
    } catch (err: any) {
      if (err.name !== 'AbortError') {
        console.error('[Transcribe] Error:', err);
        setError(err.message || 'Transcription failed');
      }
      setIsRecording(false);
    }
  }, []);

  const stopRecording = useCallback(() => {
    streamActiveRef.current = false;

    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }
    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach((t) => t.stop());
      mediaStreamRef.current = null;
    }
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsRecording(false);
    setPartialTranscript('');
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript('');
    setPartialTranscript('');
  }, []);

  return {
    isRecording,
    transcript,
    partialTranscript,
    error,
    startRecording,
    stopRecording,
    setTranscript,
    clearTranscript,
  };
}
