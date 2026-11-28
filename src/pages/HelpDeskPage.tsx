import React, { useEffect, useState } from 'react';
import { CheckCircle2, Search } from 'lucide-react';
import { grievanceCreateSchema } from '../../shared/schemas.ts';
import { AskGramSevaWidget } from '../components/AskGramSevaWidget.tsx';
import { apiRequest } from '../lib/api.ts';
import { useAppStore } from '../store/useAppStore.ts';

interface GrievanceRow {
  id: string;
  tracking_code: string;
  category: string;
  village: string;
  subject: string;
  description?: string;
  status: 'Submitted' | 'In Review' | 'Resolved';
  resolution?: string | null;
  created_at: string;
}

const CATEGORIES = [
  'Certificates & Land Records',
  'UPI / DBT Payments',
  'Aadhaar & DigiLocker',
  'PM-KISAN & Farmer Schemes',
  'Cyber Safety / Fraud Guidance',
  'Village CSC / Connectivity',
] as const;

export const HelpDeskPage: React.FC = () => {
  const { user } = useAppStore();
  const isStaff = Boolean(user && (user.role === 'admin' || user.role === 'volunteer'));

  const [tickets, setTickets] = useState<GrievanceRow[]>([]);
  const [form, setForm] = useState({
    category: CATEGORIES[0] as (typeof CATEGORIES)[number],
    village: '',
    subject: '',
    description: '',
  });
  const [formError, setFormError] = useState<string | null>(null);
  const [createdTicket, setCreatedTicket] = useState<GrievanceRow | null>(null);

  const [trackCode, setTrackCode] = useState('');
  const [trackedTicket, setTrackedTicket] = useState<GrievanceRow | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  const fetchTickets = () => {
    apiRequest<{ tickets: GrievanceRow[] }>('/api/grievances')
      .then((res) => setTickets(res.tickets))
      .catch(() => {});
  };

  useEffect(() => {
    fetchTickets();
  }, [user]);

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const parsed = grievanceCreateSchema.safeParse(form);
    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message || 'Please check your ticket details.');
      return;
    }

    try {
      const res = await apiRequest<{ ticket: GrievanceRow }>('/api/grievances', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setCreatedTicket(res.ticket);
      setForm({ category: CATEGORIES[0], village: '', subject: '', description: '' });
      fetchTickets();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to submit ticket.');
    }
  };

  const handleTrackLookup = async (e: React.FormEvent) => {
    e.preventDefault();
    setTrackError(null);
    setTrackedTicket(null);
    try {
      const res = await apiRequest<{ ticket: GrievanceRow }>(
        `/api/grievances/track/${encodeURIComponent(trackCode.trim())}`
      );
      setTrackedTicket(res.ticket);
    } catch (err) {
      setTrackError(err instanceof Error ? err.message : 'Tracking code not found.');
    }
  };

  const handleUpdateStatus = async (id: string, status: GrievanceRow['status']) => {
    try {
      await apiRequest(`/api/grievances/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({
          status,
          resolution:
            status === 'Resolved'
              ? 'Reviewed and assisted by GramSeva volunteer coordinator.'
              : 'Assigned to local volunteer desk for guidance.',
        }),
      });
      fetchTickets();
    } catch {
      // handled gracefully
    }
  };

  const statusStepIndex = (status: GrievanceRow['status']) =>
    status === 'Submitted' ? 0 : status === 'In Review' ? 1 : 2;

  return (
    <div className="space-y-10">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold text-[#D95B07] dark:text-[#F97316]">
          Citizen Assistance · AI Chat, Live Voice & Speech-to-Text Help Desk
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Grievance & AI Help Desk
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Chat or speak in real time with GramSeva AI in English, Telugu, or Hindi, transcribe your voice into a community help request without sharing Aadhaar/PINs, and track ticket progress.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Ticket Submission Form */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-7">
          <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
            Submit a Community Help Request
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Never include Aadhaar numbers, bank passwords, or OTPs. For formal ministry complaints, also see CPGRAMS (pgportal.gov.in).
          </p>

          <form onSubmit={handleSubmitTicket} className="mt-5 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="grv-cat" className="block text-xs font-semibold text-[var(--text-primary)]">
                  Service Category
                </label>
                <select
                  id="grv-cat"
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      category: e.target.value as (typeof CATEGORIES)[number],
                    }))
                  }
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="grv-village" className="block text-xs font-semibold text-[var(--text-primary)]">
                  Village / Mandal
                </label>
                <input
                  id="grv-village"
                  required
                  placeholder="e.g. Gajularega, Vizianagaram"
                  value={form.village}
                  onChange={(e) => setForm((f) => ({ ...f, village: e.target.value }))}
                  className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="grv-subject" className="block text-xs font-semibold text-[var(--text-primary)]">
                Short Subject
              </label>
              <input
                id="grv-subject"
                required
                placeholder="e.g. Need help checking PM-KISAN bank seeding"
                value={form.subject}
                onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="grv-desc" className="block text-xs font-semibold text-[var(--text-primary)]">
                  Describe the difficulty you faced
                </label>
                <span className="text-[11px] text-[var(--text-muted)]">
                  Tip: Use the Transcribe tab to dictate by voice
                </span>
              </div>
              <textarea
                id="grv-desc"
                required
                rows={4}
                placeholder="Explain what step was confusing or where the portal showed an error..."
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                className="mt-1 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 text-sm text-[var(--text-primary)]"
              />
            </div>

            {formError && (
              <p role="alert" className="text-xs font-semibold text-red-600 dark:text-red-400">
                {formError}
              </p>
            )}

            {createdTicket && (
              <div role="status" className="rounded-xl border border-[#15803D]/40 bg-[#15803D]/10 p-4 text-sm">
                <p className="flex items-center gap-2 font-semibold text-[#15803D] dark:text-[#22C55E]">
                  <CheckCircle2 className="h-4 w-4" />
                  Ticket Submitted — Tracking Code:{' '}
                  <span className="font-mono-tabular">{createdTicket.tracking_code}</span>
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Save this tracking code to check volunteer updates below.
                </p>
              </div>
            )}

            <button
              type="submit"
              className="min-h-[46px] rounded-xl bg-[#D95B07] px-6 text-sm font-semibold text-white transition hover:bg-[#BE4D04]"
            >
              Submit Help Ticket
            </button>
          </form>
        </section>

        {/* Embedded Ask GramSeva AI Hub (Chat, Live Voice & Transcribe) */}
        <section className="lg:col-span-5">
          <AskGramSevaWidget
            embedded
            onUseTranscriptInForm={(text) =>
              setForm((f) => ({
                ...f,
                description: f.description.trim() ? `${f.description.trim()}\n${text}` : text,
              }))
            }
          />
        </section>
      </div>

      {/* Status Tracker */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8">
        <h2 className="font-display text-xl font-bold text-[var(--text-primary)]">
          Track Ticket Status
        </h2>
        <form onSubmit={handleTrackLookup} className="mt-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="text"
              value={trackCode}
              onChange={(e) => setTrackCode(e.target.value)}
              placeholder="Enter tracking code (try GSD-2026-1042)"
              aria-label="Tracking code"
              className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-10 pr-4 font-mono-tabular text-sm text-[var(--text-primary)]"
            />
          </div>
          <button
            type="submit"
            className="min-h-[44px] rounded-xl bg-[#0C1B33] px-5 text-sm font-semibold text-white dark:bg-[#F97316] dark:text-slate-950"
          >
            Track Ticket
          </button>
        </form>

        {trackError && (
          <p role="alert" className="mt-3 text-xs font-semibold text-red-600 dark:text-red-400">
            {trackError}
          </p>
        )}

        {trackedTicket && (
          <div className="mt-5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                {trackedTicket.tracking_code}
              </span>
              <span>
                {trackedTicket.category} · {trackedTicket.village}
              </span>
            </div>
            <h3 className="mt-2 font-display text-lg font-semibold text-[var(--text-primary)]">
              {trackedTicket.subject}
            </h3>
            {trackedTicket.resolution && (
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                <strong>Update:</strong> {trackedTicket.resolution}
              </p>
            )}
            <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs font-semibold">
              {(['Submitted', 'In Review', 'Resolved'] as const).map((step, i) => {
                const active = i <= statusStepIndex(trackedTicket.status);
                return (
                  <div
                    key={step}
                    className={`rounded-lg py-2 ${
                      active
                        ? 'bg-[#15803D] text-white'
                        : 'bg-[var(--bg-surface-muted)] text-[var(--text-muted)]'
                    }`}
                  >
                    {step}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Recent Tickets Table */}
        <div className="mt-8">
          <h3 className="text-sm font-semibold text-[var(--text-primary)]">
            {isStaff ? 'All Community Tickets (Volunteer/Admin Queue)' : 'Recent Anonymized Help Requests'}
          </h3>
          <div className="mt-3 divide-y divide-[var(--border-subtle)] rounded-xl border border-[var(--border-subtle)]">
            {tickets.map((tk) => (
              <div
                key={tk.id}
                className="flex flex-wrap items-center justify-between gap-4 p-4 text-sm"
              >
                <div>
                  <p className="text-xs text-[var(--text-muted)]">
                    <span className="font-mono-tabular font-semibold text-[var(--text-primary)]">
                      {tk.tracking_code}
                    </span>{' '}
                    · {tk.category} · {tk.village}
                  </p>
                  <p className="mt-1 font-medium text-[var(--text-primary)]">{tk.subject}</p>
                  {tk.resolution && (
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{tk.resolution}</p>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                    {tk.status}
                  </span>
                  {isStaff && (
                    <select
                      aria-label={`Update status for ${tk.tracking_code}`}
                      value={tk.status}
                      onChange={(e) =>
                        handleUpdateStatus(tk.id, e.target.value as GrievanceRow['status'])
                      }
                      className="min-h-[36px] rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2 text-xs text-[var(--text-primary)]"
                    >
                      <option value="Submitted">Submitted</option>
                      <option value="In Review">In Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
