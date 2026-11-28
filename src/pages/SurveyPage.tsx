import React, { useState } from 'react';
import { CheckCircle2, CloudUpload, ShieldCheck, WifiOff } from 'lucide-react';
import { surveySchema, type SurveyInput } from '../../shared/schemas.ts';
import { useOnlineStatus } from '../hooks/useOnlineStatus.ts';
import { apiRequest } from '../lib/api.ts';
import { useAppStore } from '../store/useAppStore.ts';

const SERVICE_OPTIONS = [
  'Aadhaar / UIDAI',
  'UPI / BHIM',
  'DigiLocker',
  'PM-KISAN',
  'Revenue Certificates',
  'Land Records',
  'Social Pensions',
  'e-Gram Swaraj',
];

const PROBLEM_OPTIONS = [
  'Low digital literacy',
  'Language barrier',
  'Fear of online fraud',
  'Slow mobile internet',
  'Complicated steps',
  'No smartphone access',
  'Dependence on middlemen',
];

export const SurveyPage: React.FC = () => {
  const isOnline = useOnlineStatus();
  const { offlineSurveys, queueOfflineSurvey, clearOfflineSurveys } = useAppStore();

  const [form, setForm] = useState<SurveyInput>({
    ageGroup: '26-35',
    villageOrMandal: '',
    usesSmartphone: true,
    usesInternet: true,
    awarenessLevel: 'moderate',
    servicesAwareOf: ['Aadhaar / UIDAI'],
    usageFrequency: 'weekly',
    problemsFaced: ['Language barrier'],
    paymentConfidence: 3,
    preferredLanguage: 'te',
    consentGiven: false,
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const toggleArrayItem = (field: 'servicesAwareOf' | 'problemsFaced', value: string) => {
    setForm((prev) => {
      const list = prev[field];
      const next = list.includes(value) ? list.filter((i) => i !== value) : [...list, value];
      return { ...prev, [field]: next };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    const parsed = surveySchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please check your survey answers.');
      return;
    }

    if (!isOnline) {
      queueOfflineSurvey({
        ...parsed.data,
        submittedOfflineAt: new Date().toISOString(),
      });
      setSuccessMsg(
        'Saved safely on this device! It will automatically sync to the database when internet returns.'
      );
      setForm((f) => ({ ...f, villageOrMandal: '', consentGiven: false }));
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiRequest<{ message: string }>('/api/surveys', {
        method: 'POST',
        body: JSON.stringify(parsed.data),
      });
      setSuccessMsg(res.message);
      setForm((f) => ({ ...f, villageOrMandal: '', consentGiven: false }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit survey right now.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleManualSync = async () => {
    if (!isOnline || offlineSurveys.length === 0) return;
    try {
      const res = await apiRequest<{ syncedCount: number }>('/api/surveys/batch', {
        method: 'POST',
        body: JSON.stringify({ responses: offlineSurveys }),
      });
      clearOfflineSurveys();
      setSuccessMsg(`Synced ${res.syncedCount} queued offline survey response(s).`);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Manual sync failed.');
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      <div>
        <p className="text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
          Privacy by Design · Offline Sync Supported
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Rural Digital Governance Field Survey
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Replicating the SITAM Vizianagaram community field questionnaire to understand internet access, awareness gaps, and everyday barriers faced by rural citizens.
        </p>
      </div>

      {/* Privacy Notice */}
      <div className="flex items-start gap-3 rounded-xl border border-[#0F766E]/30 bg-[#0F766E]/10 p-4 text-sm text-[var(--text-primary)]">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]" />
        <p>
          <strong>Anonymous by design:</strong> Do not enter your name, phone number, or Aadhaar number. Responses are aggregated solely for community awareness planning.
        </p>
      </div>

      {/* Offline Queue Banner */}
      {offlineSurveys.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm">
          <span className="flex items-center gap-2 font-medium text-[var(--text-primary)]">
            <WifiOff className="h-4 w-4 text-amber-600" />
            {offlineSurveys.length} survey response(s) waiting to sync.
          </span>
          {isOnline && (
            <button
              type="button"
              onClick={handleManualSync}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#D95B07] px-3.5 text-xs font-semibold text-white"
            >
              <CloudUpload className="h-4 w-4" />
              Sync Now
            </button>
          )}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 sm:p-8"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="srv-age" className="block text-sm font-semibold text-[var(--text-primary)]">
              1. Age Group
            </label>
            <select
              id="srv-age"
              value={form.ageGroup}
              onChange={(e) =>
                setForm((f) => ({ ...f, ageGroup: e.target.value as SurveyInput['ageGroup'] }))
              }
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            >
              <option value="18-25">18–25 years</option>
              <option value="26-35">26–35 years</option>
              <option value="36-50">36–50 years</option>
              <option value="51-65">51–65 years</option>
              <option value="65+">65+ years</option>
            </select>
          </div>

          <div>
            <label htmlFor="srv-village" className="block text-sm font-semibold text-[var(--text-primary)]">
              2. Village or Mandal (No Personal ID)
            </label>
            <input
              id="srv-village"
              required
              placeholder="e.g. Nellimarla Mandal"
              value={form.villageOrMandal}
              onChange={(e) => setForm((f) => ({ ...f, villageOrMandal: e.target.value }))}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-sm font-semibold text-[var(--text-primary)]">3. Do you use a smartphone?</p>
            <div className="mt-3 flex gap-4 text-sm">
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  checked={form.usesSmartphone}
                  onChange={() => setForm((f) => ({ ...f, usesSmartphone: true }))}
                  className="accent-[#D95B07]"
                />
                Yes
              </label>
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  checked={!form.usesSmartphone}
                  onChange={() => setForm((f) => ({ ...f, usesSmartphone: false }))}
                  className="accent-[#D95B07]"
                />
                No
              </label>
            </div>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4">
            <p className="text-sm font-semibold text-[var(--text-primary)]">4. Do you use mobile internet?</p>
            <div className="mt-3 flex gap-4 text-sm">
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  checked={form.usesInternet}
                  onChange={() => setForm((f) => ({ ...f, usesInternet: true }))}
                  className="accent-[#D95B07]"
                />
                Yes
              </label>
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2">
                <input
                  type="radio"
                  checked={!form.usesInternet}
                  onChange={() => setForm((f) => ({ ...f, usesInternet: false }))}
                  className="accent-[#D95B07]"
                />
                No
              </label>
            </div>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="srv-awareness" className="block text-sm font-semibold text-[var(--text-primary)]">
              5. Awareness of Digital Governance Services
            </label>
            <select
              id="srv-awareness"
              value={form.awarenessLevel}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  awarenessLevel: e.target.value as SurveyInput['awarenessLevel'],
                }))
              }
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            >
              <option value="none">Not aware at all</option>
              <option value="low">Low (heard names only)</option>
              <option value="moderate">Moderate (used with help)</option>
              <option value="high">High (use independently)</option>
            </select>
          </div>

          <div>
            <label htmlFor="srv-freq" className="block text-sm font-semibold text-[var(--text-primary)]">
              6. How often do you use online govt/payment services?
            </label>
            <select
              id="srv-freq"
              value={form.usageFrequency}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  usageFrequency: e.target.value as SurveyInput['usageFrequency'],
                }))
              }
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            >
              <option value="never">Never</option>
              <option value="monthly">Once or twice a month</option>
              <option value="weekly">Weekly</option>
              <option value="daily">Daily</option>
            </select>
          </div>
        </div>

        {/* Services Known */}
        <fieldset>
          <legend className="text-sm font-semibold text-[var(--text-primary)]">
            7. Which services have you heard of or used?
          </legend>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {SERVICE_OPTIONS.map((srv) => (
              <label
                key={srv}
                className="flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              >
                <input
                  type="checkbox"
                  checked={form.servicesAwareOf.includes(srv)}
                  onChange={() => toggleArrayItem('servicesAwareOf', srv)}
                  className="accent-[#D95B07]"
                />
                {srv}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Problems Faced */}
        <fieldset>
          <legend className="text-sm font-semibold text-[var(--text-primary)]">
            8. Main problems faced when using digital services
          </legend>
          <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
            {PROBLEM_OPTIONS.map((prob) => (
              <label
                key={prob}
                className="flex min-h-[42px] cursor-pointer items-center gap-2.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-sm text-[var(--text-primary)]"
              >
                <input
                  type="checkbox"
                  checked={form.problemsFaced.includes(prob)}
                  onChange={() => toggleArrayItem('problemsFaced', prob)}
                  className="accent-[#D95B07]"
                />
                {prob}
              </label>
            ))}
          </div>
        </fieldset>

        {/* Payment Confidence & Language */}
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="srv-conf" className="block text-sm font-semibold text-[var(--text-primary)]">
              9. Confidence using UPI / Online Payments: <span className="font-mono-tabular text-[#D95B07]">{form.paymentConfidence}/5</span>
            </label>
            <input
              id="srv-conf"
              type="range"
              min={1}
              max={5}
              step={1}
              value={form.paymentConfidence}
              onChange={(e) => setForm((f) => ({ ...f, paymentConfidence: Number(e.target.value) }))}
              className="mt-3 w-full accent-[#D95B07]"
            />
            <div className="mt-1 flex justify-between text-[11px] text-[var(--text-muted)]">
              <span>1 · Not confident</span>
              <span>5 · Very confident</span>
            </div>
          </div>

          <div>
            <label htmlFor="srv-lang" className="block text-sm font-semibold text-[var(--text-primary)]">
              10. Preferred Language for Government Portals
            </label>
            <select
              id="srv-lang"
              value={form.preferredLanguage}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  preferredLanguage: e.target.value as SurveyInput['preferredLanguage'],
                }))
              }
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            >
              <option value="te">Telugu (తెలుగు)</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="en">English</option>
            </select>
          </div>
        </div>

        {/* Informed Consent */}
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 text-sm text-[var(--text-secondary)]">
          <input
            type="checkbox"
            checked={form.consentGiven}
            onChange={(e) => setForm((f) => ({ ...f, consentGiven: e.target.checked }))}
            className="mt-1 h-4 w-4 accent-[#D95B07]"
          />
          <span>
            I voluntarily give informed consent for my anonymous responses to be used for rural digital governance awareness and academic community research. No personal IDs are included.
          </span>
        </label>

        {error && (
          <p role="alert" className="text-sm font-semibold text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        {successMsg && (
          <p role="status" className="flex items-center gap-2 text-sm font-semibold text-[#15803D] dark:text-[#22C55E]">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            {successMsg}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="min-h-[48px] w-full rounded-xl bg-[#D95B07] px-6 text-sm font-semibold text-white transition hover:bg-[#BE4D04] disabled:opacity-50"
        >
          {submitting
            ? 'Submitting...'
            : isOnline
              ? 'Submit Anonymous Survey'
              : 'Save Offline (Auto-Sync Later)'}
        </button>
      </form>
    </div>
  );
};
