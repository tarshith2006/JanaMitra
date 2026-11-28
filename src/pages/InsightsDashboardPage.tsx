import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Download, Info, Lock } from 'lucide-react';
import { apiRequest } from '../lib/api.ts';
import { useAppStore } from '../store/useAppStore.ts';
import { SkeletonCard } from '../components/motion/MotionPrimitives.tsx';

interface SurveySummary {
  totalRespondents: number;
  isSmallSample: boolean;
  sampleNotice: string;
  smartphoneUsers: number;
  internetUsers: number;
  avgPaymentConfidence: number;
  awarenessPie: Array<{ name: string; value: number }>;
  degreeOfAwareness: Array<{ level: string; count: number }>;
  usageFrequency: Array<{ frequency: string; count: number }>;
  ageBreakdown: Array<{ ageGroup: string; count: number }>;
  problemsIdentified: Array<{ problem: string; count: number }>;
}

const PIE_COLORS = ['#0F766E', '#D95B07'];

export const InsightsDashboardPage: React.FC = () => {
  const { user, authChecked } = useAppStore();
  const [data, setData] = useState<SurveySummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const isAuthorized = Boolean(user && (user.role === 'admin' || user.role === 'volunteer'));

  useEffect(() => {
    if (!authChecked) return;
    if (!isAuthorized) {
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    apiRequest<SurveySummary>('/api/surveys/summary')
      .then(setData)
      .catch((err) => setError(err instanceof Error ? err.message : 'Unable to load dashboard insights.'))
      .finally(() => setLoading(false));
  }, [authChecked, isAuthorized]);

  if (!authChecked || loading) {
    return (
      <div className="space-y-6">
        <SkeletonCard className="h-24" />
        <div className="grid gap-6 md:grid-cols-2">
          <SkeletonCard className="h-72" />
          <SkeletonCard className="h-72" />
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    return (
      <div className="mx-auto my-12 max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-[#0C1B33] text-white dark:bg-[#F97316] dark:text-slate-950">
          <Lock className="h-6 w-6" />
        </div>
        <h1 className="mt-4 font-display text-2xl font-bold text-[var(--text-primary)]">
          Volunteer & Admin Insights Only
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
          Sign in with a <strong>Volunteer</strong> or <strong>Administrator</strong> account to view aggregated field survey analytics and export anonymized CSV data.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link
            to="/auth"
            className="inline-flex min-h-[44px] items-center rounded-xl bg-[#D95B07] px-5 text-sm font-semibold text-white hover:bg-[#BE4D04]"
          >
            Sign In / Register as Volunteer
          </Link>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-6 text-sm text-red-700 dark:text-red-300">
        {error || 'No survey summary available.'}
      </div>
    );
  }

  const n = data.totalRespondents;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
            Authorized Role: {user?.role} · Live SQLite Field Data
          </p>
          <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
            Field Survey Insights Dashboard
          </h1>
        </div>

        <a
          href="/api/surveys/export"
          download="gramseva-survey-responses.csv"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0C1B33] px-5 text-sm font-semibold text-white transition hover:bg-[#193259] dark:bg-[#F97316] dark:text-slate-950"
        >
          <Download className="h-4 w-4" />
          Export Anonymized CSV
        </a>
      </div>

      {/* Mandatory Small-Sample Statistical Honesty Notice */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-950 dark:text-amber-200"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0" />
        <p>
          <strong>Methodological Note (n = {n}):</strong> {data.sampleNotice} Charts report exact counts from recorded field questionnaires rather than population-wide claims.
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Total Respondents</p>
          <p className="mt-1 font-mono-tabular text-3xl font-bold text-[var(--text-primary)]">n = {n}</p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Smartphone Users</p>
          <p className="mt-1 font-mono-tabular text-3xl font-bold text-[#0F766E] dark:text-[#2DD4BF]">
            {data.smartphoneUsers} / {n}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Internet Users</p>
          <p className="mt-1 font-mono-tabular text-3xl font-bold text-[#15803D] dark:text-[#22C55E]">
            {data.internetUsers} / {n}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
          <p className="text-xs text-[var(--text-muted)]">Mean UPI Confidence</p>
          <p className="mt-1 font-mono-tabular text-3xl font-bold text-[#D95B07] dark:text-[#F97316]">
            {data.avgPaymentConfidence} / 5
          </p>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* 1. Awareness Pie */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Digital Service Awareness
            </h2>
            <span className="font-mono-tabular text-xs text-[var(--text-muted)]">n = {n}</span>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.awarenessPie}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={88}
                  label={({ name, value }) => `${name}: ${value}`}
                >
                  {data.awarenessPie.map((entry, idx) => (
                    <Cell key={entry.name} fill={PIE_COLORS[idx % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 2. Degree of Awareness Bar */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Degree of Awareness
            </h2>
            <span className="font-mono-tabular text-xs text-[var(--text-muted)]">n = {n}</span>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.degreeOfAwareness}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="level" fontSize={12} />
                <YAxis allowDecimals={false} fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" name="Respondents" fill="#D95B07" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 3. Usage Frequency Bar */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Service Usage Frequency
            </h2>
            <span className="font-mono-tabular text-xs text-[var(--text-muted)]">n = {n}</span>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.usageFrequency}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="frequency" fontSize={12} />
                <YAxis allowDecimals={false} fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" name="Respondents" fill="#0F766E" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 4. Age Group Breakdown */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Respondent Age-Group Breakdown
            </h2>
            <span className="font-mono-tabular text-xs text-[var(--text-muted)]">n = {n}</span>
          </div>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.ageBreakdown}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis dataKey="ageGroup" fontSize={12} />
                <YAxis allowDecimals={false} fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" name="Respondents" fill="#15803D" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        {/* 5. Problems Identified */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-2">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Problems Identified by Citizens (Multi-Select Counts)
            </h2>
            <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
              n = {n} respondents · small-sample field findings
            </span>
          </div>
          <div className="mt-4 h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data.problemsIdentified} layout="vertical" margin={{ left: 24, right: 24 }}>
                <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
                <XAxis type="number" allowDecimals={false} fontSize={12} />
                <YAxis type="category" dataKey="problem" width={165} fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" name="Mentions" fill="#0C1B33" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
};
