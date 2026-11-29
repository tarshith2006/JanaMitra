import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { isOfficialPortalUrl } from '../../shared/schemas.ts';

interface OfficialPortalLinkProps {
  href: string;
  label?: string;
  className?: string;
  children: React.ReactNode;
}

interface PendingPortalBanner {
  href: string;
  label: string;
  host: string;
}

function isInsideIframe(): boolean {
  try {
    return typeof window !== 'undefined' && window.self !== window.top;
  } catch {
    return true;
  }
}

function getHostname(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

/**
 * Verified official government portal link that opens in a new tab natively,
 * and—when running inside an embedded preview iframe where popups may be restricted—
 * also offers an immediate direct-redirect (`target="_top"`) and copy-URL bar.
 */
export const OfficialPortalLink: React.FC<OfficialPortalLinkProps> = ({
  href,
  label,
  className = '',
  children,
}) => {
  const [banner, setBanner] = useState<PendingPortalBanner | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!banner) return;
    const timer = window.setTimeout(() => setBanner(null), 12000);
    return () => window.clearTimeout(timer);
  }, [banner]);

  if (!isOfficialPortalUrl(href)) {
    return null;
  }

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    e.stopPropagation();

    // Let the browser perform native target="_blank" navigation.
    // In embedded iframes, also show a direct-redirect & copy fallback bar in case popups are blocked.
    if (isInsideIframe()) {
      setCopied(false);
      setBanner({
        href,
        label: label || getHostname(href),
        host: getHostname(href),
      });
    }
  };

  const handleCopy = async () => {
    if (!banner) return;
    try {
      await navigator.clipboard.writeText(banner.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={`relative z-20 cursor-pointer ${className}`}
      >
        {children}
      </a>

      {banner &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="status"
            className="fixed bottom-4 left-4 z-50 w-[min(390px,calc(100vw-2rem))] rounded-2xl border border-[var(--border-subtle)] bg-[#0C1B33] p-4 text-white shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold text-amber-300">Official Government Portal</p>
                <p className="mt-0.5 truncate font-display text-sm font-semibold">{banner.label}</p>
                <p className="mt-0.5 truncate font-mono-tabular text-xs text-slate-300">
                  {banner.href}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBanner(null)}
                aria-label="Dismiss portal link bar"
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-[11px] leading-relaxed text-slate-300">
              If a new tab didn’t open automatically in this preview window, open the official portal directly or copy the link:
            </p>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <a
                href={banner.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg bg-[#D95B07] px-3 text-xs font-semibold text-white transition hover:bg-[#BE4D04]"
              >
                Open New Tab
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
              <a
                href={banner.href}
                target="_top"
                rel="noopener noreferrer"
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/25 bg-white/10 px-3 text-xs font-semibold text-white transition hover:bg-white/20"
              >
                Redirect Directly
              </a>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-lg border border-white/20 px-3 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy URL'}
              </button>
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
