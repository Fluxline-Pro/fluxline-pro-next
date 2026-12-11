'use strict';

/**
 * OAuth 2.0 client-credentials token for WYNet, cached until shortly before it
 * expires and shared by concurrent callers.
 *
 * The shared fetch has its OWN timeout and is never tied to one caller's
 * deadline: if it were, one caller's abort would fail every caller waiting on
 * the same promise. Each caller races its own deadline against it instead.
 *
 * Settings: AI_WYNET_TOKEN_URL, AI_WYNET_CLIENT_ID, AI_WYNET_CLIENT_SECRET,
 * AI_WYNET_SCOPE.
 */

const { AI_ERROR_CODES, AiGatewayError } = require('../errors');
const { fetchJson, raceAbort } = require('../http');

const TOKEN_TIMEOUT_MS = 10_000;
/** Refresh this long before the token's stated expiry. */
const EXPIRY_MARGIN_MS = 60_000;

let cached = null; // { token, expiresAt }
let pending = null; // Promise<{ token, expiresAt }>

function readConfig() {
  const config = {
    tokenUrl: String(process.env.AI_WYNET_TOKEN_URL || '').trim(),
    clientId: String(process.env.AI_WYNET_CLIENT_ID || '').trim(),
    clientSecret: String(process.env.AI_WYNET_CLIENT_SECRET || '').trim(),
    scope: String(process.env.AI_WYNET_SCOPE || '').trim(),
  };
  return Object.values(config).every(Boolean) &&
    config.tokenUrl.startsWith('https://')
    ? config
    : null;
}

async function requestToken(config, fetchImpl, now) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), TOKEN_TIMEOUT_MS);
  try {
    const { status, json } = await fetchJson(
      fetchImpl,
      config.tokenUrl,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: config.clientId,
          client_secret: config.clientSecret,
          scope: config.scope,
        }).toString(),
        signal: controller.signal,
      },
      'wynet token'
    );
    const token = json?.access_token;
    const expiresIn = Number(json?.expires_in);
    if (status !== 200 || typeof token !== 'string' || !token) {
      throw new AiGatewayError(
        AI_ERROR_CODES.UPSTREAM,
        `wynet token: HTTP ${status}`
      );
    }
    const lifetimeMs =
      Number.isFinite(expiresIn) && expiresIn > 0 ? expiresIn * 1000 : 0;
    return { token, expiresAt: now() + lifetimeMs };
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Returns a bearer token, from cache when it has more than EXPIRY_MARGIN_MS
 * left. `signal` bounds only this caller's wait.
 */
async function getWynetToken({ fetchImpl, signal, now = Date.now } = {}) {
  const config = readConfig();
  if (!config) {
    throw new AiGatewayError(
      AI_ERROR_CODES.DISABLED,
      'wynet token not configured'
    );
  }
  if (cached && cached.expiresAt - EXPIRY_MARGIN_MS > now())
    return cached.token;

  if (signal?.aborted) {
    throw new AiGatewayError(AI_ERROR_CODES.TIMEOUT, 'wynet token: deadline');
  }

  if (!pending) {
    const request = requestToken(config, fetchImpl, now)
      .then((result) => {
        if (pending === request) cached = result; // a stale request never overwrites
        return result;
      })
      .finally(() => {
        if (pending === request) pending = null;
      });
    pending = request;
  }
  const result = await raceAbort(pending, signal, 'wynet token');
  return result.token;
}

/**
 * Drops the cached token after the upstream rejected it (401), but only if it
 * is still the one cached: concurrent 401s then share ONE refresh.
 */
function invalidateWynetToken(token) {
  if (cached && cached.token === token) cached = null;
}

/** Test hook: forget the cached token and any request in flight. */
function clearWynetToken() {
  cached = null;
  pending = null;
}

module.exports = {
  getWynetToken,
  invalidateWynetToken,
  clearWynetToken,
  EXPIRY_MARGIN_MS,
  TOKEN_TIMEOUT_MS,
};
