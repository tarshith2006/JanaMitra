import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, ExternalLink, Info, Sparkles, X } from 'lucide-react';
import { matchSchemes, WELFARE_SCHEMES, type MatchedScheme } from '../../shared/data/schemes.ts';
import { isOfficialPortalUrl, schemeFinderSchema, type SchemeFinderInput } from '../../shared/schemas.ts';

export const SchemeFinderPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const highlightedSchemeId = searchParams.get('scheme');

  const [form, setForm] = useState<SchemeFinderInput>({
    age: 34,
    occupation: 'farmer',
    state: 'Andhra Pradesh',
    annualIncome: 'below_1_lakh',
  });
  const [error, setError] = useState<string | null>(null);
  const [matches, setMatches] = useState<MatchedScheme[]>(() =>
    matchSchemes({
      age: 34,
      occupation: 'farmer',
      state: 'Andhra Pradesh',
      annualIncome: 'below_1_lakh',
    })
  );

  const displayedMatches = useMemo(() => {
    if (!highlightedSchemeId) return matches;
    const exactScheme = WELFARE_SCHEMES.find((s) => s.id === highlightedSchemeId);
    if (!exactScheme) return matches;
    const rest = matches.filter((m) => m.scheme.id !== highlightedSchemeId);
    const existing = matches.find((m) => m.scheme.id === highlightedSchemeId);
    const pinned: MatchedScheme = existing ?? {
      scheme: exactScheme,
      matchScore: 99,
      reasons: ['Selected directly from Global Search'],
    };
    return [pinned, ...rest];
  }, [matches, highlightedSchemeId]);

  const clearHighlightedScheme = () => {
    const next = new URLSearchParams(searchParams);
    next.delete('scheme');
    setSearchParams(next, { replace: true });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = schemeFinderSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Please enter valid eligibility details.');
      return;
    }
    setError(null);
    setMatches(matchSchemes(parsed.data));
  };

  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold text-[#15803D] dark:text-[#22C55E]">
          Curated Local Dataset · Offline Ready
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Rural Welfare Scheme Finder
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Answer four quick questions to discover central and Andhra Pradesh welfare schemes relevant to your household.
        </p>
      </div>

      {/* Prominent Informational Notice */}
      <div
        role="note"
        className="flex items-start gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm text-amber-950 dark:text-amber-200"
      >
        <Info className="mt-0.5 h-5 w-5 shrink-0" />
        <p>
          <strong>Informational. Verify on official portal.</strong> {t('common.informationalNotice')}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        {/* Wizard Form */}
        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 lg:col-span-4 lg:self-start"
        >
          <h2 className="font-display text-lg font-semibold text-[var(--text-primary)]">
            Your Household Profile
          </h2>

          <div>
            <label htmlFor="scheme-age" className="block text-sm font-medium text-[var(--text-primary)]">
              Applicant Age (years)
            </label>
            <input
              id="scheme-age"
              type="number"
              min={1}
              max={110}
              value={form.age}
              onChange={(e) => setForm((f) => ({ ...f, age: Number(e.target.value) }))}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm font-mono-tabular text-[var(--text-primary)]"
            />
          </div>

          <div>
            <label htmlFor="scheme-occupation" className="block text-sm font-medium text-[var(--text-primary)]">
              Primary Occupation / Group
            </label>
            <select
              id="scheme-occupation"
              value={form.occupation}
              onChange={(e) =>
                setForm((f) => ({ ...f, occupation: e.target.value as SchemeFinderInput['occupation'] }))
              }
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            >
              <option value="farmer">Farmer / Cultivator</option>
              <option value="student">Student</option>
              <option value="business">Small Business / Artisan</option>
              <option value="elderly">Senior Citizen (60+)</option>
              <option value="woman">Rural Woman / SHG Member</option>
              <option value="general">General Citizen</option>
            </select>
          </div>

          <div>
            <label htmlFor="scheme-state" className="block text-sm font-medium text-[var(--text-primary)]">
              State / Region
            </label>
            <select
              id="scheme-state"
              value={form.state}
              onChange={(e) =>
                setForm((f) => ({ ...f, state: e.target.value as SchemeFinderInput['state'] }))
              }
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            >
              <option value="Andhra Pradesh">Andhra Pradesh</option>
              <option value="Telangana">Telangana</option>
              <option value="All India / Other">All India / Other State</option>
            </select>
          </div>

          <div>
            <label htmlFor="scheme-income" className="block text-sm font-medium text-[var(--text-primary)]">
              Annual Family Income Range
            </label>
            <select
              id="scheme-income"
              value={form.annualIncome}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  annualIncome: e.target.value as SchemeFinderInput['annualIncome'],
                }))
              }
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)]"
            >
              <option value="below_1_lakh">Below ₹1,00,000</option>
              <option value="1_to_2_5_lakh">₹1,00,000 – ₹2,50,000</option>
              <option value="2_5_to_5_lakh">₹2,50,000 – ₹5,00,000</option>
              <option value="above_5_lakh">Above ₹5,00,000</option>
            </select>
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#D95B07] px-5 text-sm font-semibold text-white transition hover:bg-[#BE4D04]"
          >
            <Sparkles className="h-4 w-4" />
            Find Matching Schemes
          </button>
        </form>

        {/* Results List */}
        <div className="space-y-4 lg:col-span-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Recommended Schemes ({displayedMatches.length})
            </h2>
            <div className="flex items-center gap-3">
              {highlightedSchemeId && (
                <button
                  type="button"
                  onClick={clearHighlightedScheme}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#D95B07] hover:underline dark:text-[#F97316]"
                >
                  <X className="h-3.5 w-3.5" />
                  Clear search selection
                </button>
              )}
              <span className="text-xs text-[var(--text-muted)]">
                Informational. Verify on official portal.
              </span>
            </div>
          </div>

          {displayedMatches.length === 0 ? (
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
              <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
                No direct matches for this combination
              </p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">
                Try selecting “General Citizen” or visit your nearest Grama Sachivalayam for state-specific notifications.
              </p>
            </div>
          ) : (
            displayedMatches.map(({ scheme, reasons }) => {
              const isHighlighted = scheme.id === highlightedSchemeId;
              return (
              <article
                key={scheme.id}
                className={`rounded-2xl border bg-[var(--bg-surface)] p-6 transition-colors ${
                  isHighlighted
                    ? 'border-[#D95B07] ring-1 ring-[#D95B07]/30'
                    : 'border-[var(--border-subtle)]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                  <span>
                    {scheme.level} · {scheme.ministry}
                  </span>
                  <span className="font-semibold text-[#15803D] dark:text-[#22C55E]">
                    Informational · Verify on Portal
                  </span>
                </div>

                <h3 className="mt-2 font-display text-xl font-bold text-[var(--text-primary)]">
                  {scheme.name}
                </h3>
                <p className="mt-2 text-sm font-medium text-[var(--text-primary)]">
                  {scheme.benefitSummary}
                </p>
                <p className="mt-1.5 text-sm text-[var(--text-secondary)]">
                  <strong>Eligibility:</strong> {scheme.eligibilitySummary}
                </p>

                <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-[var(--text-secondary)]">
                  {reasons.map((r) => (
                    <li key={r} className="inline-flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#0F766E] dark:text-[#2DD4BF]" />
                      {r}
                    </li>
                  ))}
                </ul>

                <div className="mt-4 grid gap-4 border-t border-[var(--border-subtle)] pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">How to Apply</p>
                    <ol className="mt-1.5 list-decimal space-y-1 pl-4 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {scheme.howToApply.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ol>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[var(--text-primary)]">Typical Documents</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                      {scheme.documents.join(' · ')}
                    </p>
                  </div>
                </div>

                {isOfficialPortalUrl(scheme.officialPortalUrl) && (
                  <div className="mt-5 flex flex-wrap items-center gap-2.5">
                    <a
                      href={scheme.officialPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      referrerPolicy="no-referrer"
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-xs font-semibold text-[#D95B07] transition hover:border-[#D95B07] dark:text-[#F97316]"
                    >
                      Verify & Apply on Official Portal
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                    {scheme.alternatePortalUrl && isOfficialPortalUrl(scheme.alternatePortalUrl) && (
                      <a
                        href={scheme.alternatePortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        referrerPolicy="no-referrer"
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3.5 text-xs font-semibold text-[#0F766E] transition hover:bg-[var(--bg-surface-muted)] dark:text-[#2DD4BF]"
                      >
                        {scheme.alternatePortalLabel || 'Direct Ministry Portal'}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                )}
              </article>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
