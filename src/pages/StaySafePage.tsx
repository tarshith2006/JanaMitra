import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, ExternalLink, PhoneCall, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import {
  DO_DONT_CARDS,
  SAFETY_QUIZ_QUESTIONS,
  SCAM_SCENARIOS,
} from '../../shared/data/safety.ts';
import { calculateSafetyScore } from '../../shared/schemas.ts';

export const StaySafePage: React.FC = () => {
  const [activeScenarioIdx, setActiveScenarioIdx] = useState(0);
  const [selectedChoiceIdx, setSelectedChoiceIdx] = useState<number | null>(null);

  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizFinished, setQuizFinished] = useState(false);

  const scenario = SCAM_SCENARIOS[activeScenarioIdx];
  const chosenAction =
    selectedChoiceIdx !== null ? scenario.choices[selectedChoiceIdx] : null;

  const correctQuizCount = SAFETY_QUIZ_QUESTIONS.filter(
    (q) => quizAnswers[q.id] === q.correctIndex
  ).length;
  const scoreSummary = calculateSafetyScore(correctQuizCount, SAFETY_QUIZ_QUESTIONS.length);

  return (
    <div className="space-y-12">
      {/* Header & Emergency Banner */}
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#D95B07] dark:text-[#F97316]">
            Data Privacy & Fraud Awareness
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Stay Safe Online
          </h1>
          <p className="mt-3 text-base text-[var(--text-secondary)]">
            Practice spotting real-world rural cyber scams before they happen, review essential privacy habits, and learn how to report online fraud immediately.
          </p>
        </div>

        <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold text-red-700 dark:text-red-300">
            <PhoneCall className="h-4 w-4" />
            National Cybercrime Helpline: <span className="font-mono-tabular text-base">1930</span>
          </p>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              href="https://www.mha.gov.in/en/divisionofmha/cyber-and-information-security-cis-division"
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] underline"
            >
              MHA Cyber Safety Division
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
            <a
              href="https://cybercrime.gov.in/"
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-secondary)] underline"
            >
              cybercrime.gov.in (India Direct)
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </div>

      {/* 1. Interactive Scam Simulator */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
            01. Interactive Scam Simulator
          </h2>
          <div className="flex flex-wrap gap-2">
            {SCAM_SCENARIOS.map((sc, idx) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => {
                  setActiveScenarioIdx(idx);
                  setSelectedChoiceIdx(null);
                }}
                className={`min-h-[40px] rounded-lg px-3.5 text-xs font-semibold transition ${
                  idx === activeScenarioIdx
                    ? 'bg-[#0C1B33] text-white dark:bg-[#F97316] dark:text-slate-950'
                    : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
                }`}
              >
                {sc.channel}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Simulated Phone Message / Call */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[#0C1B33] p-6 text-white lg:col-span-6">
            <div className="flex items-center justify-between border-b border-white/15 pb-3 text-xs text-slate-300">
              <span>{scenario.channel}</span>
              <span className="font-mono-tabular">{scenario.senderLabel}</span>
            </div>
            <h3 className="mt-4 font-display text-xl font-semibold text-white">
              {scenario.title}
            </h3>
            <blockquote className="mt-4 rounded-xl border border-white/15 bg-white/10 p-4 text-sm leading-relaxed text-slate-100">
              {scenario.messagePreview}
            </blockquote>

            {chosenAction && (
              <div className="mt-5 rounded-xl border border-white/15 bg-white/5 p-4">
                <p className="text-xs font-semibold text-amber-300">Red Flags to Notice:</p>
                <ul className="mt-2 list-disc space-y-1 pl-4 text-xs text-slate-200">
                  {scenario.redFlags.map((rf) => (
                    <li key={rf}>{rf}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Decision Panel */}
          <div className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-6">
            <div>
              <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
                What would you do?
              </h3>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Select an action below to test your instinct safely.
              </p>

              <div className="mt-4 space-y-3">
                {scenario.choices.map((ch, idx) => {
                  const isPicked = selectedChoiceIdx === idx;
                  return (
                    <button
                      key={ch.label}
                      type="button"
                      onClick={() => setSelectedChoiceIdx(idx)}
                      className={`min-h-[48px] w-full rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                        isPicked
                          ? ch.isSafe
                            ? 'border-[#15803D] bg-[#15803D]/10 text-[var(--text-primary)]'
                            : 'border-red-500 bg-red-500/10 text-[var(--text-primary)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:border-[#D95B07]'
                      }`}
                    >
                      {ch.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {chosenAction && (
              <div
                role="status"
                className={`mt-5 rounded-xl border p-4 text-sm ${
                  chosenAction.isSafe
                    ? 'border-[#15803D]/40 bg-[#15803D]/10 text-[#15803D] dark:text-[#22C55E]'
                    : 'border-red-500/40 bg-red-500/10 text-red-700 dark:text-red-300'
                }`}
              >
                <p className="flex items-center gap-2 font-semibold">
                  {chosenAction.isSafe ? (
                    <ShieldCheck className="h-4 w-4 shrink-0" />
                  ) : (
                    <ShieldAlert className="h-4 w-4 shrink-0" />
                  )}
                  {chosenAction.isSafe ? 'Safe Choice' : 'High-Risk Action'}
                </p>
                <p className="mt-1 text-[var(--text-primary)]">{chosenAction.feedback}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 2. Do & Don't Cards */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
          02. Essential Cyber Safety Do’s and Don’ts
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {DO_DONT_CARDS.map((card) => (
            <div
              key={card.id}
              className="grid gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 sm:grid-cols-2"
            >
              <div className="rounded-xl bg-[#15803D]/10 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-[#15803D] dark:text-[#22C55E]">
                  <CheckCircle2 className="h-4 w-4" />
                  DO
                </p>
                <h3 className="mt-2 font-display text-sm font-semibold text-[var(--text-primary)]">
                  {card.doTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {card.doText}
                </p>
              </div>

              <div className="rounded-xl bg-red-500/10 p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold text-red-700 dark:text-red-400">
                  <XCircle className="h-4 w-4" />
                  DON’T
                </p>
                <h3 className="mt-2 font-display text-sm font-semibold text-[var(--text-primary)]">
                  {card.dontTitle}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {card.dontText}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Safety Score Quiz */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)]">
              03. Check Your Cyber Safety Score
            </h2>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">
              Answer 5 practical questions to test your readiness against online fraud.
            </p>
          </div>
          {quizFinished && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-2 text-right">
              <p className="font-mono-tabular text-2xl font-bold text-[#D95B07] dark:text-[#F97316]">
                {scoreSummary.percentage}%
              </p>
              <p className="text-xs font-semibold text-[var(--text-primary)]">{scoreSummary.level}</p>
            </div>
          )}
        </div>

        <div className="mt-6 space-y-5">
          {SAFETY_QUIZ_QUESTIONS.map((q, idx) => (
            <div
              key={q.id}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5"
            >
              <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                {idx + 1}. {q.question}
              </p>
              <div className="mt-3 space-y-2">
                {q.options.map((opt, optIdx) => (
                  <label
                    key={opt}
                    className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm text-[var(--text-primary)]"
                  >
                    <input
                      type="radio"
                      name={`safety-${q.id}`}
                      checked={quizAnswers[q.id] === optIdx}
                      onChange={() => setQuizAnswers((a) => ({ ...a, [q.id]: optIdx }))}
                      className="accent-[#D95B07]"
                    />
                    <span>{opt}</span>
                  </label>
                ))}
              </div>
              {quizFinished && (
                <p
                  className={`mt-2.5 text-xs font-medium ${
                    quizAnswers[q.id] === q.correctIndex
                      ? 'text-[#15803D] dark:text-[#22C55E]'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {quizAnswers[q.id] === q.correctIndex ? 'Correct — ' : 'Tip — '}
                  {q.explanation}
                </p>
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={Object.keys(quizAnswers).length < SAFETY_QUIZ_QUESTIONS.length}
            onClick={() => setQuizFinished(true)}
            className="min-h-[46px] rounded-xl bg-[#D95B07] px-6 text-sm font-semibold text-white transition hover:bg-[#BE4D04] disabled:opacity-45"
          >
            Calculate Safety Score
          </button>
          {quizFinished && (
            <button
              type="button"
              onClick={() => {
                setQuizAnswers({});
                setQuizFinished(false);
              }}
              className="min-h-[46px] rounded-xl border border-[var(--border-subtle)] px-5 text-sm font-semibold text-[var(--text-primary)]"
            >
              Retake Quiz
            </button>
          )}
        </div>
      </section>

      {/* 4. Cybercrime Reporting Guide */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[var(--text-primary)]">
          <AlertTriangle className="h-5 w-5 text-[#D95B07]" />
          04. How to Report Cyber Fraud Immediately
        </h2>
        <ol className="mt-4 grid gap-4 md:grid-cols-3">
          {[
            {
              step: 'Step 1 · Within 1 Hour',
              title: 'Call 1930 Immediately',
              desc: 'Dial toll-free 1930 with your transaction UTR number, date, and amount so authorities can alert banks to freeze the funds.',
            },
            {
              step: 'Step 2 · Save Evidence',
              title: 'Screenshot SMS & Call Logs',
              desc: 'Do not delete fraudulent SMS links, WhatsApp chats, or bank debit alerts. Keep screenshots ready for the complaint.',
            },
            {
              step: 'Step 3 · Official Portal',
              title: 'File on cybercrime.gov.in',
              desc: 'Register your complaint online at https://cybercrime.gov.in and also inform your bank branch to block compromised cards.',
            },
          ].map((item) => (
            <li
              key={item.step}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5"
            >
              <p className="font-mono-tabular text-xs font-semibold text-[#D95B07] dark:text-[#F97316]">
                {item.step}
              </p>
              <h3 className="mt-2 font-display text-base font-semibold text-[var(--text-primary)]">
                {item.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                {item.desc}
              </p>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
};
