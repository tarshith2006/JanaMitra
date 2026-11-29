import { useEffect, useRef, useState } from 'react';

export interface OfflineRouteCapability {
  path: string;
  labelKey: string;
  fallbackLabel: string;
  offlineReady: boolean;
  note: string;
}

export const OFFLINE_ROUTE_CAPABILITIES: OfflineRouteCapability[] = [
  {
    path: '/services',
    labelKey: 'nav.services',
    fallbackLabel: 'e-Governance Services',
    offlineReady: true,
    note: 'All 14 guides, checklists & CSC tips',
  },
  {
    path: '/schemes',
    labelKey: 'nav.schemes',
    fallbackLabel: 'Scheme Finder',
    offlineReady: true,
    note: 'Eligibility wizard & local scheme dataset',
  },
  {
    path: '/literacy',
    labelKey: 'nav.literacy',
    fallbackLabel: 'Digital Literacy Academy',
    offlineReady: true,
    note: 'All 6 lessons, quizzes & saved progress',
  },
  {
    path: '/stay-safe',
    labelKey: 'nav.staySafe',
    fallbackLabel: 'Stay Safe Online',
    offlineReady: true,
    note: 'Scam simulator, Do/Don’t cards & safety quiz',
  },
  {
    path: '/farmer-hub',
    labelKey: 'nav.farmerHub',
    fallbackLabel: 'Farmer Hub',
    offlineReady: true,
    note: 'Cached seasonal advisories & sample benchmarks',
  },
  {
    path: '/survey',
    labelKey: 'nav.survey',
    fallbackLabel: 'Field Survey',
    offlineReady: true,
    note: 'Offline queue — auto-syncs when reconnected',
  },
  {
    path: '/about',
    labelKey: 'nav.about',
    fallbackLabel: 'About Project',
    offlineReady: true,
    note: 'Project team, methodology & references',
  },
  {
    path: '/events',
    labelKey: 'nav.events',
    fallbackLabel: 'Workshops',
    offlineReady: false,
    note: 'Live RSVP & volunteer signup require internet',
  },
  {
    path: '/insights',
    labelKey: 'nav.insights',
    fallbackLabel: 'Insights',
    offlineReady: false,
    note: 'Live volunteer analytics require internet',
  },
  {
    path: '/help-desk',
    labelKey: 'nav.helpDesk',
    fallbackLabel: 'Help Desk',
    offlineReady: false,
    note: 'Live AI chat & ticket sync require internet (built-in FAQ works offline)',
  },
  {
    path: '/auth',
    labelKey: 'nav.signIn',
    fallbackLabel: 'Sign In',
    offlineReady: false,
    note: 'Account sign-in requires internet',
  },
];

export function getRouteOfflineCapability(pathname: string): OfflineRouteCapability {
  if (pathname === '/') {
    return {
      path: '/',
      labelKey: 'nav.home',
      fallbackLabel: 'Home',
      offlineReady: true,
      note: 'Core overview & cached navigation ready offline',
    };
  }
  const found = OFFLINE_ROUTE_CAPABILITIES.find((item) => item.path === pathname);
  return (
    found ?? {
      path: pathname,
      labelKey: 'nav.home',
      fallbackLabel: 'Page',
      offlineReady: true,
      note: 'Cached guide ready offline',
    }
  );
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  return isOnline;
}

export interface OfflineCacheStatus {
  isOnline: boolean;
  toastType: 'offline' | 'reconnected' | null;
  dismissToast: () => void;
  swCached: boolean;
  cachedEntries: number;
}

export function useOfflineCacheStatus(): OfflineCacheStatus {
  const isOnline = useOnlineStatus();
  const prevOnlineRef = useRef<boolean>(isOnline);
  const [toastType, setToastType] = useState<'offline' | 'reconnected' | null>(null);
  const [swCached, setSwCached] = useState(false);
  const [cachedEntries, setCachedEntries] = useState(0);

  // Detect live connectivity transitions to show a subtle toast notification
  useEffect(() => {
    const wasOnline = prevOnlineRef.current;
    prevOnlineRef.current = isOnline;

    if (wasOnline && !isOnline) {
      setToastType('offline');
    } else if (!wasOnline && isOnline) {
      setToastType('reconnected');
      const timer = window.setTimeout(() => {
        setToastType((current) => (current === 'reconnected' ? null : current));
      }, 4500);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isOnline]);

  // Inspect real PWA service worker / Cache Storage state gracefully
  useEffect(() => {
    let active = true;

    async function inspectCache() {
      let hasSw = false;
      let entryCount = 0;

      try {
        if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.getRegistration();
          hasSw = Boolean(reg?.active || navigator.serviceWorker.controller);
        }
        if (typeof window !== 'undefined' && 'caches' in window) {
          const names = await window.caches.keys();
          for (const name of names) {
            const cache = await window.caches.open(name);
            const keys = await cache.keys();
            entryCount += keys.length;
          }
        }
      } catch {
        // Ignore restricted iframe/sandbox cache inspection errors
      }

      if (active) {
        setSwCached(hasSw || entryCount > 0);
        setCachedEntries(entryCount);
      }
    }

    void inspectCache();
    return () => {
      active = false;
    };
  }, [isOnline]);

  return {
    isOnline,
    toastType,
    dismissToast: () => setToastType(null),
    swCached,
    cachedEntries,
  };
}
