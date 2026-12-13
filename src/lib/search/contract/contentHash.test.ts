import { computeContentHash } from './contentHash';

describe('computeContentHash', () => {
  it('returns the sha256 hex digest of the text', () => {
    expect(computeContentHash('abc')).toBe(
      'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'
    );
  });

  it('gives CRLF, CR and LF line endings the same hash', () => {
    const lf = computeContentHash('line one\nline two\n');
    expect(computeContentHash('line one\r\nline two\r\n')).toBe(lf);
    expect(computeContentHash('line one\rline two\r')).toBe(lf);
  });

  it('changes when the text changes', () => {
    expect(computeContentHash('a')).not.toBe(computeContentHash('b'));
  });
});
