import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  FileCheck2,
  Landmark,
  Loader2,
  Mic,
  Search,
  Square,
  X,
} from 'lucide-react';
import {
  POPULAR_SEARCH_TOPICS,
  searchGramSeva,
  type GlobalSearchResult,
  type SearchCategoryFilter,
} from '../../shared/search.ts';
import { prefetchRoute } from '../App.tsx';
import { useVoiceSearch, type VoiceLang } from '../hooks/useVoiceSearch.ts';

const VOICE_LANG_OPTIONS: Array<{ code: VoiceLang; short: string; label: string }> = [
  { code: 'en', short: 'EN', label: 'English' },
  { code: 'te', short: 'తె', label: 'తెలుగు' },
  { code: 'hi', short: 'हिं', label: 'हिन्दी' },
];

function normalizeAppLang(language?: string): VoiceLang {
  if (!language) return 'en';
  if (language.startsWith('te')) return 'te';
  if (language.startsWith('hi')) return 'hi';
  return 'en';
}

export const GlobalSearchBar: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchCategoryFilter>('all');
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [voiceLang, setVoiceLang] = useState<VoiceLang>(() =>
    normalizeAppLang(i18n.language)
  );

  const containerRef = useRef<HTMLDivElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setVoiceLang(normalizeAppLang(i18n.language));
  }, [i18n.language]);

  const handleVoiceTranscript = useCallback((spokenText: string) => {
    setQuery(spokenText);
    setFilter('all');
    if (typeof window !== 'undefined' && window.innerWidth >= 768) {
      setOpen(true);
    }
  }, []);

  const {
    isListening,
    isTranscribing,
    interimTranscript,
    errorCode,
    errorMessage,
    clearError,
    stopListening,
    toggleListening,
  } = useVoiceSearch({
    lang: voiceLang,
    onTranscript: handleVoiceTranscript,
  });

  const activeVoiceOption =
    VOICE_LANG_OPTIONS.find((opt) => opt.code === voiceLang) ?? VOICE_LANG_OPTIONS[0];

  const voiceErrorText = useMemo(() => {
    if (!errorCode) return null;
    if (errorCode === 'permission_denied') return t('search.voicePermissionDenied');
    if (errorCode === 'no_speech') return t('search.voiceNoSpeech');
    if (errorCode === 'unsupported') return t('search.voiceUnsupported');
    return errorMessage || t('search.voiceFailed');
  }, [errorCode, errorMessage, t]);

  const fullResults = useMemo(() => searchGramSeva(query, 'all', 5), [query]);
  const filteredResults = useMemo(() => {
    if (filter === 'service') {
      return {
        all: fullResults.services,
        services: fullResults.services,
        schemes: [],
        literacy: [],
      };
    }
    if (filter === 'scheme') {
      return {
        all: fullResults.schemes,
        services: [],
        schemes: fullResults.schemes,
        literacy: [],
      };
    }
    if (filter === 'literacy') {
      return {
        all: fullResults.literacy,
        services: [],
        schemes: [],
        literacy: fullResults.literacy,
      };
    }
    return fullResults;
  }, [fullResults, filter]);

  const flatResults = filteredResults.all;
  const hasQuery = query.trim().length > 0;

  useEffect(() => {
    setActiveIndex(0);
  }, [query, filter]);

  // Close panels and stop active voice capture on route change
  useEffect(() => {
    setOpen(false);
    setMobileOpen(false);
    stopListening();
  }, [location.pathname, location.search, stopListening]);

  // Close desktop dropdown on outside click
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        stopListening();
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open, stopListening]);

  // Focus mobile search input when sheet opens
  useEffect(() => {
    if (mobileOpen) {
      const id = window.setTimeout(() => mobileInputRef.current?.focus(), 20);
      return () => window.clearTimeout(id);
    }
    return undefined;
  }, [mobileOpen]);

  // Global keyboard shortcuts: Cmd/Ctrl+K or '/' focuses search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (window.innerWidth >= 768 && desktopInputRef.current) {
          desktopInputRef.current.focus();
          setOpen(true);
        } else {
          setMobileOpen(true);
        }
      } else if (e.key === '/' && !isEditable && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        if (window.innerWidth >= 768 && desktopInputRef.current) {
          desktopInputRef.current.focus();
          setOpen(true);
        } else {
          setMobileOpen(true);
        }
      } else if (e.key === 'Escape' && (open || mobileOpen)) {
        setOpen(false);
        setMobileOpen(false);
        stopListening();
        desktopInputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, mobileOpen, stopListening]);

  const closeMobileSheet = () => {
    stopListening();
    setMobileOpen(false);
  };

  const selectResult = (item: GlobalSearchResult) => {
    stopListening();
    setOpen(false);
    setMobileOpen(false);
    setQuery('');
    navigate(item.to);
  };

  const handleVoiceButtonClick = (origin: 'desktop' | 'mobile') => {
    clearError();
    if (origin === 'desktop') {
      setOpen(true);
    } else {
      setMobileOpen(true);
    }
    toggleListening();
  };

  const handleVoiceLangSelect = (code: VoiceLang) => {
    if (isListening) {
      stopListening();
    }
    clearError();
    setVoiceLang(code);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      stopListening();
      setOpen(false);
      setMobileOpen(false);
      e.currentTarget.blur();
      return;
    }
    if (!hasQuery || flatResults.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % flatResults.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + flatResults.length) % flatResults.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const target = flatResults[activeIndex] ?? flatResults[0];
      if (target) selectResult(target);
    }
  };

  const renderGroup = (
    heading: string,
    items: GlobalSearchResult[],
    Icon: React.ComponentType<{ className?: string }>,
    offset: number
  ) => {
    if (items.length === 0) return null;
    return (
      <div className="py-2 first:pt-1">
        <p className="px-3 pb-1.5 text-[11px] font-semibold tracking-wide text-[var(--text-muted)]">
          {heading}
        </p>
        <ul role="listbox" className="space-y-0.5">
          {items.map((item, idx) => {
            const globalIdx = offset + idx;
            const isActive = globalIdx === activeIndex;
            return (
              <li key={item.id} role="option" aria-selected={isActive}>
                <button
                  type="button"
                  onMouseEnter={() => {
                    setActiveIndex(globalIdx);
                    prefetchRoute(item.to);
                  }}
                  onFocus={() => prefetchRoute(item.to)}
                  onClick={() => selectResult(item)}
                  className={`flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors ${
                    isActive
                      ? 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)]'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]/70'
                  }`}
                >
                  <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#D95B07] dark:text-[#F97316]" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                      {item.title}
                    </p>
                    <p className="mt-0.5 line-clamp-1 text-xs text-[var(--text-secondary)]">
                      {item.subtitle}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[var(--text-muted)]">
                      {item.meta}
                    </p>
                  </div>
                  <ArrowRight
                    className={`mt-1 h-3.5 w-3.5 shrink-0 transition-opacity ${
                      isActive ? 'opacity-100 text-[#D95B07] dark:text-[#F97316]' : 'opacity-0'
                    }`}
                  />
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    );
  };

  const renderPanelContent = () => {
    const servicesCount = fullResults.services.length;
    const schemesCount = fullResults.schemes.length;
    const literacyCount = fullResults.literacy.length;
    const totalCount = fullResults.all.length;

    const filterTabs: Array<{ id: SearchCategoryFilter; label: string; count: number }> = [
      { id: 'all', label: t('search.all'), count: totalCount },
      { id: 'service', label: t('search.services'), count: servicesCount },
      { id: 'scheme', label: t('search.schemes'), count: schemesCount },
      { id: 'literacy', label: t('search.literacy'), count: literacyCount },
    ];

    return (
      <div>
        {/* Voice language switcher & live capture status bar */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] px-3 py-2 text-xs ${
            isListening
              ? 'bg-[#FEF2F2] dark:bg-[#451A1A]/50'
              : 'bg-[var(--bg-canvas)]/70'
          }`}
        >
          <div className="flex min-w-0 items-center gap-2">
            {isListening ? (
              <>
                <span
                  aria-hidden="true"
                  className="inline-block h-2 w-2 shrink-0 animate-pulse rounded-full bg-[#DC2626]"
                />
                <span className="truncate font-semibold text-[#B91C1C] dark:text-[#FCA5A5]">
                  {t('search.voiceListening')} ({activeVoiceOption.label})
                </span>
                {interimTranscript && (
                  <span className="truncate text-[var(--text-secondary)]">
                    “{interimTranscript}”
                  </span>
                )}
              </>
            ) : isTranscribing ? (
              <>
                <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-[#D95B07]" />
                <span className="font-medium text-[var(--text-primary)]">
                  {t('search.voiceTranscribing')}
                </span>
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5 shrink-0 text-[#D95B07] dark:text-[#F97316]" />
                <span className="font-medium text-[var(--text-secondary)]">
                  {t('search.voiceLanguage')}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {isListening && (
              <button
                type="button"
                onClick={stopListening}
                className="inline-flex items-center gap-1 rounded-md bg-[#DC2626] px-2 py-0.5 text-[11px] font-semibold text-white transition hover:bg-[#B91C1C]"
              >
                <Square className="h-2.5 w-2.5 fill-current" />
                <span>{t('search.voiceStop')}</span>
              </button>
            )}
            <div
              role="group"
              aria-label={t('search.voiceLanguage')}
              className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-0.5"
            >
              {VOICE_LANG_OPTIONS.map((opt) => (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => handleVoiceLangSelect(opt.code)}
                  aria-pressed={voiceLang === opt.code}
                  aria-label={`${t('search.voiceLanguage')}: ${opt.label}`}
                  className={`rounded px-1.5 py-0.5 text-[11px] font-semibold transition-colors ${
                    voiceLang === opt.code
                      ? 'bg-[#0C1B33] text-white dark:bg-[#F97316] dark:text-slate-950'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {opt.short}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Voice error banner */}
        {voiceErrorText && (
          <div
            role="alert"
            className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[#FFF7ED] px-3 py-2 text-xs text-[#9A3412] dark:bg-[#431407]/60 dark:text-[#FDBA74]"
          >
            <span>{voiceErrorText}</span>
            <button
              type="button"
              onClick={clearError}
              aria-label={t('common.close')}
              className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded hover:bg-black/10 dark:hover:bg-white/10"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        )}

        {hasQuery ? (
          <>
            {/* Interactive segmented filter tabs */}
            <div
              role="tablist"
              aria-label="Filter search results"
              className="flex items-center gap-1 border-b border-[var(--border-subtle)] px-3 py-2"
            >
              {filterTabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={filter === tab.id}
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                    filter === tab.id
                      ? 'bg-[#0C1B33] text-white dark:bg-[#F97316] dark:text-slate-950'
                      : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {tab.label} ({tab.count})
                </button>
              ))}
            </div>

            {flatResults.length === 0 ? (
              <div className="px-4 py-6 text-center">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {t('search.noResults')} “{query.trim()}”
                </p>
                <p className="mt-1 text-xs text-[var(--text-secondary)]">
                  Try searching for Aadhaar, PM-KISAN, DigiLocker, Certificates, UPI, or Scholarship.
                </p>
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const q = query.trim();
                      stopListening();
                      setOpen(false);
                      setMobileOpen(false);
                      navigate(`/services?q=${encodeURIComponent(q)}`);
                    }}
                    className="rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)]"
                  >
                    Search in Services Explorer
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      stopListening();
                      setOpen(false);
                      setMobileOpen(false);
                      navigate('/help-desk');
                    }}
                    className="rounded-lg bg-[#D95B07] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#BE4D04]"
                  >
                    Ask GramSeva Help Desk
                  </button>
                </div>
              </div>
            ) : (
              <div className="max-h-[60vh] divide-y divide-[var(--border-subtle)] overflow-y-auto px-1.5 py-1.5">
                {renderGroup(
                  t('search.servicesHeading'),
                  filteredResults.services,
                  Landmark,
                  0
                )}
                {renderGroup(
                  t('search.schemesHeading'),
                  filteredResults.schemes,
                  FileCheck2,
                  filteredResults.services.length
                )}
                {renderGroup(
                  t('search.literacyHeading'),
                  filteredResults.literacy,
                  BookOpen,
                  filteredResults.services.length + filteredResults.schemes.length
                )}
              </div>
            )}
          </>
        ) : (
          <div className="p-3.5">
            <p className="text-[11px] font-semibold tracking-wide text-[var(--text-muted)]">
              {t('search.popularSearches')}
            </p>
            <div className="mt-2.5 flex flex-wrap gap-1.5">
              {POPULAR_SEARCH_TOPICS.map((topic) => (
                <button
                  key={topic}
                  type="button"
                  onClick={() => {
                    setQuery(topic);
                    setFilter('all');
                  }}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[#D95B07] hover:text-[var(--text-primary)]"
                >
                  {topic}
                </button>
              ))}
            </div>
            <div className="mt-3 space-y-1 border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-muted)]">
              <p>{t('search.voiceHint')}</p>
              <p>{t('search.hint')}</p>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      {/* Desktop / Tablet inline header search bar */}
      <div ref={containerRef} className="relative hidden md:block">
        <div className="relative flex items-center">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-2.5 h-3.5 w-3.5 text-[var(--text-muted)]"
          />
          <input
            ref={desktopInputRef}
            type="search"
            value={query}
            onFocus={() => setOpen(true)}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
            }}
            onKeyDown={handleKeyDown}
            placeholder={
              isListening
                ? `${t('search.voiceListening')} (${activeVoiceOption.short})`
                : t('search.shortPlaceholder')
            }
            aria-label={t('search.ariaLabel')}
            aria-expanded={open}
            aria-controls="global-search-results"
            className={`h-9 w-44 rounded-lg border bg-[var(--bg-canvas)] pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[#D95B07] focus:outline-none lg:w-52 xl:w-64 ${
              query ? 'pr-14' : 'pr-9'
            } ${
              isListening
                ? 'border-[#DC2626] ring-1 ring-[#DC2626]/30'
                : 'border-[var(--border-subtle)]'
            }`}
          />
          <div className="absolute right-1.5 flex items-center gap-0.5">
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  desktopInputRef.current?.focus();
                }}
                aria-label={t('search.clear')}
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="button"
              onClick={() => handleVoiceButtonClick('desktop')}
              disabled={isTranscribing}
              aria-label={isListening ? t('search.voiceStop') : t('search.voiceStart')}
              aria-pressed={isListening}
              title={isListening ? t('search.voiceStop') : t('search.voiceStart')}
              className={`inline-flex h-6 w-6 items-center justify-center rounded-md transition-colors ${
                isListening
                  ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[#D95B07] dark:hover:text-[#F97316]'
              } disabled:opacity-60`}
            >
              {isTranscribing ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isListening ? (
                <Square className="h-2.5 w-2.5 fill-current" />
              ) : (
                <Mic className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        {open && (
          <div
            id="global-search-results"
            className="absolute right-0 top-11 z-50 w-[26rem] max-w-[90vw] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-xl"
          >
            {renderPanelContent()}
          </div>
        )}
      </div>

      {/* Mobile compact search trigger */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label={t('search.ariaLabel')}
        className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)] md:hidden"
      >
        <Search className="h-4 w-4" />
      </button>

      {/* Mobile full-width search overlay */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t('search.ariaLabel')}
          className="fixed inset-0 z-[60] flex flex-col bg-black/50 p-3 pt-4 md:hidden"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeMobileSheet();
          }}
        >
          <div className="mx-auto w-full max-w-lg overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl">
            <div className="flex items-center gap-2 border-b border-[var(--border-subtle)] px-3 py-2.5">
              <Search className="h-4 w-4 shrink-0 text-[var(--text-muted)]" />
              <input
                ref={mobileInputRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={
                  isListening
                    ? `${t('search.voiceListening')} (${activeVoiceOption.label})`
                    : t('search.placeholder')
                }
                aria-label={t('search.ariaLabel')}
                className="min-h-[40px] flex-1 bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label={t('search.clear')}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)]"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => handleVoiceButtonClick('mobile')}
                disabled={isTranscribing}
                aria-label={isListening ? t('search.voiceStop') : t('search.voiceStart')}
                aria-pressed={isListening}
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition-colors ${
                  isListening
                    ? 'bg-[#DC2626] text-white hover:bg-[#B91C1C]'
                    : 'border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[#D95B07]'
                } disabled:opacity-60`}
              >
                {isTranscribing ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isListening ? (
                  <Square className="h-3 w-3 fill-current" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={closeMobileSheet}
                className="rounded-lg px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
              >
                {t('common.close')}
              </button>
            </div>
            {renderPanelContent()}
          </div>
        </div>
      )}
    </>
  );
};
