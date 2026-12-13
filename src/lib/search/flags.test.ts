import { isSearchEnabled } from './flags';

describe('isSearchEnabled', () => {
  it('is on in dev and test builds and off in PROD', () => {
    expect(isSearchEnabled('dev')).toBe(true);
    expect(isSearchEnabled('test')).toBe(true);
    expect(isSearchEnabled('prod')).toBe(false);
  });
});
