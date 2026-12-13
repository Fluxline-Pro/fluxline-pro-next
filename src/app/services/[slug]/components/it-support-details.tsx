'use client';

import React from 'react';
import FxCard from '@/theme/components/dsm/FxCard';
import FxCallout from '@/theme/components/dsm/FxCallout';
import FxReveal from '@/theme/components/dsm/FxReveal';
import { AZURE_MANAGEMENT } from '@/lib/offerings';
import {
  IT_AFTER_HOURS_NOTE,
  IT_BLOCK_NOTES,
  IT_BLOCKS,
  IT_CHANNELS,
  IT_COMMITMENT,
  IT_FAIR_USE_NOTE,
  IT_LICENSES_NOTE,
  IT_NOT_OFFERED,
  IT_OWNERSHIP_PROMISE,
  IT_PLAN_ADD_ONS,
  IT_RATES,
  IT_REMOTE_NOTE,
  IT_RESPONSE_TARGETS,
  IT_START_OPTIONS,
  IT_SUPPORT_DEFINITIONS,
  IT_SUPPORT_HOURS,
} from '../../it-support-content';
import { OfferingTierCards } from './offering-tier-cards';

const h2: React.CSSProperties = {
  color: 'var(--fx-accent)',
  fontSize: 'var(--fx-h2-size)',
  fontWeight: 700,
  margin: 0,
};

const h3: React.CSSProperties = {
  margin: 0,
  fontSize: 'var(--fx-body-size)',
  fontWeight: 700,
  color: 'var(--fx-text-heading)',
};

const body: React.CSSProperties = {
  color: 'var(--fx-text-body)',
  fontSize: 'var(--fx-body-size)',
  lineHeight: 1.7,
  margin: 0,
};

const muted: React.CSSProperties = {
  color: 'var(--fx-text-muted)',
  fontSize: 'var(--fx-body-sm-size)',
  lineHeight: 'var(--fx-body-sm-leading)',
  margin: 0,
};

const price: React.CSSProperties = {
  color: 'var(--fx-accent)',
  fontWeight: 700,
  fontSize: 'var(--fx-body-size)',
  margin: 0,
  whiteSpace: 'nowrap',
};

const list: React.CSSProperties = {
  margin: 0,
  paddingLeft: 20,
  listStyle: 'disc',
  display: 'grid',
  gap: 6,
  color: 'var(--fx-text-body)',
  fontSize: 'var(--fx-body-size)',
  lineHeight: 1.6,
};

const grid = (min: number): React.CSSProperties => ({
  display: 'grid',
  gridTemplateColumns: `repeat(auto-fit, minmax(${min}px, 1fr))`,
  gap: 16,
});

const cell: React.CSSProperties = {
  padding: 'var(--fx-space-s) var(--fx-space-m)',
  // Never split words; a narrow screen scrolls the table instead.
  wordBreak: 'normal',
  overflowWrap: 'normal',
  borderBottom: '1px solid var(--fx-border)',
  textAlign: 'left',
  verticalAlign: 'top',
  fontSize: 'var(--fx-body-sm-size)',
  color: 'var(--fx-text-body)',
};

/** Four-column tables: scroll sideways on phones rather than squeeze. */
const wideTable: React.CSSProperties = {
  width: '100%',
  minWidth: 560,
  borderCollapse: 'collapse',
};

const headCell: React.CSSProperties = {
  ...cell,
  color: 'var(--fx-text-bright)',
  fontWeight: 600,
  whiteSpace: 'nowrap',
};

/**
 * One page section, revealed on scroll on its own. Each section gets its own
 * FxReveal because the reveal waits until 12% of the element is on screen:
 * one wrapper around the whole (very tall, on phones) page would never reach
 * that, and the content would stay invisible.
 */
function Section({
  id,
  title,
  intro,
  children,
}: {
  id: string;
  title: string;
  intro?: string;
  children: React.ReactNode;
}) {
  return (
    <FxReveal>
      <section
        aria-labelledby={id}
        style={{ display: 'flex', flexDirection: 'column', gap: 20 }}
      >
        <h2 id={id} style={h2}>
          {title}
        </h2>
        {intro && <p style={body}>{intro}</p>}
        {children}
      </section>
    </FxReveal>
  );
}

/** A wide table that scrolls sideways on phones, and can be reached by keyboard. */
function ScrollTable({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div
      role='region'
      aria-label={label}
      tabIndex={0}
      style={{ overflowX: 'auto' }}
    >
      {children}
    </div>
  );
}

const Divider = () => (
  <hr
    style={{
      border: 'none',
      height: '1px',
      backgroundColor: 'var(--fx-border)',
      margin: 0,
    }}
  />
);

/**
 * Everything on the IT Support page below the plan table (Slice 1): how a plan
 * starts, what's covered, add-ons, rates and prepaid hours, support hours and
 * response times, commitment terms, account ownership, and what isn't offered.
 */
export function ItSupportDetails() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 48 }}>
      <Section
        id='it-how-it-starts'
        title='How It Starts'
        intro='Every plan begins by getting to know your setup.'
      >
        <div style={grid(260)}>
          {IT_START_OPTIONS.map((option) => (
            <FxCard
              key={option.id}
              variant='raised'
              style={{ padding: '22px 24px', display: 'grid', gap: 8 }}
            >
              <div
                style={{
                  fontSize: 12,
                  fontWeight: 600,
                  letterSpacing: '.12em',
                  textTransform: 'uppercase',
                  color: 'var(--fx-teal)',
                }}
              >
                {option.badge}
              </div>
              <h3 style={h3}>{option.name}</h3>
              <p style={price}>{option.price}</p>
              <p style={muted}>{option.description}</p>
            </FxCard>
          ))}
        </div>
      </Section>

      <Divider />

      <Section id='it-what-plans-cover' title='What Your Plan Covers'>
        <div style={grid(280)}>
          {IT_SUPPORT_DEFINITIONS.map((definition) => (
            <FxCard
              key={definition.title}
              variant='standard'
              style={{ padding: '22px 24px', display: 'grid', gap: 12 }}
            >
              <h3 style={h3}>{definition.title}</h3>
              <p style={muted}>{definition.lede}</p>
              <ul style={list}>
                {definition.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </FxCard>
          ))}
        </div>
        <p style={muted}>{IT_FAIR_USE_NOTE}</p>
        <FxCallout tone='gold' title={IT_OWNERSHIP_PROMISE.title}>
          {IT_OWNERSHIP_PROMISE.body}
        </FxCallout>
      </Section>

      <Divider />

      <Section
        id='it-azure'
        title='Azure Management'
        intro='An add-on to any plan, for businesses running websites, apps, or systems on Azure.'
      >
        <OfferingTierCards offering={AZURE_MANAGEMENT} />
        {AZURE_MANAGEMENT.notes?.map((note) => (
          <p key={note} style={muted}>
            {note}
          </p>
        ))}
      </Section>

      <Divider />

      <Section id='it-add-ons' title='Plan Add-ons'>
        <ul style={{ ...list, paddingLeft: 0, listStyle: 'none', gap: 12 }}>
          {IT_PLAN_ADD_ONS.map((item) => (
            <li key={item.id}>
              <FxCard
                variant='inset'
                style={{
                  padding: '16px 20px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  gap: 16,
                  flexWrap: 'wrap',
                }}
              >
                <div style={{ display: 'grid', gap: 4 }}>
                  <h3 style={h3}>{item.name}</h3>
                  {item.note && <p style={muted}>{item.note}</p>}
                </div>
                <p style={price}>{item.price}</p>
              </FxCard>
            </li>
          ))}
        </ul>
      </Section>

      <Divider />

      <Section
        id='it-rates'
        title='Hourly Rates & Prepaid Hours'
        intro='Prefer to pay as you go? Buy a block of hours instead of a plan, or add hours to a plan when you need them.'
      >
        <ScrollTable label='Hourly rates'>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <caption style={{ ...muted, textAlign: 'left', marginBottom: 8 }}>
              Hourly rates
            </caption>
            <tbody>
              {IT_RATES.map((r) => (
                <tr key={r.id}>
                  <th scope='row' style={{ ...cell, fontWeight: 600 }}>
                    {r.name}
                    {r.note && (
                      <span
                        style={{ ...muted, display: 'block', fontWeight: 400 }}
                      >
                        {r.note}
                      </span>
                    )}
                  </th>
                  <td style={{ ...cell, ...price, textAlign: 'right' }}>
                    {r.price}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollTable>

        <h3 style={h3}>Prepaid blocks</h3>
        <ul style={{ ...grid(160), listStyle: 'none', margin: 0, padding: 0 }}>
          {IT_BLOCKS.map((block) => (
            <li key={block.id}>
              <FxCard
                variant='standard'
                style={{ padding: '18px 20px', textAlign: 'center' }}
              >
                <p style={{ ...h3, marginBottom: 4 }}>{block.name}</p>
                <p style={price}>{block.price}</p>
              </FxCard>
            </li>
          ))}
        </ul>
        <ul style={{ ...list, fontSize: 'var(--fx-body-sm-size)' }}>
          {IT_BLOCK_NOTES.map((note) => (
            <li key={note}>{note}</li>
          ))}
        </ul>
      </Section>

      <Divider />

      <Section id='it-response' title='Support Hours & Response Times'>
        <p style={body}>
          <strong>Support hours:</strong> {IT_SUPPORT_HOURS}
        </p>
        <p style={muted}>{IT_AFTER_HOURS_NOTE}</p>
        <p style={muted}>{IT_REMOTE_NOTE}</p>

        {/* Captions sit outside the scroll area so they're never cut off on
            phones; they still name their tables (aria-labelledby). */}
        <p id='it-response-targets' style={muted}>
          {IT_RESPONSE_TARGETS.caption}
        </p>
        <ScrollTable label='Response-time targets by plan'>
          <table style={wideTable} aria-labelledby='it-response-targets'>
            <thead>
              <tr>
                <th scope='col' style={headCell}>
                  Priority
                </th>
                {IT_RESPONSE_TARGETS.tiers.map((tier) => (
                  <th key={tier} scope='col' style={headCell}>
                    {tier}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {IT_RESPONSE_TARGETS.rows.map((row) => (
                <tr key={row.priority}>
                  <th scope='row' style={{ ...cell, fontWeight: 600 }}>
                    {row.priority}
                    <span
                      style={{ ...muted, display: 'block', fontWeight: 400 }}
                    >
                      {row.example}
                    </span>
                  </th>
                  {row.targets.map((target, i) => (
                    <td key={IT_RESPONSE_TARGETS.tiers[i]} style={cell}>
                      {target}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollTable>

        <p id='it-channels' style={muted}>
          How to reach support
        </p>
        <ScrollTable label='How to reach support, by plan'>
          <table style={wideTable} aria-labelledby='it-channels'>
            <thead>
              <tr>
                <th scope='col' style={headCell}>
                  Channel
                </th>
                {IT_RESPONSE_TARGETS.tiers.map((tier) => (
                  <th key={tier} scope='col' style={headCell}>
                    {tier}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {IT_CHANNELS.map((row) => (
                <tr key={row.channel}>
                  <th scope='row' style={{ ...cell, fontWeight: 600 }}>
                    {row.channel}
                  </th>
                  {row.plans.map((included, i) => (
                    <td key={IT_RESPONSE_TARGETS.tiers[i]} style={cell}>
                      <span
                        aria-hidden='true'
                        style={{
                          color: included
                            ? 'var(--fx-success)'
                            : 'var(--fx-text-faint)',
                        }}
                      >
                        {included ? '✓' : '—'}
                      </span>
                      <span
                        style={{
                          position: 'absolute',
                          width: 1,
                          height: 1,
                          overflow: 'hidden',
                          clip: 'rect(0, 0, 0, 0)',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {included ? 'Included' : 'Not included'}
                      </span>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </ScrollTable>
      </Section>

      <Divider />

      <Section id='it-commitment' title='Commitment & Cancellation'>
        <ul style={list}>
          {IT_COMMITMENT.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p style={muted}>{IT_LICENSES_NOTE}</p>
      </Section>

      <Divider />

      <Section
        id='it-not-offered'
        title='What We Don’t Do'
        intro='So you know up front whether we’re the right fit.'
      >
        <ul style={list}>
          {IT_NOT_OFFERED.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>
    </div>
  );
}
