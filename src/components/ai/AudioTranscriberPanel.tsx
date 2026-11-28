import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy, FileAudio, Loader2, MessageSquare, Mic, Square, Upload } from 'lucide-react';
import { apiRequest } from '../../lib/api.ts';
import { blobToBase64, pickSupportedAudioMimeType } from '../../lib/audioUtils.ts';

interface AudioTranscriberPanelProps {
  lang: 'en' | 'te' | 'hi';
  onSendToChat?: (transcript: string) => void;
  onUseInForm?: (transcript: string) => void;
}

export const AudioTranscriberPanel: React.FC<AudioTranscriberPanelProps> = ({
  lang,
  onSendToChat,
  onUseInForm,
}) => {
  const [recording, setRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [transcribing, setTranscribing] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const timerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const cleanupRecording = () => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    recorderRef.current = null;
    setRecording(false);
  };

  useEffect(() => {
    return () => {
      cleanupRecording();
    };
  }, []);

  const submitAudioForTranscription = async (blob: Blob, mimeType: string) => {
    setError(null);
    setTranscribing(true);
    try {
      const audioBase64 = await blobToBase64(blob);
      const res = await apiRequest<{ transcript: string; model: string }>('/api/ai/transcribe', {
        method: 'POST',
        body: JSON.stringify({
          audioBase64,
          mimeType: mimeType || blob.type || 'audio/webm',
          languageHint: lang,
        }),
      });
      if (!res.transcript) {
        setError('No speech was detected in the recording. Please try speaking closer to the mic.');
      } else {
        setTranscript(res.transcript);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to transcribe audio right now. Please try again.'
      );
    } finally {
      setTranscribing(false);
    }
  };

  const startRecording = async () => {
    setError(null);
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setError('Microphone recording is not supported in this browser.');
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

      recorder.onstop = () => {
        const audioBlob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];
        cleanupRecording();
        if (audioBlob.size > 0) {
          void submitAudioForTranscription(audioBlob, mimeType);
        }
      };

      recorder.start();
      recorderRef.current = recorder;
      setElapsedSec(0);
      setRecording(true);
      timerRef.current = window.setInterval(() => {
        setElapsedSec((prev) => prev + 1);
      }, 1000);
    } catch (err) {
      cleanupRecording();
      setError(
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Please enable microphone access and try again.'
          : 'Could not access your microphone.'
      );
    }
  };

  const stopRecording = () => {
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      recorderRef.current.stop();
    } else {
      cleanupRecording();
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('audio/')) {
      setError('Please select a valid audio file (MP3, WAV, WebM, M4A, or OGG).');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError('Audio file must be under 8 MB.');
      return;
    }
    void submitAudioForTranscription(file, file.type);
  };

  const handleCopy = async () => {
    if (!transcript) return;
    try {
      await navigator.clipboard.writeText(transcript);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked in some iframes
    }
  };

  const formatTimer = (sec: number) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  return (
    <div className="flex h-full flex-col space-y-3 p-4">
      <div>
        <p className="text-xs font-semibold text-[var(--text-primary)]">
          Voice-to-Text Transcriber
        </p>
        <p className="text-[11px] text-[var(--text-muted)]">
          Record your question or complaint in English, Telugu, or Hindi, and convert speech into clean text.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
        {!recording ? (
          <button
            type="button"
            disabled={transcribing}
            onClick={startRecording}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#D95B07] px-4 text-xs font-semibold text-white transition hover:bg-[#BE4D04] disabled:opacity-60"
          >
            <Mic className="h-4 w-4" />
            Record from Microphone
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="inline-flex min-h-[42px] flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 text-xs font-semibold text-white transition hover:bg-red-700"
          >
            <Square className="h-3.5 w-3.5 fill-current" />
            Stop & Transcribe ({formatTimer(elapsedSec)})
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="audio/*"
          onChange={handleFileUpload}
          className="hidden"
        />
        <button
          type="button"
          disabled={recording || transcribing}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-muted)] disabled:opacity-50"
        >
          <Upload className="h-3.5 w-3.5" />
          Upload
        </button>
      </div>

      {transcribing && (
        <div className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 py-2.5 text-xs text-[var(--text-secondary)]">
          <Loader2 className="h-4 w-4 animate-spin text-[#D95B07]" />
          Transcribing audio...
        </div>
      )}

      {error && (
        <p
          role="alert"
          className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300"
        >
          {error}
        </p>
      )}

      <div className="flex-1 space-y-2">
        <label htmlFor="transcribed-output" className="flex items-center gap-1.5 text-[11px] font-semibold text-[var(--text-muted)]">
          <FileAudio className="h-3.5 w-3.5" />
          Transcribed Text
        </label>
        <textarea
          id="transcribed-output"
          rows={5}
          value={transcript}
          onChange={(e) => setTranscript(e.target.value)}
          placeholder="Your spoken words will appear here after recording stops..."
          className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3 text-sm leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
        />

        {transcript.trim() && (
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#D95B07]"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#15803D]" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
            {onSendToChat && (
              <button
                type="button"
                onClick={() => onSendToChat(transcript.trim())}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#0C1B33] px-3 text-xs font-semibold text-white transition hover:bg-[#172e54] dark:bg-[#F97316] dark:text-slate-950"
              >
                <MessageSquare className="h-3.5 w-3.5" />
                Ask Chatbot
              </button>
            )}
            {onUseInForm && (
              <button
                type="button"
                onClick={() => onUseInForm(transcript.trim())}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#15803D] px-3 text-xs font-semibold text-white transition hover:bg-[#166534]"
              >
                Use in Help Ticket
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
