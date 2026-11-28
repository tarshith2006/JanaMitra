import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { ExternalLink, MessageSquare, Send, X } from 'lucide-react';
import { getAskGramSevaReply, type SupportedLang } from '../../shared/data/chatbot.ts';
import { useAppStore } from '../store/useAppStore.ts';

interface ChatMessage {
  id: string;
  sender: 'bot' | 'user';
  text: string;
  links?: Array<{ label: string; to: string; external?: boolean }>;
}

const QUICK_PROMPTS: Record<SupportedLang, string[]> = {
  en: ['How to use UPI safely?', 'PM-KISAN status', 'Report cyber fraud 1930', 'DigiLocker certificates'],
  te: ['యూపీఐ భద్రత నియమాలు', 'పీఎం-కిసాన్ వివరాలు', 'సైబర్ మోసం 1930', 'డిజీలాకర్ సర్టిఫికెట్'],
  hi: ['यूपीआई सुरक्षा नियम', 'पीएम-किसान जानकारी', 'साइबर ठगी 1930', 'डिजिलॉकर प्रमाण पत्र'],
};

interface AskGramSevaWidgetProps {
  embedded?: boolean;
}

export const AskGramSevaWidget: React.FC<AskGramSevaWidgetProps> = ({ embedded = false }) => {
  const { i18n } = useTranslation();
  const { chatbotOpen, setChatbotOpen } = useAppStore();
  const lang = (['en', 'te', 'hi'].includes(i18n.language) ? i18n.language : 'en') as SupportedLang;

  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'welcome',
      sender: 'bot',
      text: getAskGramSevaReply('', lang).answer,
    },
  ]);

  const sendQuery = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;
    const reply = getAskGramSevaReply(trimmed, lang);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: 'user', text: trimmed },
      { id: `b-${Date.now() + 1}`, sender: 'bot', text: reply.answer, links: reply.suggestedLinks },
    ]);
    setInput('');
  };

  const panelContent = (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
      <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-[#0C1B33] px-4 py-3 text-white">
        <div>
          <h3 className="font-display text-sm font-semibold">Ask GramSeva</h3>
          <p className="text-xs text-slate-300">FAQ guide in English · తెలుగు · हिन्दी</p>
        </div>
        {!embedded && (
          <button
            type="button"
            onClick={() => setChatbotOpen(false)}
            aria-label="Close Ask GramSeva helper"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm" style={{ maxHeight: embedded ? '360px' : '320px' }}>
        {messages.map((m) => (
          <div key={m.id} className={m.sender === 'user' ? 'flex justify-end' : 'flex justify-start'}>
            <div
              className={`max-w-[88%] rounded-xl px-3.5 py-2.5 leading-relaxed ${
                m.sender === 'user'
                  ? 'bg-[#D95B07] text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
              }`}
            >
              <p>{m.text}</p>
              {m.links && m.links.length > 0 && (
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {m.links.map((lk) =>
                    lk.external ? (
                      <a
                        key={lk.to}
                        href={lk.to}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
                      >
                        {lk.label}
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <Link
                        key={lk.to}
                        to={lk.to}
                        onClick={() => !embedded && setChatbotOpen(false)}
                        className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[#D95B07] hover:underline dark:text-[#F97316]"
                      >
                        {lk.label}
                      </Link>
                    )
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      <div className="border-t border-[var(--border-subtle)] px-3 py-2">
        <div className="mb-2 flex flex-wrap gap-1.5">
          {QUICK_PROMPTS[lang].map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => sendQuery(q)}
              className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] px-2.5 py-1 text-xs text-[var(--text-secondary)] transition hover:border-[#D95B07] hover:text-[var(--text-primary)]"
            >
              {q}
            </button>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuery(input);
          }}
          className="flex items-center gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about UPI, Aadhaar, PM-KISAN, 1930..."
            aria-label="Ask GramSeva question"
            className="min-h-[42px] flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
          <button
            type="submit"
            aria-label="Send question"
            className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-lg bg-[#D95B07] text-white transition hover:bg-[#BE4D04]"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );

  if (embedded) return panelContent;

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {chatbotOpen ? (
        <div className="w-[min(360px,calc(100vw-2rem))] shadow-2xl">{panelContent}</div>
      ) : (
        <button
          type="button"
          onClick={() => setChatbotOpen(true)}
          aria-label="Open Ask GramSeva FAQ Assistant"
          className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#0C1B33] px-4 py-2.5 text-sm font-semibold text-white shadow-lg transition hover:bg-[#172e54] dark:bg-[#F97316] dark:text-slate-950 dark:hover:bg-[#fb923c]"
        >
          <MessageSquare className="h-4 w-4" />
          <span className="whitespace-nowrap">Ask GramSeva</span>
        </button>
      )}
    </div>
  );
};
