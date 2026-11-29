import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation } from 'react-router-dom';
import {
  CheckCircle2,
  CloudOff,
  Database,
  Wifi,
  WifiOff,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import {
  getRouteOfflineCapability,
  OFFLINE_ROUTE_CAPABILITIES,
  useOfflineCacheStatus,
} from '../hooks/useOnlineStatus.ts';
import { prefetchRoute } from '../App.tsx';

interface OfflineStatusManagerProps {
  queuedSurveysCount: number;
  syncNotice: string | null;
}

/**
 * Renders:
 * 1. A subtle offline status bar directly below the header when offline.
 * 2. A quiet contextual cached-content accessibility strip for non-home pages (expandable to see all offline-ready sections).
 * 3. Non-intrusive bottom-left toast notifications on connectivity loss/restoration or survey sync.
 */
export const OfflineStatusManager: React.FC<OfflineStatusManagerProps> = ({
  queuedSurveysCount,
  syncNotice,
}) => {
  const { t } = useTranslation();
  const location = useLocation();
  const { isOnline, toastType, dismissToast, swCached, cachedEntries } = useOfflineCacheStatus();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const currentCapability = getRouteOfflineCapability(location.pathname);
  const offlineReadyRoutes = OFFLINE_ROUTE_CAPABILITIES.filter((r) => r.offlineReady);
  const onlineOnlyRoutes = OFFLINE_ROUTE_CAPABILITIES.filter((r) => !r.offlineReady);
  const isHome = location.pathname === '/';

  return (
    <>
      {/* 1. Subtle Offline Status Bar (visible only when offline) */}
      {!isOnline && (
        <div
          role="status"
          aria-live="polite"
          className="border-b border-amber-500/35 bg-amber-50/95 text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/55 dark:text-amber-100"
        >
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1.5 px-4 py-2 text-xs sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              <WifiOff className="h-3.5 w-3.5 shrink-0 text-amber-700 dark:text-amber-300" aria-hidden="true" />
              <span className="font-semibold">{t('offline.statusTitle')}</span>
              <span aria-hidden="true" className="text-amber-700/60 dark:text-amber-300/60">·</span>
              <span className="text-amber-900/90 dark:text-amber-100/90">
                {currentCapability.offlineReady
                  ? t('offline.pageCachedNote')
                  : t('offline.pageNeedsInternetNote')}
              </span>
              {queuedSurveysCount > 0 && (
                <>
                  <span aria-hidden="true" className="text-amber-700/60 dark:text-amber-300/60">·</span>
                  <span className="font-mono-tabular font-medium">
                    {queuedSurveysCount} {t('offline.queuedSuffix')}
                  </span>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-expanded={drawerOpen}
              className="inline-flex items-center gap-1 font-semibold text-amber-900 underline-offset-4 hover:underline dark:text-amber-200 whitespace-nowrap shrink-0"
            >
              {t('offline.viewCached')}
              {drawerOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      )}

      {/* 2. Quiet Cached Content Accessibility Indicator Strip (non-home pages, online or offline) */}
      {!isHome && (
        <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/70">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-x-4 gap-y-1 px-4 py-1.5 text-xs text-[var(--text-muted)] sm:px-6 lg:px-8">
            <div className="flex items-center gap-2">
              {currentCapability.offlineReady ? (
                <>
                  <Database
                    className="h-3.5 w-3.5 shrink-0 text-[#0F766E] dark:text-[#2DD4BF]"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[var(--text-secondary)]">
                    {isOnline ? t('offline.cachedReadyLabel') : t('offline.viewingCachedLabel')}
                  </span>
                </>
              ) : (
                <>
                  <CloudOff
                    className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]"
                    aria-hidden="true"
                  />
                  <span className="font-medium text-[var(--text-secondary)]">
                    {t('offline.liveOnlyLabel')}
                  </span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span className="hidden sm:inline">{currentCapability.note}</span>
            </div>

            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-expanded={drawerOpen}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#0F766E] hover:underline dark:text-[#2DD4BF] whitespace-nowrap shrink-0"
            >
              {t('offline.guideToggle')}
              {drawerOpen ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
          </div>
        </div>
      )}

      {/* Expandable Cached Content Accessibility Overview */}
      {drawerOpen && (
        <section
          aria-label="Cached offline content guide"
          className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        >
          <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
              <div>
                <h2 className="font-display text-sm font-semibold text-[var(--text-primary)]">
                  {t('offline.drawerHeading')}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                  {swCached && cachedEntries > 0
                    ? `${t('offline.cacheActivePrefix')} (${cachedEntries} cached assets).`
                    : t('offline.drawerSubtitle')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label={t('common.close')}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid gap-4 border-t border-[var(--border-subtle)] pt-3 md:grid-cols-12">
              <div className="md:col-span-8">
                <p className="text-[11px] font-semibold tracking-wide text-[#0F766E] dark:text-[#2DD4BF]">
                  {t('offline.accessibleOfflineHeading')} ({offlineReadyRoutes.length})
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  {offlineReadyRoutes.map((route) => (
                    <Link
                      key={route.path}
                      to={route.path}
                      onMouseEnter={() => prefetchRoute(route.path)}
                      onClick={() => setDrawerOpen(false)}
                      className="flex items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2 text-left transition-colors hover:border-[#0F766E]"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#15803D] dark:text-[#22C55E]"
                        aria-hidden="true"
                      />
                      <div className="min-w-0">
                        <p className="truncate text-xs font-semibold text-[var(--text-primary)]">
                          {t(route.labelKey, { defaultValue: route.fallbackLabel })}
                        </p>
                        <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{route.note}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="md:col-span-4">
                <p className="text-[11px] font-semibold tracking-wide text-[var(--text-muted)]">
                  {t('offline.requiresInternetHeading')} ({onlineOnlyRoutes.length})
                </p>
                <ul className="mt-2 space-y-2">
                  {onlineOnlyRoutes.map((route) => (
                    <li
                      key={route.path}
                      className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/60 px-3 py-2"
                    >
                      <p className="text-xs font-semibold text-[var(--text-secondary)]">
                        {t(route.labelKey, { defaultValue: route.fallbackLabel })}
                      </p>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">{route.note}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Subtle Bottom-Left Connectivity / Sync Toast Notification */}
      {(toastType || syncNotice) && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-4 left-4 z-50 w-[min(22rem,calc(100vw-2rem))] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 shadow-xl"
        >
          {toastType === 'offline' && (
            <div className="flex items-start gap-3">
              <WifiOff
                className="mt-0.5 h-4 w-4 shrink-0 text-[#D95B07] dark:text-[#F97316]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1 text-xs">
                <p className="font-semibold text-[var(--text-primary)]">
                  {t('offline.toastOfflineTitle')}
                </p>
                <p className="mt-0.5 leading-relaxed text-[var(--text-secondary)]">
                  {t('offline.toastOfflineBody')}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setDrawerOpen(true);
                    dismissToast();
                  }}
                  className="mt-2 font-semibold text-[#0F766E] hover:underline dark:text-[#2DD4BF]"
                >
                  {t('offline.viewCached')}
                </button>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                aria-label={t('common.close')}
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {toastType === 'reconnected' && (
            <div className="flex items-start gap-3">
              <Wifi
                className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D] dark:text-[#22C55E]"
                aria-hidden="true"
              />
              <div className="min-w-0 flex-1 text-xs">
                <p className="font-semibold text-[var(--text-primary)]">
                  {t('offline.toastOnlineTitle')}
                </p>
                <p className="mt-0.5 leading-relaxed text-[var(--text-secondary)]">
                  {syncNotice || t('offline.toastOnlineBody')}
                </p>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                aria-label={t('common.close')}
                className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-[var(--text-muted)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {!toastType && syncNotice && (
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D] dark:text-[#22C55E]"
                aria-hidden="true"
              />
              <p className="flex-1 text-xs font-medium text-[var(--text-primary)]">{syncNotice}</p>
            </div>
          )}
        </div>
      )}
    </>
  );
};
