import React from 'react';
import type { Metadata } from 'next';
import RcfGlossaryClient from './RcfGlossaryClient';
import { safeJsonLdStringify } from '@/utils/jsonLd';
import { RCF_TRADEMARK } from '@/lib/resonanceCore';
import {
  RCF_GLOSSARY,
  RCF_GLOSSARY_PATH,
  RCF_GLOSSARY_SOURCE,
} from '@/assets/rcf/glossary-part-1';

const PAGE_URL = `https://www.fluxline.pro${RCF_GLOSSARY_PATH}/`;
const TITLE = `${RCF_TRADEMARK} Glossary | Fluxline Resonance Group`;
const DESCRIPTION =
  'Every term in the Glossary – Part I of The Resonance Core Framework™, First Edition, Volume I, word for word from the book.';

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  keywords: [
    'Resonance Core Framework glossary',
    'RCF glossary',
    'Window of Choice',
    'DRIVE',
    'Identity Coherence',
    'Embodied Awareness',
    'Decision Integrity Index',
  ],
  openGraph: {
    title: `${RCF_TRADEMARK} Glossary`,
    description: DESCRIPTION,
    url: PAGE_URL,
    siteName: 'Fluxline',
    type: 'website',
  },
  twitter: {
    card: 'summary',
    title: `${RCF_TRADEMARK} Glossary`,
    description: DESCRIPTION,
  },
  alternates: {
    canonical: `${RCF_GLOSSARY_PATH}/`,
  },
  robots: {
    index: true,
    follow: true,
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'DefinedTermSet',
  '@id': `${PAGE_URL}#terms`,
  name: `${RCF_TRADEMARK} Glossary – Part I`,
  description: RCF_GLOSSARY_SOURCE,
  url: PAGE_URL,
  hasDefinedTerm: RCF_GLOSSARY.map((entry) => ({
    '@type': 'DefinedTerm',
    '@id': `${PAGE_URL}#${entry.id}`,
    name: entry.term,
    description: entry.definition,
    url: `${PAGE_URL}#${entry.id}`,
    inDefinedTermSet: `${PAGE_URL}#terms`,
  })),
};

export default function RcfGlossaryPage() {
  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{ __html: safeJsonLdStringify(jsonLd) }}
      />
      <RcfGlossaryClient />
    </>
  );
}
