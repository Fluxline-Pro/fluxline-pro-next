'use client';

import React, { useEffect } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import Script from 'next/script';
import { useConsentStore } from '@/store';
import {
  analyticsOptOutKey,
  isAnalyticsExcluded,
} from '@/lib/analyticsExclusions';

interface GoogleAnalyticsProps {
  measurementId: string;
}

/**
 * Query parameters that are never sent to Google: `q` is what people type
 * into the ecosystem search. Fluxline does not retain search questions, so
 * they must not reach analytics either.
 */
export const REDACTED_QUERY_PARAMS = ['q'] as const;

/** A query string (no leading `?`) with the redacted parameters removed. */
export function redactSearchParams(search: string): string {
  const params = new URLSearchParams(search);
  for (const key of REDACTED_QUERY_PARAMS) params.delete(key);
  return params.toString();
}

/** An absolute URL with the redacted parameters removed ('' stays ''). */
export function redactUrl(url: string): string {
  if (!url) return url;
  try {
    const parsed = new URL(url);
    const search = redactSearchParams(parsed.search);
    parsed.search = search ? `?${search}` : '';
    return parsed.toString();
  } catch {
    return url;
  }
}

/**
 * Pushes an updated consent state to gtag whenever the user's stored
 * consent preferences change.  The script itself is only rendered when
 * a valid measurement ID is provided.
 *
 * On excluded paths (`src/lib/analyticsExclusions.ts`, e.g. `/search`) GA
 * does not run: the scripts are not loaded, no page view is sent, and if gtag
 * is already loaded from an earlier page it is switched off with Google's
 * per-property opt-out (`window['ga-disable-<ID>']`) until the visitor leaves.
 */
export default function GoogleAnalytics({
  measurementId,
}: GoogleAnalyticsProps) {
  const consent = useConsentStore((s) => s.consent);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // Redacted BEFORE it becomes an effect dependency, so typing a search
  // (which only changes `q`) never sends a page view.
  const search = redactSearchParams(searchParams.toString());
  const excluded = isAnalyticsExcluded(pathname);

  // Google's documented opt-out flag: while true, gtag sends nothing for this
  // property, including GA4's automatic history-change page views. Declared
  // before the page-view effect so it is set first.
  useEffect(() => {
    if (!measurementId) return;
    (window as unknown as Record<string, unknown>)[
      analyticsOptOutKey(measurementId)
    ] = excluded;
  }, [excluded, measurementId]);

  // Back/Forward changes the address bar before React re-renders, and gtag's
  // own history listener would see the query first. A capture listener,
  // registered before gtag.js loads, sets the flag synchronously instead.
  useEffect(() => {
    if (!measurementId) return;
    const key = analyticsOptOutKey(measurementId);
    const onPopState = () => {
      (window as unknown as Record<string, unknown>)[key] = isAnalyticsExcluded(
        window.location.pathname
      );
    };
    window.addEventListener('popstate', onPopState, { capture: true });
    return () =>
      window.removeEventListener('popstate', onPopState, { capture: true });
  }, [measurementId]);

  // Sync consent preferences with Google Consent Mode v2 whenever they change
  useEffect(() => {
    if (typeof window === 'undefined' || !window.gtag) return;

    window.gtag('consent', 'update', {
      analytics_storage: consent.analytics ? 'granted' : 'denied',
      ad_storage: consent.adStorage ? 'granted' : 'denied',
      ad_user_data: consent.adUserData ? 'granted' : 'denied',
      ad_personalization: consent.adPersonalization ? 'granted' : 'denied',
    });
  }, [consent]);

  useEffect(() => {
    if (
      excluded ||
      !consent.analytics ||
      typeof window === 'undefined' ||
      !window.gtag
    ) {
      return;
    }

    const pagePath = search ? `${pathname}?${search}` : pathname;

    // GA4 records page_location (the full URL) and page_referrer, not just
    // page_path, so all three are sent without the redacted parameters.
    window.gtag('config', measurementId, {
      page_path: pagePath,
      page_location: redactUrl(window.location.href.split('#')[0]),
      page_referrer: redactUrl(document.referrer),
    });
  }, [consent.analytics, excluded, measurementId, pathname, search]);

  // Excluded paths never load the scripts (a direct visit to /search/).
  if (!measurementId || excluded) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${measurementId}`}
        strategy='afterInteractive'
      />
      <Script id='google-analytics' strategy='afterInteractive'>
        {`
          window.dataLayer = window.dataLayer || [];
          function gtag(){dataLayer.push(arguments);}
          gtag('js', new Date());
          gtag('config', '${measurementId}', { send_page_view: false });
        `}
      </Script>
    </>
  );
}
