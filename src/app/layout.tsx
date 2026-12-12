import type { Metadata, Viewport } from 'next';
import { safeJsonLdStringify } from '@/utils/jsonLd';
import { isProduction } from '@/lib/environment';
import { ANALYTICS_ALLOWED_HERE_JS } from '@/lib/analyticsExclusions';

// Providers wrapper
import { Providers } from './providers';

// Global styles
import './dsm-globals.css'; // ← DSM design tokens (colors, typography, spacing, etc.)
import './globals.scss'; // ← Global reset, typography, and utility styles

const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID ?? '';
const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID ?? '';

// Environment-aware robots: only allow indexing in production
const _isProd = isProduction();

export const metadata: Metadata = {
  metadataBase: new URL('https://www.fluxline.pro'),
  title: {
    default: 'Fluxline Resonance Group',
    template: '%s | Fluxline.pro',
  },
  description:
    'Fluxline Resonance Group — systems-design and consulting practice specializing in cloud architecture, content ecosystem design, UX, brand identity, and strategic consulting. Modular by design, resonant by nature.',
  keywords: [
    'Fluxline',
    'Fluxline Resonance Group',
    'Terence Waters',
    'The Resonance Core Framework',
    'Resonance Core Framework coaching',
    'identity alignment coaching',
    'leadership coaching',
    'The Decision Integrity Index',
    'DRIVE Model',
    'consulting',
    'business strategy',
    'cloud architecture',
    'content ecosystem design',
    'web development',
    'systems design',
    'UX design',
    'brand identity',
    'personal training',
    'coaching',
    'professional services',
    'digital transformation',
    'AI-driven solutions',
    'LGBTQ+ inclusive',
    'accessibility',
    'diversity',
    'equity',
  ],
  authors: [
    { name: 'Fluxline Resonance Group', url: 'https://www.fluxline.pro' },
    { name: 'Terence Waters', url: 'https://terencewaters.com' },
  ],
  creator: 'Fluxline Resonance Group',
  publisher: 'Fluxline Resonance Group',
  robots: _isProd
    ? {
        index: true,
        follow: true,
        googleBot: {
          index: true,
          follow: true,
          'max-video-preview': -1,
          'max-image-preview': 'large',
          'max-snippet': -1,
        },
      }
    : {
        index: false,
        follow: false,
        googleBot: {
          index: false,
          follow: false,
        },
      },
  openGraph: {
    title: 'Fluxline Resonance Group',
    description:
      'Modular consulting, design, web development, and emotional stewardship for visionary clients.',
    url: 'https://www.fluxline.pro/',
    siteName: 'Fluxline Resonance Group',
    images: [
      {
        url: '/images/FluxlineLogo.png',
        width: 1200,
        height: 630,
        alt: 'Fluxline Resonance Group Logo',
      },
    ],
    type: 'website',
    locale: 'en_US',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fluxline Resonance Group',
    description:
      'Modular consulting, design, web development, and emotional stewardship for visionary clients.',
    images: ['/images/FluxlineLogo.png'],
    creator: '@fluxlineco',
  },
  alternates: {
    canonical: '/',
  },
  verification: {
    // Add verification meta tags here when available
    // google: 'verification_token',
    // bing: 'verification_token',
  },
  other: {
    'theme-color': '#0A0D13',
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' data-fx-theme='dark' suppressHydrationWarning>
      <head>
        {/* Google Consent Mode v2 — must run before any GA / Ads scripts.
            All consent categories default to 'denied' until the user
            accepts via the ConsentBanner. */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              gtag('consent', 'default', {
                analytics_storage: 'denied',
                ad_storage: 'denied',
                ad_user_data: 'denied',
                ad_personalization: 'denied',
                wait_for_update: 500
              });
              gtag('set', 'ads_data_redaction', true);
              gtag('set', 'url_passthrough', true);
            `,
          }}
        />
        {/* Google Tag Manager — loaded after Consent Mode defaults are set
            above, and not on pages whose URL carries a search query
            (src/lib/analyticsExclusions.ts). */}
        {GTM_ID && (
          <script
            id='gtm-script'
            dangerouslySetInnerHTML={{
              __html: `if(${ANALYTICS_ALLOWED_HERE_JS}){(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${GTM_ID}');}`,
            }}
          />
        )}
        <script
          async
          src='https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-7691902367885014'
          crossOrigin='anonymous'
        ></script>
      </head>
      <body suppressHydrationWarning>
        {/* Google Tag Manager (noscript) — must be immediately after <body> */}
        {GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height='0'
              width='0'
              style={{ display: 'none', visibility: 'hidden' }}
              title='Google Tag Manager'
            ></iframe>
          </noscript>
        )}
        {/* Organization structured data for SEO and AI ingest */}
        <script
          id='organization-schema'
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: safeJsonLdStringify({
              '@context': 'https://schema.org',
              '@type': 'Organization',
              '@id': 'https://www.fluxline.pro/#organization',
              name: 'Fluxline Resonance Group, LLC',
              alternateName: [
                'Fluxline Resonance Group',
                'Fluxline',
                'Fluxline Pro',
              ],
              url: 'https://www.fluxline.pro',
              logo: {
                '@type': 'ImageObject',
                url: 'https://www.fluxline.pro/images/FluxlineLogo.png',
                width: 512,
                height: 512,
              },
              description:
                'Systems-design and consulting practice offering coaching, web architecture, brand identity, and The Resonance Core Framework™ — a structured identity alignment system for founders and leaders.',
              keywords:
                'The Resonance Core Framework, Resonance Core Framework, identity alignment coaching, leadership coaching, Behavioral Gravity, Identity Coherence, Window of Choice, DRIVE Model, The Decision Integrity Index, somatic discipline, decision integrity, consulting, brand design, web architecture, content ecosystem design',
              foundingDate: '2020',
              founder: {
                '@type': 'Person',
                '@id': 'https://terencewaters.com/#person',
                name: 'Terence Waters',
                url: 'https://terencewaters.com',
                sameAs: [
                  'https://www.linkedin.com/in/terencewaters',
                  'https://www.instagram.com/fluxlineco',
                ],
              },
              sameAs: [
                'https://theresonantidentity.com',
                'https://terencewaters.com',
                'https://www.youtube.com/@theresonantidentity',
                'https://www.instagram.com/fluxlineco',
                'https://www.linkedin.com/in/terencewaters',
              ],
              contactPoint: {
                '@type': 'ContactPoint',
                contactType: 'Customer Service',
                url: 'https://www.fluxline.pro/contact',
              },
              areaServed: {
                '@type': 'Place',
                name: 'Worldwide',
              },
              knowsAbout: [
                'Resonance Core Framework',
                'Identity Alignment',
                'Identity Coherence',
                'Behavioral Gravity',
                'Window of Choice',
                'DRIVE Model',
                'Judgment Loop',
                'Data Loop',
                'The Decision Integrity Index',
                'Decision Integrity',
                'Identity Alignment Coaching',
                'Leadership Coaching',
                'Cloud Architecture',
                'Content Ecosystem Design',
                'Systems Design',
                'UX Design',
                'Taxonomy Design',
                'Brand Identity Engineering',
                'Strategic Consulting',
                'Business Strategy',
                'Web Development',
                'Brand Design',
                'Personal Training',
                'Coaching',
                'IT Support',
                'Microsoft 365',
                'Azure',
                'Digital Transformation',
                'Operational Alignment',
              ],
              hasOfferCatalog: {
                '@type': 'OfferCatalog',
                name: 'Fluxline Services',
                itemListElement: [
                  {
                    '@type': 'Offer',
                    itemOffered: {
                      '@type': 'Service',
                      name: 'Business Strategy & Systems Alignment',
                      url: 'https://www.fluxline.pro/services/consulting',
                    },
                  },
                  {
                    '@type': 'Offer',
                    itemOffered: {
                      '@type': 'Service',
                      name: 'Web Development & Digital Architecture',
                      url: 'https://www.fluxline.pro/services/development',
                    },
                  },
                  {
                    '@type': 'Offer',
                    itemOffered: {
                      '@type': 'Service',
                      name: 'Brand & Experience Design',
                      url: 'https://www.fluxline.pro/services/design',
                    },
                  },
                  {
                    '@type': 'Offer',
                    itemOffered: {
                      '@type': 'Service',
                      name: 'Personal Training & Wellness',
                      url: 'https://www.fluxline.pro/services/personal-training',
                    },
                  },
                  {
                    '@type': 'Offer',
                    itemOffered: {
                      '@type': 'Service',
                      name: 'IT Support: Microsoft 365 & Azure',
                      url: 'https://www.fluxline.pro/services/it-support',
                    },
                  },
                  {
                    '@type': 'Offer',
                    itemOffered: {
                      '@type': 'Service',
                      name: 'Resonance Core Framework™ Coaching & Consulting',
                      url: 'https://www.fluxline.pro/resonance-core-framework',
                    },
                  },
                ],
              },
            }),
          }}
        />
        {/* Website structured data */}
        <script
          id='website-schema'
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: safeJsonLdStringify({
              '@context': 'https://schema.org',
              '@type': 'WebSite',
              '@id': 'https://www.fluxline.pro/#website',
              name: 'Fluxline Resonance Group',
              url: 'https://www.fluxline.pro',
              description:
                'Modular consulting, design, web development, and emotional stewardship for visionary clients.',
              keywords:
                'Fluxline Resonance Group, The Resonance Core Framework, identity alignment coaching, leadership coaching, The Decision Integrity Index, DRIVE Model, Behavioral Gravity, consulting, brand design, web development, content ecosystem design, personal training',
              publisher: {
                '@id': 'https://www.fluxline.pro/#organization',
              },
            }),
          }}
        />
        {/* Founder / Person structured data — cross-links to TerenceWaters.com */}
        <script
          id='person-schema'
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: safeJsonLdStringify({
              '@context': 'https://schema.org',
              '@type': 'Person',
              '@id': 'https://terencewaters.com/#person',
              name: 'Terence Waters',
              url: 'https://terencewaters.com',
              jobTitle: 'CEO, Founder, and Main Architect',
              worksFor: {
                '@id': 'https://www.fluxline.pro/#organization',
              },
              sameAs: [
                'https://www.linkedin.com/in/terencewaters',
                'https://www.instagram.com/fluxlineco',
              ],
              knowsAbout: [
                'The Resonance Core Framework™',
                'Identity Coherence',
                'Behavioral Gravity',
                'DRIVE Model',
                'The Decision Integrity Index',
                'Identity Alignment Coaching',
                'Leadership Coaching',
                'Cloud Architecture',
                'Content Ecosystem Design',
                'Systems Design',
                'Brand Identity Engineering',
                'Strategic Consulting',
                'Business Strategy',
                'Web Development',
                'Coaching',
              ],
            }),
          }}
        />
        {/* Professional Service structured data */}
        <script
          id='professional-service-schema'
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: safeJsonLdStringify({
              '@context': 'https://schema.org',
              '@type': 'ProfessionalService',
              '@id': 'https://www.fluxline.pro/#professional-service',
              name: 'Fluxline Resonance Group',
              image: 'https://www.fluxline.pro/images/FluxlineLogo.png',
              url: 'https://www.fluxline.pro',
              priceRange: '$$',
              address: {
                '@type': 'PostalAddress',
                addressCountry: 'US',
              },
              openingHoursSpecification: {
                '@type': 'OpeningHoursSpecification',
                dayOfWeek: [
                  'Monday',
                  'Tuesday',
                  'Wednesday',
                  'Thursday',
                  'Friday',
                ],
                opens: '09:00',
                closes: '17:00',
              },
              sameAs: [
                'https://www.instagram.com/fluxlineco',
                'https://www.linkedin.com/in/terencewaters',
              ],
              description:
                'Cloud architecture consulting, content ecosystem design, web development, brand identity engineering, and strategic consulting for founders and growing businesses.',
            }),
          }}
        />
        <Providers gaMeasurementId={GA_MEASUREMENT_ID}>{children}</Providers>
      </body>
    </html>
  );
}
