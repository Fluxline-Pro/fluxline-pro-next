import { getQuestionSet, SERVICE_OPTIONS } from './constants';

describe('Book a Conversation: IT Support (Slice 1)', () => {
  it('offers IT Support right after web development', () => {
    const keys = SERVICE_OPTIONS.map((o) => o.key);
    expect(keys.indexOf('it_support')).toBe(
      keys.indexOf('web_development') + 1
    );
    expect(SERVICE_OPTIONS.find((o) => o.key === 'it_support')?.label).toBe(
      'IT Support: Microsoft 365 & Azure'
    );
  });

  it('asks IT questions, including whether the business is in the United States (D-010)', () => {
    const set = getQuestionSet(['it_support']);
    expect(set.serviceKey).toBe('it_support');
    expect(set.questions.map((q) => q.id)).toEqual([
      'it_need',
      'it_platform',
      'it_people',
      'it_azure',
      'it_us_based',
      'it_notes',
    ]);
    expect(
      set.questions.filter((q) => q.required).map((q) => q.id)
    ).not.toContain('it_notes');
  });

  it('describes consulting as strategy, not technology (CON-03)', () => {
    expect(
      SERVICE_OPTIONS.find((o) => o.key === 'it_consulting')?.description
    ).toBe('Strategy, operations, and systems design for your business.');
  });

  it('writes every option and IT question without acronyms (D-012)', () => {
    const text = [
      ...SERVICE_OPTIONS.flatMap((o) => [o.label, o.description]),
      ...getQuestionSet(['it_support']).questions.flatMap((q) => [
        q.label,
        q.placeholder ?? '',
        ...(q.options ?? []).map((o) => o.text),
      ]),
    ].join(' ');
    expect(text).not.toMatch(/\b(M365|O365|US|MSP)\b/);
  });
});
