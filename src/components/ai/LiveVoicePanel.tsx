import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Mic, MicOff, PhoneCall, PhoneOff, Volume2 } from 'lucide-react';
import {
  computeRmsLevel,
  downsampleTo16k,
  float32ToPcm16Base64,
  pcm16Base64ToFloat32,
} from '../../lib/audioUtils.ts';

export type VoiceRole = 'citizen_guide' | 'scheme_advisor' | 'cyber_safety_coach';
export type VoiceLang = 'en' | 'te' | 'hi';

interface LiveTurn {
  id: string;
  speaker: 'user' | 'assistant';
  text: string;
}

interface LiveVoicePanelProps {
  role: VoiceRole;
  lang: VoiceLang;
  compact?: boolean;
}

const VOICES = [
  { id: 'Zephyr', label: 'Zephyr (Warm)' },
  { id: 'Kore', label: 'Kore (Clear)' },
  { id: 'Puck', label: 'Puck (Friendly)' },
] as const;

export const LiveVoicePanel: React.FC<LiveVoicePanelProps> = ({ role, lang, compact = false }) => {
  const [status, setStatus] = useState<'idle' | 'connecting' | 'live'>('idle');
  const [muted, setMuted] = useState(false);
  const [voice, setVoice] = useState<(typeof VOICES)[number]['id']>('Zephyr');
  const [micLevel, setMicLevel] = useState(0);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [turns, setTurns] = useState<LiveTurn[]>([]);

  // Refs used inside audio & WebSocket callbacks to prevent stale closures
  const wsRef = useRef<WebSocket | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const inputCtxRef = useRef<AudioContext | null>(null);
  const outputCtxRef = useRef<AudioContext | null>(null);
  const processorRef = useRef<ScriptProcessorNode | null>(null);
  const sourceNodeRef = useRef<MediaStreamAudioSourceNode | null>(null);
  const mutedRef = useRef(false);
  const nextStartTimeRef = useRef(0);
  const activeSourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    mutedRef.current = muted;
  }, [muted]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [turns]);

  const stopPlaybackQueue = useCallback(() => {
    for (const src of activeSourcesRef.current) {
      try {
        src.stop();
      } catch {
        // Already ended
      }
    }
    activeSourcesRef.current.clear();
    if (outputCtxRef.current) {
      nextStartTimeRef.current = outputCtxRef.current.currentTime;
    } else {
      nextStartTimeRef.current = 0;
    }
    setIsAssistantSpeaking(false);
  }, []);

  const schedulePcm24kChunk = useCallback((base64Pcm: string) => {
    const outCtx = outputCtxRef.current;
    if (!outCtx) return;

    if (outCtx.state === 'suspended') {
      outCtx.resume().catch(() => {});
    }

    const float32 = pcm16Base64ToFloat32(base64Pcm);
    if (float32.length === 0) return;

    const buffer = outCtx.createBuffer(1, float32.length, 24000);
    buffer.getChannelData(0).set(float32);

    const src = outCtx.createBufferSource();
    src.buffer = buffer;
    src.connect(outCtx.destination);

    const now = outCtx.currentTime;
    const startAt = Math.max(now + 0.02, nextStartTimeRef.current);
    nextStartTimeRef.current = startAt + buffer.duration;

    activeSourcesRef.current.add(src);
    setIsAssistantSpeaking(true);

    src.onended = () => {
      activeSourcesRef.current.delete(src);
      if (activeSourcesRef.current.size === 0) {
        setIsAssistantSpeaking(false);
      }
    };

    src.start(startAt);
  }, []);

  const teardownSession = useCallback(() => {
    stopPlaybackQueue();

    if (processorRef.current) {
      processorRef.current.onaudioprocess = null;
      try {
        processorRef.current.disconnect();
      } catch {
        // ignore
      }
      processorRef.current = null;
    }

    if (sourceNodeRef.current) {
      try {
        sourceNodeRef.current.disconnect();
      } catch {
        // ignore
      }
      sourceNodeRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }

    if (inputCtxRef.current) {
      inputCtxRef.current.close().catch(() => {});
      inputCtxRef.current = null;
    }

    if (outputCtxRef.current) {
      outputCtxRef.current.close().catch(() => {});
      outputCtxRef.current = null;
    }

    if (wsRef.current) {
      const socket = wsRef.current;
      wsRef.current = null;
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        socket.close();
      }
    }

    setMicLevel(0);
    setMuted(false);
    setStatus('idle');
  }, [stopPlaybackQueue]);

  useEffect(() => {
    return () => {
      teardownSession();
    };
  }, [teardownSession]);

  const appendTranscript = useCallback((speaker: 'user' | 'assistant', chunk: string) => {
    const clean = chunk.trim();
    if (!clean) return;
    setTurns((prev) => {
      const last = prev[prev.length - 1];
      if (last && last.speaker === speaker) {
        const joined = `${last.text} ${clean}`.replace(/\s+/g, ' ').trim();
        return [...prev.slice(0, -1), { ...last, text: joined }];
      }
      return [...prev, { id: `${speaker}-${Date.now()}-${Math.random()}`, speaker, text: clean }];
    });
  }, []);

  const startVoiceSession = async () => {
    setError(null);
    setStatus('connecting');

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Microphone access is not supported in this browser.');
      setStatus('idle');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        },
      });
      streamRef.current = stream;

      const inputCtx = new AudioContext({ sampleRate: 16000 });
      const outputCtx = new AudioContext({ sampleRate: 24000 });
      await inputCtx.resume();
      await outputCtx.resume();
      inputCtxRef.current = inputCtx;
      outputCtxRef.current = outputCtx;
      nextStartTimeRef.current = outputCtx.currentTime;

      const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const wsUrl = `${protocol}://${window.location.host}/api/ai/live?role=${encodeURIComponent(role)}&lang=${encodeURIComponent(lang)}&voice=${encodeURIComponent(voice)}`;
      const ws = new WebSocket(wsUrl);
      wsRef.current = ws;

      ws.onopen = () => {
        const source = inputCtx.createMediaStreamSource(stream);
        const processor = inputCtx.createScriptProcessor(4096, 1, 1);
        sourceNodeRef.current = source;
        processorRef.current = processor;

        // Route through a muted gain node so mic input is not echoed to speakers
        const silentGain = inputCtx.createGain();
        silentGain.gain.value = 0;

        source.connect(processor);
        processor.connect(silentGain);
        silentGain.connect(inputCtx.destination);

        processor.onaudioprocess = (event) => {
          if (mutedRef.current || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) {
            setMicLevel(0);
            return;
          }
          const rawChannel = event.inputBuffer.getChannelData(0);
          setMicLevel(computeRmsLevel(rawChannel));
          const pcm16k = downsampleTo16k(rawChannel, inputCtx.sampleRate);
          const base64Audio = float32ToPcm16Base64(pcm16k);
          wsRef.current.send(JSON.stringify({ type: 'audio', data: base64Audio }));
        };
      };

      ws.onmessage = (event) => {
        let msg: {
          type?: string;
          data?: string;
          text?: string;
          message?: string;
        };
        try {
          msg = JSON.parse(event.data);
        } catch {
          return;
        }

        if (msg.type === 'ready') {
          setStatus('live');
        } else if (msg.type === 'audio' && msg.data) {
          schedulePcm24kChunk(msg.data);
        } else if (msg.type === 'interrupted') {
          stopPlaybackQueue();
        } else if (msg.type === 'inputTranscript' && msg.text) {
          appendTranscript('user', msg.text);
        } else if (msg.type === 'outputTranscript' && msg.text) {
          appendTranscript('assistant', msg.text);
        } else if (msg.type === 'error') {
          setError(msg.message || 'Voice conversation encountered an error.');
          teardownSession();
        } else if (msg.type === 'closed') {
          teardownSession();
        }
      };

      ws.onerror = () => {
        setError('Unable to connect to the live voice service. Please try again.');
        teardownSession();
      };

      ws.onclose = () => {
        if (wsRef.current === ws) {
          teardownSession();
        }
      };
    } catch (err) {
      const message =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Please allow microphone access in your browser.'
          : err instanceof Error
            ? err.message
            : 'Unable to start live voice conversation.';
      setError(message);
      teardownSession();
    }
  };

  const bars = [0.35, 0.7, 1, 0.85, 0.55, 0.9, 0.65, 0.4];

  return (
    <div className="flex h-full flex-col justify-between p-4">
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Real-Time Voice Conversation
            </p>
            <p className="text-[11px] text-[var(--text-muted)]">
              Speak naturally in English, Telugu, or Hindi — interrupt anytime.
            </p>
          </div>
          <select
            aria-label="Assistant voice"
            disabled={status !== 'idle'}
            value={voice}
            onChange={(e) => setVoice(e.target.value as (typeof VOICES)[number]['id'])}
            className="min-h-[32px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)] disabled:opacity-60"
          >
            {VOICES.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label}
              </option>
            ))}
          </select>
        </div>

        {/* Live Voice Visualizer Stage */}
        <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-5 text-center">
          <div className="flex h-12 items-end justify-center gap-1.5" aria-hidden="true">
            {bars.map((weight, idx) => {
              const activeLevel =
                status === 'live'
                  ? isAssistantSpeaking
                    ? 0.5 + weight * 0.5
                    : Math.max(0.18, micLevel * weight)
                  : 0.16;
              return (
                <span
                  key={idx}
                  className={`w-1.5 rounded-full transition-all duration-100 ${
                    status === 'live'
                      ? isAssistantSpeaking
                        ? 'bg-[#0F766E] dark:bg-[#2DD4BF]'
                        : 'bg-[#D95B07] dark:bg-[#F97316]'
                      : 'bg-[var(--border-subtle)]'
                  }`}
                  style={{ height: `${Math.round(activeLevel * 44)}px` }}
                />
              );
            })}
          </div>

          <p className="mt-3 text-xs font-semibold text-[var(--text-primary)]">
            {status === 'idle' && 'Tap Start Voice Call to speak with GramSeva'}
            {status === 'connecting' && 'Connecting live voice channel...'}
            {status === 'live' &&
              (isAssistantSpeaking
                ? 'GramSeva is speaking...'
                : muted
                  ? 'Microphone muted'
                  : 'Listening — ask about Aadhaar, UPI, PM-KISAN, or fraud safety')}
          </p>

          <div className="mt-4 flex items-center justify-center gap-2.5">
            {status === 'idle' ? (
              <button
                type="button"
                onClick={startVoiceSession}
                className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#15803D] px-5 text-xs font-semibold text-white transition hover:bg-[#166534]"
              >
                <PhoneCall className="h-4 w-4" />
                Start Voice Call
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setMuted((m) => !m)}
                  aria-label={muted ? 'Unmute microphone' : 'Mute microphone'}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold transition ${
                    muted
                      ? 'border-amber-500/50 bg-amber-500/15 text-amber-800 dark:text-amber-300'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  {muted ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
                  {muted ? 'Unmute' : 'Mute'}
                </button>
                <button
                  type="button"
                  onClick={teardownSession}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-red-600 px-4 text-xs font-semibold text-white transition hover:bg-red-700"
                >
                  <PhoneOff className="h-4 w-4" />
                  End Call
                </button>
              </>
            )}
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300"
          >
            {error}
          </p>
        )}

        {/* Live Scrolling Transcript */}
        <div
          ref={scrollRef}
          className="space-y-2 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-3 text-xs"
          style={{ maxHeight: compact ? '150px' : '190px', minHeight: '90px' }}
        >
          {turns.length === 0 ? (
            <p className="flex items-center gap-1.5 text-[var(--text-muted)]">
              <Volume2 className="h-3.5 w-3.5 shrink-0" />
              Live speech captions will appear here during your call.
            </p>
          ) : (
            turns.map((turn) => (
              <div
                key={turn.id}
                className={turn.speaker === 'user' ? 'text-right' : 'text-left'}
              >
                <span className="text-[10px] font-semibold uppercase tracking-wide text-[var(--text-muted)]">
                  {turn.speaker === 'user' ? 'You' : 'GramSeva'}
                </span>
                <p
                  className={`mt-0.5 inline-block max-w-[92%] rounded-lg px-2.5 py-1.5 leading-relaxed ${
                    turn.speaker === 'user'
                      ? 'bg-[#D95B07] text-white'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)]'
                  }`}
                >
                  {turn.text}
                </p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
