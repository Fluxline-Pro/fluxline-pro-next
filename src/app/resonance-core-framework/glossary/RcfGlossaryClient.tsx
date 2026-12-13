'use client';

import React from 'react';
import Link from 'next/link';
import FxContainer from '@/theme/components/dsm/FxContainer';
import { FadeUp } from '@/animations/fade-animations';
import { RCF_FRAMEWORK_PATH, RCF_TRADEMARK } from '@/lib/resonanceCore';
import {
  RCF_GLOSSARY,
  RCF_GLOSSARY_SOURCE,
  RCF_GLOSSARY_UPDATED,
  type RcfGlossaryEntry,
} from '@/assets/rcf/glossary-part-1';

/** Entries grouped under the book's own A–Z letters, in book order. */
const GLOSSARY_BY_LETTER: { letter: string; entries: RcfGlossaryEntry[] }[] =
  RCF_GLOSSARY.reduce<{ letter: string; entries: RcfGlossaryEntry[] }[]>(
    (groups, entry) => {
      const last = groups[groups.length - 1];
      if (last && last.letter === entry.letter) {
        last.entries.push(entry);
      } else {
        groups.push({ letter: entry.letter, entries: [entry] });
      }
      return groups;
    },
    []
  );

export default function RcfGlossaryClient() {
  const currentYear = new Date().getFullYear();

  return (
    <FxContainer>
      <FadeUp duration={0.5} delay={0}>
        <div
          style={{
            padding: '2rem',
            maxWidth: '900px',
            margin: '0 auto',
            width: '100%',
          }}
        >
          {/* Hero Section */}
          <div
            style={{
              border: '1px solid var(--fx-border)',
              backgroundColor: 'var(--fx-surface-card)',
              padding: 'clamp(1.5rem, 4vw, 3rem)',
              borderRadius: 'var(--fx-radius-card)',
              display: 'flex',
              flexDirection: 'column',
              gap: '0.5rem',
            }}
          >
            <div
              style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}
            >
              <Link
                href={`${RCF_FRAMEWORK_PATH}/`}
                aria-label={`Back to ${RCF_TRADEMARK}`}
                style={{
                  color: 'var(--fx-accent)',
                  textDecoration: 'none',
                  display: 'inline-flex',
                  alignItems: 'center',
                  flexShrink: 0,
                }}
              >
                <svg
                  width='24'
                  height='24'
                  fill='none'
                  stroke='currentColor'
                  viewBox='0 0 24 24'
                  xmlns='http://www.w3.org/2000/svg'
                  aria-hidden='true'
                >
                  <path
                    strokeLinecap='round'
                    strokeLinejoin='round'
                    strokeWidth={2}
                    d='M15 19l-7-7 7-7'
                  />
                </svg>
              </Link>
              <h1
                style={{
                  color: 'var(--fx-accent)',
                  fontSize: 'clamp(2rem, 5vw, 3rem)',
                  fontWeight: 700,
                  lineHeight: 1.2,
                  margin: 0,
                  fontFamily: 'var(--fx-font)',
                }}
              >
                {RCF_TRADEMARK} Glossary
              </h1>
            </div>
            <p
              style={{
                color: 'var(--fx-text-muted)',
                fontSize: '1.125rem',
                lineHeight: 1.6,
                margin: '1rem 0 0',
              }}
            >
              Part I: The Self (Inner Alignment)
            </p>
          </div>

          {/* Source and date */}
          <div
            style={{
              marginTop: '2rem',
              color: 'var(--fx-text-body)',
              lineHeight: 1.7,
            }}
          >
            <p style={{ margin: '0 0 0.75rem' }}>
              <strong>Last Updated:</strong> {RCF_GLOSSARY_UPDATED}
            </p>
            <p style={{ margin: '0 0 0.75rem' }}>
              These definitions come word for word from{' '}
              <em>{RCF_GLOSSARY_SOURCE}</em>. Each entry ends with the chapter
              where the book introduces the term, and entries marked
              &ldquo;(established term)&rdquo; come from existing research or
              philosophy as The RCF uses them.
            </p>
            <p style={{ margin: 0 }}>
              Part II and Part III terms will be added as Volumes II and III are
              published.
            </p>
          </div>

          {/* Letter jump bar */}
          <nav
            aria-label='Glossary letters'
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '0.5rem',
              marginTop: '2rem',
              paddingBottom: '1.5rem',
              borderBottom: '1px solid var(--fx-border)',
            }}
          >
            {GLOSSARY_BY_LETTER.map(({ letter }) => (
              <a
                key={letter}
                href={`#letter-${letter.toLowerCase()}`}
                style={{
                  color: 'var(--fx-accent)',
                  fontWeight: 600,
                  textDecoration: 'none',
                  minWidth: '1.75rem',
                  textAlign: 'center',
                }}
              >
                {letter}
              </a>
            ))}
          </nav>

          {/* Entries */}
          {GLOSSARY_BY_LETTER.map(({ letter, entries }) => (
            <section
              key={letter}
              id={`letter-${letter.toLowerCase()}`}
              aria-labelledby={`letter-${letter.toLowerCase()}-heading`}
              style={{ marginTop: '2.5rem', scrollMarginTop: '6rem' }}
            >
              <h2
                id={`letter-${letter.toLowerCase()}-heading`}
                style={{
                  color: 'var(--fx-accent)',
                  fontSize: '1.75rem',
                  fontWeight: 700,
                  margin: '0 0 1rem',
                  fontFamily: 'var(--fx-font)',
                }}
              >
                {letter}
              </h2>
              <dl style={{ margin: 0 }}>
                {entries.map((entry) => (
                  <div
                    key={entry.id}
                    id={entry.id}
                    style={{ marginBottom: '1.25rem', scrollMarginTop: '6rem' }}
                  >
                    <dt
                      style={{
                        color: 'var(--fx-text-heading)',
                        fontWeight: 700,
                        marginBottom: '0.25rem',
                      }}
                    >
                      {entry.term}
                    </dt>
                    <dd
                      style={{
                        margin: 0,
                        color: 'var(--fx-text-body)',
                        lineHeight: 1.7,
                      }}
                    >
                      {entry.definition}{' '}
                      <span
                        style={{
                          color: 'var(--fx-text-muted)',
                          fontStyle: 'italic',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {entry.chapter}
                      </span>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}

          {/* Copyright Footer */}
          <div
            style={{
              marginTop: '3rem',
              paddingTop: '1.5rem',
              borderTop: '1px solid var(--fx-border)',
              textAlign: 'center',
              color: 'var(--fx-text-faint)',
              fontSize: '0.875rem',
            }}
          >
            <p>
              &copy; {currentYear} Fluxline Resonance Group, LLC. All rights
              reserved.
            </p>
          </div>
        </div>
      </FadeUp>
    </FxContainer>
  );
}
