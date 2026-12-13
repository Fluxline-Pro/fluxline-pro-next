'use client';

import Link from 'next/link';
import FxContainer from '@/theme/components/dsm/FxContainer';
import FxRailLayout from '@/theme/components/dsm/FxRailLayout';
import FxFeatureCallout from '@/theme/components/dsm/FxFeatureCallout';
import { FxBookingTrigger } from '@/theme/components/dsm/FxBookingModal';
import { ContactForm } from './components/ContactForm';
import NewsletterSignup from '@/components/NewsletterSignup';
import ContactImage from '@/assets/images/ContactMe2400x1600.jpg';

/** The booking flow, in the words the /book page uses. */
const BOOKING_STEPS = [
  'Choose the service(s) you need, or select "Help me choose".',
  'Answer a few short questions so we can make the most of our time.',
  'Enter your contact details, pick a meeting length, and schedule your Zoom call.',
];

export default function ContactPage() {
  return (
    <FxContainer style={{ padding: '118px 32px 60px' }}>
      {/* Phones: the portrait is hidden and the Let's Connect card moves below
          the main column, so "Book a Conversation" comes first. */}
      <FxRailLayout
        parallax
        railClassName='fx-contact-rail'
        rail={
          <div>
            <div
              style={{
                background: 'var(--fx-surface-card)',
                border: '1px solid var(--fx-border)',
                borderRadius: 14,
                overflow: 'hidden',
              }}
            >
              <img
                className='fx-contact-portrait'
                src={ContactImage.src}
                alt='Terence Waters, CEO, founder, and main architect of Fluxline Resonance Group, seated in front of abstract paintings'
                style={{
                  display: 'block',
                  width: '100%',
                  aspectRatio: '4/3',
                  objectFit: 'cover',
                  background: 'var(--fx-bg-deep)',
                }}
              />
              <div
                className='fx-contact-rail-info'
                style={{
                  padding: '16px 20px',
                  borderTop: '1px solid var(--fx-border)',
                }}
              >
                <div
                  style={{
                    fontWeight: 700,
                    fontSize: 17,
                    color: 'var(--fx-text-bright)',
                  }}
                >
                  Let&apos;s Connect
                </div>
                <div
                  style={{
                    fontSize: 13,
                    color: 'var(--fx-text-soft)',
                    marginTop: 3,
                  }}
                >
                  Salt Lake City, Utah
                </div>
                <div
                  style={{
                    display: 'flex',
                    gap: 14,
                    marginTop: 14,
                    flexWrap: 'wrap',
                  }}
                >
                  {[
                    { label: 'Email', href: 'mailto:support@fluxline.pro' },
                    {
                      label: 'Facebook',
                      href: 'https://www.facebook.com/fluxline',
                    },
                    {
                      label: 'Instagram',
                      href: 'https://instagram.com/fluxlineco',
                    },
                    {
                      label: 'GitHub',
                      href: 'https://github.com/fluxline-pro',
                    },
                  ].map((link) => (
                    <a
                      key={link.label}
                      href={link.href}
                      style={{
                        color: 'var(--fx-text-soft)',
                        fontSize: 13,
                        fontWeight: 600,
                        textDecoration: 'none',
                      }}
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>
            <Link
              href='/#contact'
              style={{
                display: 'inline-block',
                marginTop: 14,
                color: 'var(--fx-text-soft)',
                fontSize: 13.5,
                fontWeight: 600,
                textDecoration: 'none',
              }}
            >
              ← Back to Fluxline
            </Link>
          </div>
        }
      >
        {/* Heading */}
        <div>
          <h1
            style={{
              fontSize: 38,
              fontWeight: 800,
              color: 'var(--fx-text-heading)',
              margin: '0 0 10px',
              letterSpacing: '-.01em',
            }}
          >
            Start a Conversation
          </h1>
          <p
            style={{
              fontSize: 16,
              lineHeight: 1.7,
              color: 'var(--fx-text-body)',
              margin: 0,
              maxWidth: '60ch',
            }}
          >
            Fluxline Resonance Group is based in Salt Lake City, Utah. We work
            with founders, leaders, and creatives on{' '}
            <Link href='/services/resonance-core'>
              Resonance Core Framework™ coaching
            </Link>
            , <Link href='/services/consulting'>business strategy</Link>,{' '}
            <Link href='/services/design'>brand design</Link>,{' '}
            <Link href='/services/development'>web development</Link>,{' '}
            <Link href='/services/it-support'>IT support</Link>, and{' '}
            <Link href='/services/personal-training'>personal training</Link>.{' '}
            The best place to start is a free consultation — a short call where
            we explore your goals together and map out what&apos;s possible. Or
            just write us a note below.
          </p>
        </div>

        {/* Book a Conversation: the standout next step (same featured callout as
            the RCF and Business Strategy sections on /services). The note
            form below stays available but is deliberately secondary. */}
        <FxFeatureCallout
          id='consultation'
          label='Start here'
          title='Book a Conversation'
          titleAs='h2'
          description={
            <>
              Walk us through your vision and we&apos;ll design the systems,
              strategies, and practices that move it forward. No commitment
              required.
            </>
          }
          blurb='Tell us about your needs and schedule a Zoom call, all in three quick steps.'
          style={{ padding: 0 }}
        >
          <ol
            style={{
              margin: '0 0 var(--fx-space-l)',
              paddingLeft: 'var(--fx-space-l)',
              listStyle: 'decimal',
              display: 'grid',
              gap: 'var(--fx-space-xs)',
              fontSize: 'var(--fx-body-sm-size)',
              lineHeight: 'var(--fx-body-sm-leading)',
              color: 'var(--fx-text-body)',
              maxWidth: '60ch',
            }}
          >
            {BOOKING_STEPS.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {/* Opens the Book a Conversation dialog (#408). */}
          <FxBookingTrigger
            variant='primary'
            size='lg'
            className='fx-feature-callout-action'
          />
          <p
            style={{
              fontSize: 'var(--fx-body-sm-size)',
              color: 'var(--fx-text-muted)',
              marginTop: 'var(--fx-space-s)',
            }}
          >
            Pitching a guest spot on the show?{' '}
            <Link href='/book/?service=podcast_guest'>
              I want to be a guest on The Resonant Identity Podcast
            </Link>
          </p>
        </FxFeatureCallout>

        {/* Form card (secondary) */}
        <div
          id='note'
          style={{
            scrollMarginTop: 96,
            background: 'var(--fx-surface-inset)',
            border: '1px solid var(--fx-border-subtle)',
            borderRadius: 'var(--fx-radius-card)',
            padding: 'var(--fx-space-l) var(--fx-space-xl)',
          }}
        >
          <div
            style={{
              fontWeight: 700,
              fontSize: 'var(--fx-body-size)',
              color: 'var(--fx-text-heading)',
              marginBottom: 'var(--fx-space-xxs)',
            }}
          >
            Prefer to write? Send us a note.
          </div>
          <div
            style={{
              fontSize: 'var(--fx-body-sm-size)',
              color: 'var(--fx-text-muted)',
              marginBottom: 'var(--fx-space-l)',
            }}
          >
            We read every note and respond as soon as we can.
          </div>
          <ContactForm />
        </div>

        <div
          style={{
            background: 'var(--fx-surface-card)',
            border: '1px solid var(--fx-border)',
            borderRadius: 14,
            padding: '22px 24px',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div
            style={{
              fontWeight: 700,
              fontSize: 15,
              color: 'var(--fx-text-bright)',
              marginBottom: 6,
            }}
          >
            TRI Newsletter
          </div>
          <div
            style={{
              fontSize: 13.5,
              lineHeight: 1.6,
              color: 'var(--fx-text-muted)',
              marginBottom: 14,
            }}
          >
            Insights on Fluxline and the Resonance Core Framework™. Book launch
            updates included. No spam, ever.
          </div>
          <div style={{ marginTop: 'auto' }}>
            <NewsletterSignup size='sm' />
          </div>
        </div>
      </FxRailLayout>
    </FxContainer>
  );
}
