import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { SERVICE_CATEGORIES } from './constants';
import { IT_SUPPORT_DEFINITIONS } from './it-support-content';
import { SERVICE_SCROLL_MAPPING } from './scroll-mapping';
import { getScrollById } from './scrolls/scrollsData';

describe('service catalog', () => {
  const visibleServices = SERVICE_CATEGORIES;

  it('contains the six service offerings, with IT Support added last (Slice 1)', () => {
    expect(visibleServices.map((service) => service.title)).toEqual([
      'Brand & Experience Design',
      'Web Development & Digital Architecture',
      'Personal Training & Wellness',
      'Resonance Core Framework™',
      'Business Strategy & Systems Alignment',
      'IT Support: Microsoft 365 & Azure',
    ]);
  });

  it('puts IT Support alone in Technology & Operations, served in the United States (D-017, D-010)', () => {
    const technology = visibleServices.filter(
      (service) => service.category === 'technology'
    );
    expect(technology.map((service) => service.path)).toEqual([
      '/services/it-support',
    ]);
    expect(technology[0].areaServed).toBe('United States');
  });

  it('quotes IT prices that match the offerings catalog', () => {
    const it = visibleServices.find((service) => service.id === 'it-support')!;
    const pricing = it.faqs!.find((faq) => faq.question.includes('cost'))!;
    expect(pricing.answer).toContain('$149, $249, or $399 a month');
    expect(pricing.answer).toContain('up to 5 users, plus $25 a month');
    expect(pricing.answer).toContain('$299 IT Assessment');
    const azure = it.faqs!.find((faq) => faq.question.includes('Azure'))!;
    expect(azure.answer).toContain(
      'Azure Essentials ($99/month) or Azure Standard ($199/month)'
    );
  });

  it('quotes the support hours each IT plan includes, from the catalog', () => {
    const it = visibleServices.find((service) => service.id === 'it-support')!;
    const includes = it.faqs!.find((faq) => faq.question.includes('include'))!;
    expect(includes.answer).toContain(
      '1 hour on Starter, 2 on Signature, and 4 on Premium'
    );
    expect(IT_SUPPORT_DEFINITIONS[1].lede).toContain('1, 2, or 4 hours a month');
  });

  it('writes IT Support copy without acronyms (D-012)', () => {
    const it = visibleServices.find((service) => service.id === 'it-support')!;
    const text = [
      it.title,
      it.description,
      it.summary,
      it.seoTitle,
      it.seoDescription,
      ...it.faqs!.flatMap((faq) => [faq.question, faq.answer]),
    ].join(' ');
    expect(text).not.toMatch(/\b(M365|O365|MSP|SLA|SMB|vCIO|MFA|US)\b/);
  });

  it('groups only Business Strategy & Systems Alignment under Strategy & Leadership', () => {
    expect(
      visibleServices
        .filter((service) => service.category === 'depth-strategy')
        .map((service) => service.title)
    ).toEqual(['Business Strategy & Systems Alignment']);
  });

  it('puts only the Resonance Core Framework in the Foundation group', () => {
    expect(
      visibleServices
        .filter((service) => service.category === 'foundation')
        .map((service) => service.title)
    ).toEqual(['Resonance Core Framework™']);
  });

  it('features the Identity in Motion white paper on the Resonance Core service', () => {
    const resonanceCore = SERVICE_CATEGORIES.find(
      (service) => service.id === 'resonance-core'
    );
    const programScroll = getScrollById(
      SERVICE_SCROLL_MAPPING['resonance-core']
    );

    expect(resonanceCore?.summary).toContain('Identity in Motion');
    expect(resonanceCore?.summary).toContain('$99, four-week guided program');
    expect(resonanceCore?.summary).toContain(
      'href="/scrolls/pdfs/Fluxline_RCF_4Week_Unblocking_Program_v4.pdf"'
    );
    expect(programScroll?.title).toBe(
      'Identity in Motion: A 4-Week Unblocking Program'
    );
    expect(
      existsSync(
        join(process.cwd(), 'public', programScroll?.pdfUrl.slice(1) ?? '')
      )
    ).toBe(true);
  });
});
