import { useCallback, useEffect, useRef, useState } from 'react';
import { apiRequest } from '../lib/api.ts';
import { blobToBase64, pickSupportedAudioMimeType } from '../lib/audioUtils.ts';

export type VoiceLang = 'en' | 'te' | 'hi';

export const VOICE_LOCALE_MAP: Record<VoiceLang, string> = {
  en: 'en-IN',
  te: 'te-IN',
  hi: 'hi-IN',
};

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}

function cleanSpokenQuery(text: string): string {
  return text.replace(/^[.,!?;:।|\s]+|[.,!?;:।|\s]+$/g, '').trim();
}

export type VoiceErrorCode = 'permission_denied' | 'no_speech' | 'unsupported' | 'failed';

export interface UseVoiceSearchOptions {
  lang: VoiceLang;
  onTranscript: (text: string, isFinal: boolean) => void;
}

export interface UseVoiceSearchReturn {
  isSupported: boolean;
  isListening: boolean;
  isTranscribing: boolean;
  interimTranscript: string;
  errorCode: VoiceErrorCode | null;
  errorMessage: string | null;
  clearError: () => void;
  startListening: () => void;
  stopListening: () => void;
  toggleListening: () => void;
}

export function useVoiceSearch({
  lang,
  onTranscript,
}: UseVoiceSearchOptions): UseVoiceSearchReturn {
  const [isListening, setIsListening] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [errorCode, setErrorCode] = useState<VoiceErrorCode | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const autoStopTimerRef = useRef<number | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  const langRef = useRef<VoiceLang>(lang);

  onTranscriptRef.current = onTranscript;
  langRef.current = lang;

  const hasWebSpeech = Boolean(getSpeechRecognitionCtor());
  const hasMediaRecorder =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';
  const isSupported = hasWebSpeech || hasMediaRecorder;

  const clearTimersAndStream = useCallback(() => {
    if (autoStopTimerRef.current !== null) {
      window.clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    recorderRef.current = null;
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore already-stopped recognition
      }
      recognitionRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        clearTimersAndStream();
      }
    } else {
      clearTimersAndStream();
    }
    setIsListening(false);
  }, [clearTimersAndStream]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
        recognitionRef.current = null;
      }
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        try {
          recorderRef.current.stop();
        } catch {
          // ignore
        }
      }
      clearTimersAndStream();
    };
  }, [clearTimersAndStream]);

  const startMediaRecorderFallback = useCallback(async () => {
    if (!hasMediaRecorder) {
      setErrorCode('unsupported');
      setErrorMessage(null);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const mimeType = pickSupportedAudioMimeType();
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];
        clearTimersAndStream();
        setIsListening(false);

        if (audioBlob.size === 0) {
          setErrorCode('no_speech');
          return;
        }

        setIsTranscribing(true);
        try {
          const audioBase64 = await blobToBase64(audioBlob);
          const res = await apiRequest<{ transcript: string }>('/api/ai/transcribe', {
            method: 'POST',
            body: JSON.stringify({
              audioBase64,
              mimeType: mimeType || audioBlob.type || 'audio/webm',
              languageHint: langRef.current,
            }),
          });
          const cleaned = cleanSpokenQuery(res.transcript || '');
          if (!cleaned) {
            setErrorCode('no_speech');
          } else {
            onTranscriptRef.current(cleaned, true);
          }
        } catch (err) {
          setErrorCode('failed');
          setErrorMessage(err instanceof Error ? err.message : null);
        } finally {
          setIsTranscribing(false);
        }
      };

      recorder.start();
      recorderRef.current = recorder;
      setIsListening(true);
      setInterimTranscript('');

      // Auto-stop short voice search clips after 7 seconds
      autoStopTimerRef.current = window.setTimeout(() => {
        if (recorderRef.current && recorderRef.current.state !== 'inactive') {
          recorderRef.current.stop();
        }
      }, 7000);
    } catch (err) {
      clearTimersAndStream();
      setIsListening(false);
      if (err instanceof Error && err.name === 'NotAllowedError') {
        setErrorCode('permission_denied');
      } else {
        setErrorCode('failed');
        setErrorMessage(err instanceof Error ? err.message : null);
      }
    }
  }, [clearTimersAndStream, hasMediaRecorder]);

  const startListening = useCallback(() => {
    setErrorCode(null);
    setErrorMessage(null);
    setInterimTranscript('');

    const Ctor = getSpeechRecognitionCtor();
    if (Ctor) {
      try {
        const recognition = new Ctor();
        recognition.lang = VOICE_LOCALE_MAP[langRef.current] || 'en-IN';
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        let receivedFinal = false;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event) => {
          let finalText = '';
          let interimText = '';
          for (let i = event.resultIndex; i < event.results.length; i++) {
            const result = event.results[i];
            const piece = result[0]?.transcript || '';
            if (result.isFinal) {
              finalText += piece;
            } else {
              interimText += piece;
            }
          }

          if (interimText) {
            const cleanedInterim = cleanSpokenQuery(interimText);
            setInterimTranscript(cleanedInterim);
            if (cleanedInterim) {
              onTranscriptRef.current(cleanedInterim, false);
            }
          }

          if (finalText) {
            receivedFinal = true;
            const cleanedFinal = cleanSpokenQuery(finalText);
            setInterimTranscript('');
            if (cleanedFinal) {
              onTranscriptRef.current(cleanedFinal, true);
            }
          }
        };

        recognition.onerror = (event) => {
          const code = event.error;
          recognitionRef.current = null;
          setIsListening(false);
          setInterimTranscript('');

          if (code === 'not-allowed' || code === 'service-not-allowed') {
            setErrorCode('permission_denied');
            return;
          }
          if (code === 'no-speech') {
            setErrorCode('no_speech');
            return;
          }
          if (code === 'aborted') {
            return;
          }
          // Network or engine errors: seamlessly fall back to MediaRecorder + Gemini transcription
          if (hasMediaRecorder) {
            void startMediaRecorderFallback();
          } else {
            setErrorCode('failed');
          }
        };

        recognition.onend = () => {
          recognitionRef.current = null;
          setIsListening(false);
          if (!receivedFinal) {
            setInterimTranscript('');
          }
        };

        recognitionRef.current = recognition;
        recognition.start();
        return;
      } catch {
        recognitionRef.current = null;
      }
    }

    // Fallback when Web Speech API is unavailable
    void startMediaRecorderFallback();
  }, [hasMediaRecorder, startMediaRecorderFallback]);

  const toggleListening = useCallback(() => {
    if (isTranscribing) return;
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, isTranscribing, startListening, stopListening]);

  return {
    isSupported,
    isListening,
    isTranscribing,
    interimTranscript,
    errorCode,
    errorMessage,
    clearError: () => {
      setErrorCode(null);
      setErrorMessage(null);
    },
    startListening,
    stopListening,
    toggleListening,
  };
}
