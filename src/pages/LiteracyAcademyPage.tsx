import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Download,
  Volume2,
  VolumeX,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';
import { LITERACY_LESSONS } from '../../shared/data/lessons.ts';
import { apiRequest } from '../lib/api.ts';
import { useAppStore } from '../store/useAppStore.ts';

export const LiteracyAcademyPage: React.FC = () => {
  const { user, lessonProgress, recordLessonProgress } = useAppStore();
  const [searchParams] = useSearchParams();
  const lessonParam = searchParams.get('lesson');

  const [activeLessonId, setActiveLessonId] = useState(() => {
    if (lessonParam && LITERACY_LESSONS.some((l) => l.id === lessonParam)) {
      return lessonParam;
    }
    return LITERACY_LESSONS[0].id;
  });
  const [stepIndex, setStepIndex] = useState(0);
  const [mode, setMode] = useState<'learn' | 'quiz'>('learn');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [speechUnavailable, setSpeechUnavailable] = useState(false);
  const [certificateName, setCertificateName] = useState(user?.name || '');
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  useEffect(() => {
    const nextLesson = searchParams.get('lesson');
    if (nextLesson && LITERACY_LESSONS.some((l) => l.id === nextLesson)) {
      setActiveLessonId(nextLesson);
    }
  }, [searchParams]);

  const activeLesson =
    LITERACY_LESSONS.find((l) => l.id === activeLessonId) || LITERACY_LESSONS[0];
  const currentStep = activeLesson.steps[stepIndex] || activeLesson.steps[0];

  const completedCount = LITERACY_LESSONS.filter((l) => lessonProgress[l.id]?.completed).length;
  const progressPct = Math.round((completedCount / LITERACY_LESSONS.length) * 100);

  useEffect(() => {
    stopSpeech();
    setStepIndex(0);
    setMode('learn');
    setAnswers({});
    setQuizSubmitted(false);
  }, [activeLessonId]);

  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  };

  const speakText = (text: string) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      setSpeechUnavailable(true);
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-IN';
      utter.rate = 0.94;
      utter.onend = () => setSpeaking(false);
      utter.onerror = () => {
        setSpeaking(false);
        setSpeechUnavailable(true);
      };
      setSpeaking(true);
      window.speechSynthesis.speak(utter);
    } catch {
      setSpeechUnavailable(true);
      setSpeaking(false);
    }
  };

  const handleSubmitQuiz = () => {
    let correct = 0;
    for (const q of activeLesson.quiz) {
      if (answers[q.id] === q.correctIndex) correct++;
    }
    const score = Math.round((correct / activeLesson.quiz.length) * 100);
    setQuizSubmitted(true);
    recordLessonProgress(activeLesson.id, true, score);

    if (user) {
      apiRequest('/api/literacy/progress', {
        method: 'POST',
        body: JSON.stringify({
          lessonId: activeLesson.id,
          completed: true,
          quizScore: score,
        }),
      }).catch(() => {
        // Local progress is already saved
      });
    }
  };

  const handleDownloadCertificate = async () => {
    if (downloadingPdf) return;
    setDownloadingPdf(true);
    try {
      const { jsPDF } = await import('jspdf');
      const learnerName = (certificateName || user?.name || 'GramSeva Learner').trim();
      const doc = new jsPDF({ orientation: 'landscape', unit: 'pt', format: 'a4' });
      const w = doc.internal.pageSize.getWidth();
      const h = doc.internal.pageSize.getHeight();

    // Clean civic certificate frame
    doc.setFillColor(247, 248, 250);
    doc.rect(0, 0, w, h, 'F');
    doc.setDrawColor(12, 27, 51);
    doc.setLineWidth(6);
    doc.rect(28, 28, w - 56, h - 56);
    doc.setDrawColor(217, 91, 7);
    doc.setLineWidth(2);
    doc.rect(40, 40, w - 80, h - 80);

    doc.setTextColor(217, 91, 7);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.text('GRAMSEVA DIGITAL — DIGITAL LITERACY ACADEMY', w / 2, 98, { align: 'center' });

    doc.setTextColor(12, 27, 51);
    doc.setFontSize(34);
    doc.text('Certificate of Completion', w / 2, 152, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(15);
    doc.setTextColor(60, 74, 98);
    doc.text('This certifies that', w / 2, 204, { align: 'center' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(28);
    doc.setTextColor(15, 118, 110);
    doc.text(learnerName, w / 2, 254, { align: 'center' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(14);
    doc.setTextColor(60, 74, 98);
    doc.text(
      `has completed ${completedCount} of ${LITERACY_LESSONS.length} Rural Digital Literacy & Cyber Safety modules`,
      w / 2,
      304,
      { align: 'center' }
    );
    doc.text(
      'covering Smartphone Basics, Official .gov.in Portals, Safe UPI/BHIM Payments, DigiLocker, and Fraud Prevention.',
      w / 2,
      328,
      { align: 'center' }
    );

    const dateStr = new Date().toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
    });
    doc.setFontSize(12);
    doc.text(`Issued on: ${dateStr}`, 90, h - 92);
    doc.text('Community Service Project · Dept. of CSE, SITAM, Vizianagaram', w - 90, h - 92, {
      align: 'right',
    });

      doc.save(`GramSeva-Digital-Certificate-${learnerName.replace(/\s+/g, '-')}.pdf`);
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div className="max-w-3xl">
          <p className="text-xs font-semibold text-[#15803D] dark:text-[#22C55E]">
            Large Text · Audio Narration · Downloadable PDF Certificate
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Digital Literacy Academy
          </h1>
          <p className="mt-3 text-base text-[var(--text-secondary)]">
            Learn everyday digital skills at your own pace with spoken audio guidance, short quizzes, and earned achievement badges.
          </p>
        </div>

        {/* Progress Summary */}
        <div className="w-full max-w-xs rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4">
          <div className="flex items-baseline justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">Academy Progress</span>
            <span className="font-mono-tabular font-bold text-[#15803D] dark:text-[#22C55E]">
              {completedCount}/{LITERACY_LESSONS.length} ({progressPct}%)
            </span>
          </div>
          <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-surface-muted)]">
            <div
              className="h-full rounded-full bg-[#15803D] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Module Selector Sidebar */}
        <aside className="space-y-2.5 lg:col-span-4">
          {LITERACY_LESSONS.map((lesson) => {
            const prog = lessonProgress[lesson.id];
            const isSelected = lesson.id === activeLesson.id;
            return (
              <button
                key={lesson.id}
                type="button"
                onClick={() => setActiveLessonId(lesson.id)}
                className={`w-full rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? 'border-[#D95B07] bg-[var(--bg-surface)] shadow-sm'
                    : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]/70 hover:bg-[var(--bg-surface)]'
                }`}
              >
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>
                    Lesson 0{lesson.order} · {lesson.durationMinutes} min · {lesson.level}
                  </span>
                  {prog?.completed && (
                    <CheckCircle2 className="h-4 w-4 text-[#15803D] dark:text-[#22C55E]" />
                  )}
                </div>
                <p className="mt-1.5 font-display text-base font-semibold text-[var(--text-primary)]">
                  {lesson.title}
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Badge: {lesson.badgeName}
                  {prog?.completed ? ` · Best quiz: ${prog.quizScore}%` : ''}
                </p>
              </button>
            );
          })}
        </aside>

        {/* Active Lesson & Quiz Stage */}
        <section className="space-y-6 lg:col-span-8">
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-5">
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  Lesson 0{activeLesson.order} · Badge: {activeLesson.badgeName}
                </p>
                <h2 className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]">
                  {activeLesson.title}
                </h2>
              </div>

              <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-surface-muted)] p-1">
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setMode('learn');
                  }}
                  className={`min-h-[38px] rounded-md px-3.5 text-xs font-semibold transition ${
                    mode === 'learn'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Lesson Steps
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setMode('quiz');
                  }}
                  className={`min-h-[38px] rounded-md px-3.5 text-xs font-semibold transition ${
                    mode === 'quiz'
                      ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                      : 'text-[var(--text-secondary)]'
                  }`}
                >
                  Quick Quiz ({activeLesson.quiz.length})
                </button>
              </div>
            </div>

            {mode === 'learn' ? (
              <div className="mt-6 space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <span className="font-mono-tabular text-xs font-semibold text-[#D95B07] dark:text-[#F97316]">
                    Step {stepIndex + 1} of {activeLesson.steps.length}
                  </span>

                  <button
                    type="button"
                    onClick={() => (speaking ? stopSpeech() : speakText(currentStep.speechText))}
                    className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[#D95B07]"
                  >
                    {speaking ? <VolumeX className="h-4 w-4 text-[#D95B07]" /> : <Volume2 className="h-4 w-4 text-[#0F766E]" />}
                    {speaking ? 'Stop Audio' : 'Listen to Step'}
                  </button>
                </div>

                {speechUnavailable && (
                  <p className="text-xs text-[var(--text-muted)]">
                    Audio narration is unavailable in this browser; full readable instructions are displayed below.
                  </p>
                )}

                <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-6">
                  <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                    {currentStep.title}
                  </h3>
                  <p className="mt-3 text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
                    {currentStep.body}
                  </p>
                  <div className="mt-5 rounded-lg bg-[var(--bg-surface-muted)] p-4 text-sm text-[var(--text-primary)]">
                    <strong>Practical Tip:</strong> {currentStep.tip}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <button
                    type="button"
                    disabled={stepIndex === 0}
                    onClick={() => {
                      stopSpeech();
                      setStepIndex((i) => Math.max(0, i - 1));
                    }}
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-4 text-sm font-semibold text-[var(--text-primary)] disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>

                  {stepIndex < activeLesson.steps.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        setStepIndex((i) => i + 1);
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#D95B07] px-5 text-sm font-semibold text-white hover:bg-[#BE4D04]"
                    >
                      Next Step
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeech();
                        setMode('quiz');
                      }}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#15803D] px-5 text-sm font-semibold text-white hover:bg-[#166534]"
                    >
                      Take Lesson Quiz
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-6 space-y-6">
                {activeLesson.quiz.map((q, qIdx) => {
                  const chosen = answers[q.id];
                  const isCorrect = chosen === q.correctIndex;
                  return (
                    <div
                      key={q.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5"
                    >
                      <p className="font-display text-base font-semibold text-[var(--text-primary)]">
                        {qIdx + 1}. {q.question}
                      </p>
                      <div className="mt-3 space-y-2">
                        {q.options.map((opt, optIdx) => {
                          const selected = chosen === optIdx;
                          return (
                            <label
                              key={opt}
                              className={`flex min-h-[44px] cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm transition ${
                                selected
                                  ? 'border-[#D95B07] bg-[var(--bg-surface)] text-[var(--text-primary)]'
                                  : 'border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface)]'
                              }`}
                            >
                              <input
                                type="radio"
                                name={q.id}
                                checked={selected}
                                onChange={() => setAnswers((a) => ({ ...a, [q.id]: optIdx }))}
                                className="accent-[#D95B07]"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>

                      {quizSubmitted && (
                        <p
                          className={`mt-3 text-xs font-medium ${
                            isCorrect
                              ? 'text-[#15803D] dark:text-[#22C55E]'
                              : 'text-red-600 dark:text-red-400'
                          }`}
                        >
                          {isCorrect ? 'Correct! ' : 'Review: '}
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}

                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={Object.keys(answers).length < activeLesson.quiz.length}
                    onClick={handleSubmitQuiz}
                    className="min-h-[46px] rounded-xl bg-[#D95B07] px-6 text-sm font-semibold text-white transition hover:bg-[#BE4D04] disabled:opacity-45"
                  >
                    Check Answers & Earn Badge
                  </button>
                  {quizSubmitted && (
                    <span className="text-sm font-semibold text-[#15803D] dark:text-[#22C55E]">
                      Badge unlocked: {activeLesson.badgeName} ({lessonProgress[activeLesson.id]?.quizScore ?? 0}%)
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Badges & PDF Certificate Generator */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h3 className="flex items-center gap-2 font-display text-lg font-semibold text-[var(--text-primary)]">
                  <Award className="h-5 w-5 text-[#D95B07]" />
                  Earned Badges & Completion Certificate
                </h3>
                <p className="mt-1 text-sm text-[var(--text-secondary)]">
                  Complete at least 1 lesson quiz (or all 6 for full mastery) to download your personalized PDF certificate.
                </p>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-3 text-xs">
              {LITERACY_LESSONS.map((l) => {
                const earned = Boolean(lessonProgress[l.id]?.completed);
                return (
                  <span
                    key={l.id}
                    className={`rounded-lg border px-3 py-1.5 font-medium ${
                      earned
                        ? 'border-[#15803D]/50 bg-[#15803D]/10 text-[#15803D] dark:text-[#22C55E]'
                        : 'border-[var(--border-subtle)] text-[var(--text-muted)]'
                    }`}
                  >
                    {l.badgeName} {earned ? '✓' : ''}
                  </span>
                );
              })}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[var(--border-subtle)] pt-5">
              <input
                type="text"
                value={certificateName}
                onChange={(e) => setCertificateName(e.target.value)}
                placeholder="Enter your name for the PDF certificate"
                aria-label="Name for PDF certificate"
                className="min-h-[44px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
              />
              <button
                type="button"
                disabled={completedCount === 0 || downloadingPdf}
                onClick={handleDownloadCertificate}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0C1B33] px-5 text-sm font-semibold text-white transition hover:bg-[#193259] disabled:opacity-45 dark:bg-[#F97316] dark:text-slate-950"
              >
                <Download className="h-4 w-4" />
                {downloadingPdf ? 'Generating PDF…' : 'Download PDF Certificate'}
              </button>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
