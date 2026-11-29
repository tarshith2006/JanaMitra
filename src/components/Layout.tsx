import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Download,
  Globe,
  LogOut,
  Menu,
  Moon,
  Sun,
  WifiOff,
  X,
} from 'lucide-react';
import { setAppLanguage } from '../i18n/index.ts';
import { useOnlineStatus } from '../hooks/useOnlineStatus.ts';
import { usePWAInstall } from '../hooks/usePWAInstall.ts';
import { apiRequest } from '../lib/api.ts';
import { useAppStore } from '../store/useAppStore.ts';
import { prefetchRoute } from '../App.tsx';
import { AskGramSevaWidget } from './AskGramSevaWidget.tsx';
import { GlobalSearchBar } from './GlobalSearchBar.tsx';

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  const { user, setUser, theme, toggleTheme, offlineSurveys, clearOfflineSurveys } = useAppStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [syncNotice, setSyncNotice] = useState<string | null>(null);

  useEffect(() => {
    setMobileOpen(false);
    setMoreOpen(false);
  }, [location.pathname]);

  // Automatic offline survey sync when connection returns
  useEffect(() => {
    if (!isOnline || offlineSurveys.length === 0) return;
    let active = true;
    apiRequest<{ syncedCount: number }>('/api/surveys/batch', {
      method: 'POST',
      body: JSON.stringify({ responses: offlineSurveys }),
    })
      .then((res) => {
        if (!active) return;
        clearOfflineSurveys();
        setSyncNotice(`Synced ${res.syncedCount} offline survey response(s).`);
        window.setTimeout(() => setSyncNotice(null), 5000);
      })
      .catch(() => {
        // Retry automatically on next online transition
      });
    return () => {
      active = false;
    };
  }, [isOnline, offlineSurveys, clearOfflineSurveys]);

  const handleLogout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // Clear local state regardless
    }
    setUser(null);
    navigate('/');
  };

  const primaryNav = [
    { to: '/services', label: t('nav.services') },
    { to: '/schemes', label: t('nav.schemes') },
    { to: '/literacy', label: t('nav.literacy') },
    { to: '/stay-safe', label: t('nav.staySafe') },
  ];

  const secondaryNav = [
    { to: '/farmer-hub', label: t('nav.farmerHub') },
    { to: '/events', label: t('nav.events') },
    { to: '/survey', label: t('nav.survey') },
    { to: '/help-desk', label: t('nav.helpDesk') },
    { to: '/insights', label: t('nav.insights') },
    { to: '/about', label: t('nav.about') },
  ];

  const currentLang = (['en', 'te', 'hi'].includes(i18n.language) ? i18n.language : 'en') as
    | 'en'
    | 'te'
    | 'hi';

  const isHome = location.pathname === '/';

  return (
    <div className="flex min-h-screen flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:rounded-lg focus:bg-[#D95B07] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
      >
        Skip to main content
      </a>

      {/* Clean single-row header */}
      <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:gap-5 lg:px-8">
          {/* Zone 1: Single-line brand wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0"
          >
            {t('brand')}
          </Link>

          {/* Zone 2: Primary navigation links + clean More menu */}
          <nav aria-label="Main navigation" className="hidden items-center gap-5 lg:flex">
            {primaryNav.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onMouseEnter={() => prefetchRoute(item.to)}
                onFocus={() => prefetchRoute(item.to)}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[#D95B07] underline underline-offset-8 decoration-2 dark:text-[#F97316]'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="relative">
              <button
                type="button"
                onClick={() => setMoreOpen((o) => !o)}
                aria-expanded={moreOpen}
                className="inline-flex items-center gap-1 whitespace-nowrap shrink-0 text-sm font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
              >
                {t('nav.more')}
                <ChevronDown className={`h-4 w-4 transition-transform ${moreOpen ? 'rotate-180' : ''}`} />
              </button>

              {moreOpen && (
                <div
                  role="menu"
                  className="absolute left-0 top-10 z-50 w-52 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1.5 shadow-xl"
                >
                  {secondaryNav.map((item) => (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      role="menuitem"
                      onMouseEnter={() => prefetchRoute(item.to)}
                      onFocus={() => prefetchRoute(item.to)}
                      className={({ isActive }) =>
                        `block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-[var(--bg-surface-muted)] text-[#D95B07] dark:text-[#F97316]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Zone 3: Global Search, Language Switcher, Theme toggle, Install & Account Action */}
          <div className="flex items-center gap-2 shrink-0">
            <GlobalSearchBar />
            <div
              role="group"
              aria-label="Language switcher"
              className="flex items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] p-0.5 text-xs font-semibold"
            >
              {(
                [
                  { code: 'en', label: 'EN' },
                  { code: 'te', label: 'తె' },
                  { code: 'hi', label: 'हिं' },
                ] as const
              ).map((item) => (
                <button
                  key={item.code}
                  type="button"
                  onClick={() => setAppLanguage(item.code)}
                  aria-pressed={currentLang === item.code}
                  className={`min-h-[32px] min-w-[32px] rounded-md px-2 transition-colors whitespace-nowrap shrink-0 ${
                    currentLang === item.code
                      ? 'bg-[var(--bg-surface)] text-[#D95B07] shadow-xs dark:text-[#F97316]'
                      : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-secondary)] transition hover:bg-[var(--bg-surface-muted)] hover:text-[var(--text-primary)]"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {!isInstalled && (isInstallable || isIOS) && (
              <button
                type="button"
                onClick={() => (isInstallable ? install() : setShowIOSGuide(true))}
                className="hidden items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-muted)] sm:inline-flex whitespace-nowrap shrink-0"
              >
                <Download className="h-3.5 w-3.5" />
                {t('common.installApp')}
              </button>
            )}

            {user ? (
              <div className="hidden items-center gap-2 sm:flex">
                <Link
                  to={user.role === 'citizen' ? '/literacy' : '/insights'}
                  className="max-w-[130px] truncate text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  title={`${user.name} (${user.role})`}
                >
                  {user.name}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label={t('nav.signOut')}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-semibold text-[var(--text-primary)] transition hover:bg-[var(--bg-surface-muted)] whitespace-nowrap shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t('nav.signOut')}
                </button>
              </div>
            ) : (
              <Link
                to="/auth"
                onMouseEnter={() => prefetchRoute('/auth')}
                onFocus={() => prefetchRoute('/auth')}
                className="hidden min-h-[38px] items-center rounded-lg bg-[#D95B07] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#BE4D04] sm:inline-flex whitespace-nowrap shrink-0"
              >
                {t('nav.signIn')}
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMobileOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-primary)] lg:hidden"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile navigation drawer */}
        {mobileOpen && (
          <nav
            aria-label="Mobile navigation"
            className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-4 lg:hidden"
          >
            <div className="grid grid-cols-2 gap-2">
              {[...primaryNav, ...secondaryNav].map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex min-h-[44px] items-center rounded-lg px-3 text-sm font-medium ${
                      isActive
                        ? 'bg-[var(--bg-surface-muted)] text-[#D95B07] dark:text-[#F97316]'
                        : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-muted)]'
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between border-t border-[var(--border-subtle)] pt-3">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-[#D95B07]"
                >
                  <LogOut className="h-4 w-4" />
                  {t('nav.signOut')} ({user.name})
                </button>
              ) : (
                <Link
                  to="/auth"
                  className="inline-flex min-h-[44px] items-center rounded-lg bg-[#D95B07] px-4 text-sm font-semibold text-white"
                >
                  {t('nav.signIn')}
                </Link>
              )}
              {!isInstalled && (isInstallable || isIOS) && (
                <button
                  type="button"
                  onClick={() => (isInstallable ? install() : setShowIOSGuide(true))}
                  className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-[#0F766E] dark:text-[#2DD4BF]"
                >
                  <Download className="h-4 w-4" />
                  {t('common.installApp')}
                </button>
              )}
            </div>
          </nav>
        )}
      </header>

      {/* Offline banner & sync toast */}
      {!isOnline && (
        <div
          role="status"
          className="border-b border-amber-500/30 bg-amber-500/15 px-4 py-2 text-center text-xs font-medium text-amber-950 dark:text-amber-200"
        >
          <span className="inline-flex items-center gap-2">
            <WifiOff className="h-3.5 w-3.5 shrink-0" />
            {t('common.offlineBanner')}
          </span>
        </div>
      )}

      {syncNotice && (
        <div
          role="status"
          className="border-b border-emerald-500/30 bg-emerald-500/15 px-4 py-2 text-center text-xs font-medium text-emerald-950 dark:text-emerald-200"
        >
          {syncNotice}
        </div>
      )}

      <main id="main-content" className={isHome ? 'flex-1' : 'mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8'}>
        {children}
      </main>

      {/* Quiet civic footer */}
      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-4">
            <div className="md:col-span-2">
              <p className="font-display text-lg font-bold text-[var(--text-primary)]">{t('brand')}</p>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-[var(--text-secondary)]">
                {t('tagline')}. Built for the B.Tech Community Service Project “Digital Governance for Rural Development”, Dept. of CSE, SITAM, Vizianagaram, Andhra Pradesh.
              </p>
              <p className="mt-3 text-xs text-[var(--text-muted)]">{t('common.privacyNotice')}</p>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wide text-[var(--text-primary)]">Citizen Resources</h3>
              <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                <li><Link to="/services" className="hover:text-[#D95B07]">e-Governance Directory</Link></li>
                <li><Link to="/schemes" className="hover:text-[#D95B07]">Scheme Eligibility Finder</Link></li>
                <li><Link to="/literacy" className="hover:text-[#D95B07]">Digital Literacy Academy</Link></li>
                <li><Link to="/stay-safe" className="hover:text-[#D95B07]">Stay Safe Online</Link></li>
                <li><Link to="/farmer-hub" className="hover:text-[#D95B07]">Farmer Hub (Sample Data)</Link></li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wide text-[var(--text-primary)]">Community & Research</h3>
              <ul className="mt-3 space-y-2 text-sm text-[var(--text-secondary)]">
                <li><Link to="/events" className="hover:text-[#D95B07]">Village Workshops</Link></li>
                <li><Link to="/survey" className="hover:text-[#D95B07]">Anonymous Field Survey</Link></li>
                <li><Link to="/insights" className="hover:text-[#D95B07]">Volunteer Insights Dashboard</Link></li>
                <li><Link to="/help-desk" className="hover:text-[#D95B07]">Grievance & Help Desk</Link></li>
                <li><Link to="/about" className="hover:text-[#D95B07]">SITAM Project Team</Link></li>
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] pt-6 text-xs text-[var(--text-muted)]">
            <p>
              GramSeva Digital · Educational & Community Awareness Platform · National Cybercrime Helpline: 1930
            </p>
            <div className="flex items-center gap-2">
              <Globe className="h-3.5 w-3.5" />
              <span>English · తెలుగు · हिन्दी</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Floating Ask GramSeva assistant on non-Help-Desk pages */}
      {location.pathname !== '/help-desk' && <AskGramSevaWidget />}

      {/* iOS Safari install instruction modal */}
      {showIOSGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-2xl">
            <h3 className="font-display text-lg font-semibold text-[var(--text-primary)]">
              Install GramSeva Digital on iOS
            </h3>
            <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-[var(--text-secondary)]">
              <li>Tap the <strong>Share</strong> icon in Safari’s toolbar.</li>
              <li>Scroll down and tap <strong>Add to Home Screen</strong>.</li>
              <li>Tap <strong>Add</strong> for offline rural access.</li>
            </ol>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 min-h-[44px] w-full rounded-lg bg-[#D95B07] text-sm font-semibold text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
