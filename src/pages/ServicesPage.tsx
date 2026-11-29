import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, ExternalLink, FileText, MapPin, Search, X } from 'lucide-react';
import {
  GOVERNANCE_SERVICES,
  type GovernanceService,
  type ServiceCategory,
} from '../../shared/data/services.ts';
import { isOfficialPortalUrl } from '../../shared/schemas.ts';
import { ScrollReveal, TiltCard3D } from '../components/motion/MotionPrimitives.tsx';

const CATEGORIES: Array<'All' | ServiceCategory> = [
  'All',
  'G2C',
  'Payments',
  'Agriculture',
  'G2B',
  'G2G',
  'G2E',
];

export const ServicesPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCat = (searchParams.get('category') as 'All' | ServiceCategory) || 'All';
  const initialQuery = searchParams.get('q') || '';
  const serviceParam = searchParams.get('service');

  const [category, setCategory] = useState<'All' | ServiceCategory>(
    CATEGORIES.includes(initialCat) ? initialCat : 'All'
  );
  const [query, setQuery] = useState(initialQuery);
  const [selectedService, setSelectedService] = useState<GovernanceService | null>(() =>
    serviceParam ? GOVERNANCE_SERVICES.find((s) => s.id === serviceParam) ?? null : null
  );

  useEffect(() => {
    const qParam = searchParams.get('q');
    if (qParam !== null) {
      setQuery(qParam);
    }
    const srvParam = searchParams.get('service');
    if (srvParam) {
      const matched = GOVERNANCE_SERVICES.find((s) => s.id === srvParam);
      if (matched) {
        setSelectedService(matched);
      }
    }
    const catParam = searchParams.get('category') as 'All' | ServiceCategory | null;
    if (catParam && CATEGORIES.includes(catParam)) {
      setCategory(catParam);
    }
  }, [searchParams]);

  const closeServiceModal = () => {
    setSelectedService(null);
    if (searchParams.has('service')) {
      const next = new URLSearchParams(searchParams);
      next.delete('service');
      setSearchParams(next, { replace: true });
    }
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GOVERNANCE_SERVICES.filter((srv) => {
      if (category !== 'All' && srv.category !== category) return false;
      if (!q) return true;
      return (
        srv.name.toLowerCase().includes(q) ||
        srv.summary.toLowerCase().includes(q) ||
        srv.whoItIsFor.toLowerCase().includes(q) ||
        srv.documentsNeeded.some((d) => d.toLowerCase().includes(q))
      );
    });
  }, [category, query]);

  const handleCategoryChange = (next: 'All' | ServiceCategory) => {
    setCategory(next);
    if (next === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', next);
    }
    setSearchParams(searchParams, { replace: true });
  };

  return (
    <div className="space-y-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold text-[#D95B07] dark:text-[#F97316]">
          Verified Official Portals · .gov.in & .nic.in Only
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          e-Governance Services Explorer
        </h1>
        <p className="mt-3 text-base text-[var(--text-secondary)]">
          Find clear, jargon-free guides for certificates, land records, Aadhaar, DigiLocker, UPI, PM-KISAN, and pensions. Every external link is verified to open only official government domains.
        </p>
      </div>

      {/* Search & Category Controls */}
      <div className="flex flex-col gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 sm:p-5">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('common.searchPlaceholder')}
            aria-label="Search e-governance services"
            className="min-h-[46px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Service categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={category === cat}
              onClick={() => handleCategoryChange(cat)}
              className={`min-h-[40px] rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-[#0C1B33] text-white dark:bg-[#F97316] dark:text-slate-950'
                  : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <p className="text-xs font-medium text-[var(--text-muted)] tabular-nums">
        Showing {filtered.length} of {GOVERNANCE_SERVICES.length} official services
      </p>

      {/* Services Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-12 text-center">
          <p className="font-display text-lg font-semibold text-[var(--text-primary)]">
            No matching services found
          </p>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Try searching for “Aadhaar”, “UPI”, “Certificate”, “PM-KISAN”, or reset filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery('');
              handleCategoryChange('All');
            }}
            className="mt-5 min-h-[44px] rounded-lg bg-[#D95B07] px-5 text-sm font-semibold text-white"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((srv) => {
            const safeUrl = isOfficialPortalUrl(srv.officialPortalUrl);
            return (
              <ScrollReveal key={srv.id}>
                <TiltCard3D className="flex h-full flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="font-mono-tabular font-semibold text-[#D95B07] dark:text-[#F97316]">
                        {srv.category}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{srv.estimatedTime}</span>
                    </div>

                    <h2 className="mt-2.5 font-display text-lg font-semibold text-[var(--text-primary)]">
                      {srv.name}
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
                      {srv.summary}
                    </p>

                    <div className="mt-4 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-secondary)]">
                      <p className="font-semibold text-[var(--text-primary)]">Who it is for:</p>
                      <p className="mt-0.5 leading-relaxed">{srv.whoItIsFor}</p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSelectedService(srv)}
                      className="min-h-[42px] flex-1 rounded-lg bg-[#0C1B33] px-3.5 text-xs font-semibold text-white transition hover:bg-[#193259] dark:bg-[var(--bg-surface-muted)] dark:text-white dark:hover:bg-[#1e3357] whitespace-nowrap"
                    >
                      Step-by-Step Guide
                    </button>
                    {safeUrl && (
                      <a
                        href={srv.officialPortalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        referrerPolicy="no-referrer"
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3.5 text-xs font-semibold text-[#0F766E] transition hover:bg-[var(--bg-surface-muted)] dark:text-[#2DD4BF] whitespace-nowrap shrink-0"
                      >
                        {t('common.officialPortal')}
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                  </div>
                </TiltCard3D>
              </ScrollReveal>
            );
          })}
        </div>
      )}

      {/* Detailed Guide Modal */}
      {selectedService && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="service-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-[var(--text-muted)]">
                  {selectedService.category} · {selectedService.estimatedTime}
                </p>
                <h2
                  id="service-modal-title"
                  className="mt-1 font-display text-2xl font-bold text-[var(--text-primary)]"
                >
                  {selectedService.name}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeServiceModal}
                aria-label="Close service guide"
                className="flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--text-secondary)]">
              {selectedService.summary}
            </p>

            <div className="mt-6 space-y-6">
              <div>
                <h3 className="flex items-center gap-2 font-display text-base font-semibold text-[var(--text-primary)]">
                  <FileText className="h-4 w-4 text-[#D95B07]" />
                  Documents Needed
                </h3>
                <ul className="mt-2.5 space-y-2 text-sm text-[var(--text-secondary)]">
                  {selectedService.documentsNeeded.map((doc) => (
                    <li key={doc} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D] dark:text-[#22C55E]" />
                      <span>{doc}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h3 className="font-display text-base font-semibold text-[var(--text-primary)]">
                  Step-by-Step Procedure
                </h3>
                <ol className="mt-2.5 list-decimal space-y-2 pl-5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {selectedService.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-4">
                <p className="flex items-center gap-2 text-xs font-semibold text-[#0F766E] dark:text-[#2DD4BF]">
                  <MapPin className="h-4 w-4" />
                  {t('common.cscTipLabel')}
                </p>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {selectedService.cscTip}
                </p>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5">
              <div className="flex flex-wrap items-center gap-2.5">
                {isOfficialPortalUrl(selectedService.officialPortalUrl) && (
                  <a
                    href={selectedService.officialPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    referrerPolicy="no-referrer"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#D95B07] px-5 text-sm font-semibold text-white transition hover:bg-[#BE4D04]"
                  >
                    Open {selectedService.officialPortalLabel}
                    <ExternalLink className="h-4 w-4" />
                  </a>
                )}
                {selectedService.alternatePortalUrl &&
                  isOfficialPortalUrl(selectedService.alternatePortalUrl) && (
                    <a
                      href={selectedService.alternatePortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      referrerPolicy="no-referrer"
                      className="inline-flex min-h-[46px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] px-4 text-xs font-semibold text-[#0F766E] transition hover:bg-[var(--bg-surface-muted)] dark:text-[#2DD4BF]"
                    >
                      {selectedService.alternatePortalLabel || 'Direct Ministry Portal'}
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
              </div>
              <button
                type="button"
                onClick={closeServiceModal}
                className="min-h-[46px] rounded-xl border border-[var(--border-subtle)] px-5 text-sm font-semibold text-[var(--text-primary)]"
              >
                {t('common.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
