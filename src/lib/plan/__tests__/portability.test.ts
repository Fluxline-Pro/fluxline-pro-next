/**
 * The plan engine and the offerings catalog are pure TypeScript so the API
 * can compile them to CommonJS: no path aliases, React, browser APIs, or
 * environment reads.
 */
import { readdirSync, readFileSync, statSync } from 'fs';
import { join } from 'path';

const ROOTS = [join(__dirname, '..'), join(__dirname, '..', '..', 'offerings')];
const FORBIDDEN: [string, RegExp][] = [
  ['path alias', /from\s+['"]@\//],
  ['React', /from\s+['"]react['"]|from\s+['"]react\//],
  [
    'window',
    /\bwindow\.(location|navigator|history|matchMedia|addEventListener|open)\b/,
  ],
  [
    'document',
    /\bdocument\.(cookie|body|querySelector|getElement|createElement|addEventListener)/,
  ],
  ['navigator', /\bnavigator\./],
  ['localStorage', /\blocalStorage\b/],
  ['sessionStorage', /\bsessionStorage\b/],
  ['process.env', /\bprocess\.env\b/],
  ["'use client'", /['"]use client['"]/],
];

function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory())
      return name === '__tests__' || name === '__fixtures__'
        ? []
        : sources(path);
    return /\.ts$/.test(name) && !/\.test\.ts$/.test(name) ? [path] : [];
  });
}

const files = ROOTS.flatMap(sources);

it('finds the engine and catalog sources', () => {
  expect(files.length).toBeGreaterThan(15);
});

it.each(FORBIDDEN)('uses no %s', (_name, pattern) => {
  const offenders = files.filter((f) => pattern.test(readFileSync(f, 'utf8')));
  expect(offenders).toEqual([]);
});
