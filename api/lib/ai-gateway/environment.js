'use strict';

/**
 * Server-side environment checks for AI features.
 *
 * Functions mark their environment with `ENVIRONMENT` (see
 * ENVIRONMENT_VARIABLES.md); some older Functions read
 * `NEXT_PUBLIC_ENVIRONMENT`. Both are read here, per call (app settings can
 * arrive after module load, and tests stub them).
 *
 * FAIL CLOSED: an environment counts as non-production only when at least one
 * of the two is set AND every one that is set names dev or test. Unset,
 * misspelt or conflicting values count as PROD.
 */

const NON_PROD = new Set(['dev', 'development', 'local', 'test']);

function readValues() {
  return ['ENVIRONMENT', 'NEXT_PUBLIC_ENVIRONMENT']
    .map((key) =>
      String(process.env[key] || '')
        .trim()
        .toLowerCase()
    )
    .filter(Boolean);
}

/** True only when the environment is positively known to be dev or test. */
function isKnownNonProduction() {
  const values = readValues();
  return values.length > 0 && values.every((value) => NON_PROD.has(value));
}

/**
 * True only when the Functions host itself says ENVIRONMENT=dev (or
 * development). Used to allow in-memory quota counters, so it ignores the
 * frontend's NEXT_PUBLIC_ENVIRONMENT. A deployed dev site must still set
 * AI_QUOTA_STORAGE to get shared counters.
 */
function isKnownDev() {
  const value = String(process.env.ENVIRONMENT || '')
    .trim()
    .toLowerCase();
  const other = String(process.env.NEXT_PUBLIC_ENVIRONMENT || '')
    .trim()
    .toLowerCase();
  const isDev = (v) => v === 'dev' || v === 'development';
  return isDev(value) && (!other || isDev(other));
}

module.exports = { isKnownNonProduction, isKnownDev };
