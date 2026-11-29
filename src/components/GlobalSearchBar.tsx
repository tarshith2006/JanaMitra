import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  FileCheck2,
  Landmark,
  Search,
  X,
} from 'lucide-react';
import {
  POPULAR_SEARCH_TOPICS,
  searchGramSeva,
  type GlobalSearchResult,
  type SearchCategoryFilter,
} from '../../shared/search.ts';
import { prefetchRoute } from '../App.tsx';

export const GlobalSearchBar: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<SearchCategoryFilter>('all');
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const desktopInputRef = useRef<HTMLInputElement>(null);
  const mobileInputRef = useRef<HTMLInputElement>(null);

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

  // Close panels on route change
  useEffect(() => {
    setOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  // Close desktop dropdown on outside click
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [open]);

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
        desktopInputRef.current?.blur();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, mobileOpen]);

  const selectResult = (item: GlobalSearchResult) => {
    setOpen(false);
    setMobileOpen(false);
    setQuery('');
    navigate(item.to);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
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
            <p className="mt-3 border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-muted)]">
              {t('search.hint')}
            </p>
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
            placeholder={t('search.shortPlaceholder')}
            aria-label={t('search.ariaLabel')}
            aria-expanded={open}
            aria-controls="global-search-results"
            className="h-9 w-40 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] pl-8 pr-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-colors focus:border-[#D95B07] focus:outline-none lg:w-48 xl:w-60"
          />
          {query ? (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                desktopInputRef.current?.focus();
              }}
              aria-label={t('search.clear')}
              className="absolute right-1.5 inline-flex h-6 w-6 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd
              aria-hidden="true"
              className="pointer-events-none absolute right-2 hidden font-mono text-[10px] text-[var(--text-muted)] xl:inline"
            >
              /
            </kbd>
          )}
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
            if (e.target === e.currentTarget) setMobileOpen(false);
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
                placeholder={t('search.placeholder')}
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
                onClick={() => setMobileOpen(false)}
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
