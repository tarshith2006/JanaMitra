import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  AudioLines,
  FileAudio,
  Loader2,
  MessageSquare,
  Mic,
  PhoneCall,
  RotateCcw,
  Send,
  Square,
  X,
  Zap,
} from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { blobToBase64, pickSupportedAudioMimeType } from '../lib/audioUtils.ts';
import { useAppStore } from '../store/useAppStore.ts';
import { AudioTranscriberPanel } from './ai/AudioTranscriberPanel.tsx';
import { LiveVoicePanel, type VoiceLang, type VoiceRole } from './ai/LiveVoicePanel.tsx';

type ActiveTab = 'chat' | 'voice' | 'transcribe';
type SpeedMode = 'standard' | 'fast';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  streaming?: boolean;
}

const ROLE_OPTIONS: Array<{ id: VoiceRole; label: string }> = [
  { id: 'citizen_guide', label: 'Citizen Guide' },
  { id: 'scheme_advisor', label: 'Scheme & Farmer Advisor' },
  { id: 'cyber_safety_coach', label: 'Cyber Safety Coach' },
];

const WELCOME_MESSAGES: Record<VoiceLang, string> = {
  en: 'Namaste! I am your GramSeva Digital assistant. Ask me anything about Aadhaar, UPI safety, DigiLocker, PM-KISAN, MeeSeva certificates, or switch to Live Voice to speak with me directly.',
  te: 'నమస్కారం! నేను మీ గ్రామ్‌సేవా డిజిటల్ సహాయకుడిని. ఆధార్, యూపీఐ భద్రత, డిజీలాకర్, పీఎం-కిసాన్ లేదా సర్టిఫికెట్ల గురించి అడగండి, లేదా లైవ్ వాయిస్‌లో నేరుగా మాట్లాడండి.',
  hi: 'नमस्ते! मैं आपका ग्रामसेवा डिजिटल सहायक हूँ। आधार, यूपीआई सुरक्षा, डिजिलॉकर, पीएम-किसान या प्रमाण पत्रों के बारे में पूछें, या लाइव वॉइस में सीधे बात करें।',
};

const QUICK_PROMPTS: Record<VoiceLang, string[]> = {
  en: ['How to use UPI safely?', 'PM-KISAN eligibility & status', 'How to report cyber fraud 1930?', 'Get certificates on DigiLocker'],
  te: ['యూపీఐ భద్రత నియమాలు ఏమిటి?', 'పీఎం-కిసాన్ అర్హత వివరాలు', 'సైబర్ మోసం 1930 ఫిర్యాదు', 'డిజీలాకర్ సర్టిఫికెట్ డౌన్‌లోడ్'],
  hi: ['यूपीआई सुरक्षित कैसे उपयोग करें?', 'पीएम-किसान पात्रता और स्टेटस', 'साइबर ठगी 1930 पर रिपोर्ट', 'डिजिलॉकर से प्रमाण पत्र कैसे पाएं?'],
};

interface AskGramSevaWidgetProps {
  embedded?: boolean;
  onUseTranscriptInForm?: (text: string) => void;
}

export const AskGramSevaWidget: React.FC<AskGramSevaWidgetProps> = ({
  embedded = false,
  onUseTranscriptInForm,
}) => {
  const { i18n } = useTranslation();
  const { chatbotOpen, setChatbotOpen } = useAppStore();
  const lang = (['en', 'te', 'hi'].includes(i18n.language) ? i18n.language : 'en') as VoiceLang;

  const [activeTab, setActiveTab] = useState<ActiveTab>('chat');
  const [role, setRole] = useState<VoiceRole>('citizen_guide');
  const [mode, setMode] = useState<SpeedMode>('standard');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    { id: 'welcome', role: 'model', text: WELCOME_MESSAGES[lang] },
  ]);
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  // Inline microphone dictation inside the Chat tab (uses gemini-3.5-transcribe)
  const [dictating, setDictating] = useState(false);
  const [dictateBusy, setDictateBusy] = useState(false);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, sending]);

  useEffect(() => {
    // Update welcome greeting if user switches language before sending any messages
    setMessages((prev) =>
      prev.length === 1 && prev[0]?.id === 'welcome'
        ? [{ id: 'welcome', role: 'model', text: WELCOME_MESSAGES[lang] }]
        : prev
    );
  }, [lang]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (micStreamRef.current) {
        micStreamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const stopDictationStream = () => {
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    recorderRef.current = null;
    setDictating(false);
  };

  const toggleInlineDictation = async () => {
    setChatError(null);
    if (dictating) {
      if (recorderRef.current && recorderRef.current.state !== 'inactive') {
        recorderRef.current.stop();
      } else {
        stopDictationStream();
      }
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setChatError('Microphone dictation is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      micStreamRef.current = stream;
      const mimeType = pickSupportedAudioMimeType();
      const recorder = new MediaRecorder(stream, { mimeType });
      chunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        const blob = new Blob(chunksRef.current, { type: mimeType });
        chunksRef.current = [];
        stopDictationStream();
        if (blob.size === 0) return;

        setDictateBusy(true);
        try {
          const audioBase64 = await blobToBase64(blob);
          const res = await apiRequest<{ transcript: string }>('/api/ai/transcribe', {
            method: 'POST',
            body: JSON.stringify({
              audioBase64,
              mimeType,
              languageHint: lang,
            }),
          });
          if (res.transcript) {
            setInput((prev) => (prev.trim() ? `${prev.trim()} ${res.transcript}` : res.transcript));
          } else {
            setChatError('Could not detect speech in that recording. Please try again.');
          }
        } catch (err) {
          setChatError(err instanceof Error ? err.message : 'Unable to transcribe your voice.');
        } finally {
          setDictateBusy(false);
        }
      };

      recorder.start();
      recorderRef.current = recorder;
      setDictating(true);
    } catch (err) {
      stopDictationStream();
      setChatError(
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Microphone permission was denied. Please allow mic access in your browser.'
          : 'Could not start microphone dictation.'
      );
    }
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    setChatError(null);
    setInput('');

    const userMsg: ChatMessage = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const assistantId = `m-${Date.now() + 1}`;

    // Build real conversation history excluding the static local welcome message
    const historyForServer = [...messages.filter((m) => m.id !== 'welcome'), userMsg].map((m) => ({
      role: m.role,
      text: m.text,
    }));

    setMessages((prev) => [
      ...prev,
      userMsg,
      { id: assistantId, role: 'model', text: '', streaming: true },
    ]);
    setSending(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'GramSeva',
        },
        body: JSON.stringify({
          messages: historyForServer,
          role,
          mode,
          lang,
          stream: true,
        }),
        signal: controller.signal,
      });

      const contentType = response.headers.get('content-type') || '';
      if (!response.ok) {
        const errPayload = await response.json().catch(() => null);
        throw new Error(
          errPayload?.error?.message || `Chat request failed with status ${response.status}.`
        );
      }

      if (!contentType.includes('text/event-stream') || !response.body) {
        const data = await response.json();
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantId ? { ...m, text: data.reply || '', streaming: false } : m
          )
        );
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const chunk of events) {
          const line = chunk.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;

          let parsed: { delta?: string; done?: boolean; error?: string };
          try {
            parsed = JSON.parse(jsonStr);
          } catch {
            continue;
          }

          if (parsed.error) {
            throw new Error(parsed.error);
          }

          if (parsed.delta) {
            const deltaText = parsed.delta;
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, text: m.text + deltaText } : m))
            );
          }

          if (parsed.done) {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantId ? { ...m, streaming: false } : m))
            );
          }
        }
      }

      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, streaming: false } : m))
      );
    } catch (err) {
      if (err instanceof Error && err.name === 'AbortError') return;
      const errMessage =
        err instanceof Error ? err.message : 'Unable to reach the GramSeva AI assistant.';
      setChatError(errMessage);
      // Remove empty assistant placeholder if nothing streamed
      setMessages((prev) =>
        prev
          .map((m) => (m.id === assistantId ? { ...m, streaming: false } : m))
          .filter((m) => !(m.id === assistantId && !m.text.trim()))
      );
    } finally {
      setSending(false);
    }
  };

  const resetConversation = () => {
    abortRef.current?.abort();
    setSending(false);
    setChatError(null);
    setMessages([{ id: 'welcome', role: 'model', text: WELCOME_MESSAGES[lang] }]);
  };

  const handleTranscriptToChat = (transcript: string) => {
    setActiveTab('chat');
    void sendMessage(transcript);
  };

  const panelContent = (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      {/* Header + Mode Tabs */}
      <div className="border-b border-[var(--border-subtle)] bg-[#0C1B33] px-4 pt-3 pb-2.5 text-white">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-sm font-semibold">Ask GramSeva AI</h3>
            <p className="text-[11px] text-slate-300">Chat · Live Voice · Speech-to-Text</p>
          </div>
          <div className="flex items-center gap-1">
            {activeTab === 'chat' && (
              <button
                type="button"
                onClick={resetConversation}
                title="Start new conversation"
                aria-label="Reset conversation"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            )}
            {!embedded && (
              <button
                type="button"
                onClick={() => setChatbotOpen(false)}
                aria-label="Close Ask GramSeva assistant"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* 3-Feature Navigation Tabs */}
        <div role="tablist" aria-label="Assistant mode" className="mt-2.5 grid grid-cols-3 gap-1 rounded-lg bg-white/10 p-1 text-xs font-semibold">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'chat'}
            onClick={() => setActiveTab('chat')}
            className={`inline-flex min-h-[32px] items-center justify-center gap-1 rounded-md transition ${
              activeTab === 'chat'
                ? 'bg-[#D95B07] text-white'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5" />
            Chat
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'voice'}
            onClick={() => setActiveTab('voice')}
            className={`inline-flex min-h-[32px] items-center justify-center gap-1 rounded-md transition ${
              activeTab === 'voice'
                ? 'bg-[#15803D] text-white'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
            }`}
          >
            <PhoneCall className="h-3.5 w-3.5" />
            Live Voice
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'transcribe'}
            onClick={() => setActiveTab('transcribe')}
            className={`inline-flex min-h-[32px] items-center justify-center gap-1 rounded-md transition ${
              activeTab === 'transcribe'
                ? 'bg-[#0F766E] text-white'
                : 'text-slate-200 hover:bg-white/10 hover:text-white'
            }`}
          >
            <FileAudio className="h-3.5 w-3.5" />
            Transcribe
          </button>
        </div>

        {/* Role & Speed Selector Bar (visible for Chat & Live Voice) */}
        {activeTab !== 'transcribe' && (
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
            <label className="flex items-center gap-1.5 text-slate-300">
              <span>Role:</span>
              <select
                aria-label="Assistant role"
                value={role}
                onChange={(e) => setRole(e.target.value as VoiceRole)}
                className="rounded-md border border-white/20 bg-slate-900/80 px-2 py-1 text-[11px] font-medium text-white"
              >
                {ROLE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.id}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </label>

            {activeTab === 'chat' && (
              <button
                type="button"
                onClick={() => setMode((m) => (m === 'standard' ? 'fast' : 'standard'))}
                title="Switch between balanced and fast response mode"
                className={`inline-flex items-center gap-1 rounded-md border px-2 py-1 text-[11px] font-medium transition ${
                  mode === 'fast'
                    ? 'border-amber-400/60 bg-amber-400/20 text-amber-200'
                    : 'border-white/20 bg-white/10 text-slate-200 hover:bg-white/15'
                }`}
              >
                <Zap className="h-3 w-3" />
                {mode === 'fast' ? 'Fast Mode' : 'Standard'}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Active Tab Body */}
      {activeTab === 'chat' && (
        <>
          <div
            className="flex-1 space-y-3 overflow-y-auto p-4 text-sm"
            style={{ maxHeight: embedded ? '380px' : '320px', minHeight: '240px' }}
          >
            {messages.map((m) => (
              <div key={m.id} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                <div
                  className={`max-w-[88%] rounded-xl px-3.5 py-2.5 leading-relaxed whitespace-pre-wrap ${
                    m.role === 'user'
                      ? 'bg-[#D95B07] text-white'
                      : 'border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                  }`}
                >
                  {m.text || (
                    <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      Thinking...
                    </span>
                  )}
                </div>
              </div>
            ))}
            <div ref={threadEndRef} />
          </div>

          {chatError && (
            <div
              role="alert"
              className="mx-3 mb-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300"
            >
              {chatError}
            </div>
          )}

          <div className="border-t border-[var(--border-subtle)] px-3 py-2.5">
            <div className="mb-2 flex flex-wrap gap-1.5">
              {QUICK_PROMPTS[lang].map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => void sendMessage(q)}
                  className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs text-[var(--text-secondary)] transition hover:border-[#D95B07] hover:text-[var(--text-primary)] disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                void sendMessage(input);
              }}
              className="flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() => void toggleInlineDictation()}
                disabled={sending || dictateBusy}
                title={dictating ? 'Stop recording & transcribe' : 'Speak your question'}
                aria-label={dictating ? 'Stop voice dictation' : 'Dictate question with microphone'}
                className={`inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg border transition ${
                  dictating
                    ? 'border-red-500 bg-red-600 text-white'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[#D95B07] hover:text-[#D95B07]'
                }`}
              >
                {dictateBusy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : dictating ? (
                  <Square className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={sending}
                placeholder={
                  dictating
                    ? 'Listening... tap stop to transcribe'
                    : 'Ask about UPI, Aadhaar, PM-KISAN, 1930...'
                }
                aria-label="Ask GramSeva question"
                className="min-h-[42px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] disabled:opacity-60"
              />

              <button
                type="submit"
                disabled={sending || !input.trim()}
                aria-label="Send message"
                className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg bg-[#D95B07] text-white transition hover:bg-[#BE4D04] disabled:opacity-50"
              >
                {sending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </button>
            </form>
          </div>
        </>
      )}

      {activeTab === 'voice' && (
        <LiveVoicePanel role={role} lang={lang} compact={!embedded} />
      )}

      {activeTab === 'transcribe' && (
        <AudioTranscriberPanel
          lang={lang}
          onSendToChat={handleTranscriptToChat}
          onUseInForm={onUseTranscriptInForm}
        />
      )}
    </div>
  );

  if (embedded) return panelContent;

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {chatbotOpen ? (
        <div className="w-[min(395px,calc(100vw-2rem))] shadow-2xl">{panelContent}</div>
      ) : (
        <button
          type="button"
          onClick={() => setChatbotOpen(true)}
          aria-label="Open Ask GramSeva AI Assistant"
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0C1B33] px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#172e54] dark:bg-[#F97316] dark:text-slate-950 dark:hover:bg-[#fb923c]"
        >
          <AudioLines className="h-4 w-4" />
          <span className="whitespace-nowrap">Ask GramSeva AI</span>
        </button>
      )}
    </div>
  );
};
