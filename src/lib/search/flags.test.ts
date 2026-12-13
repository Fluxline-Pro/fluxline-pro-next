import { isSearchEnabled } from './flags';

describe('isSearchEnabled', () => {
  it('is on in dev, test and PROD builds', () => {
    expect(isSearchEnabled('dev')).toBe(true);
    expect(isSearchEnabled('test')).toBe(true);
    expect(isSearchEnabled('prod')).toBe(true);
  });
});
