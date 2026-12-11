'use strict';

/**
 * Search Summary: Azure Function (FR-16 to FR-18), on the shared AI gateway.
 *
 * POST /api/search-summary   { "query": "…", "ids": ["fluxline:blog-post:…"], "sessionId"?: uuid }
 *   200 { summary, citations: [ids], mode: "mock" | "upstream" }
 *   204 summary turned off, or none of the ids are in the index
 *   400 invalid body · 403 origin missing or not allowed · 405 method
 *   429 quota (Retry-After set) · 503 unavailable (index, gateway, unusable reply)
 *
 * The browser sends only the query and result ids; the text always comes from
 * the deployed search index (FR-17). The model call goes through the AI
 * gateway (flow `fluxline-search-summary`), which owns upstream selection,
 * the 30 s deadline and the global daily budget; this Function charges the
 * per-IP and per-session budgets (lib/ai-quota).
 *
 * Privacy (NFR-7): detectable PII is stripped from the query before it goes
 * upstream, and logs carry only a request id, status, outcome, latency and
 * mode: never the query, ids, session, IP or summary.
 *
 * Environment:
 *   SEARCH_SUMMARY_ENABLED   'true' turns the summary on (default off everywhere)
 *   SEARCH_INDEX_URL         deployed merged index /search/ecosystem-index.json (falls back to SITE_URL)
 *   plus the AI_* gateway and quota settings (api/README.md)
 */

const crypto = require('crypto');
const { getCorsHeaders, handleCors } = require('../lib/corsHeaders');
const {
  complete,
  registerMockResponder,
  AI_ERROR_CODES,
  isAiGatewayError,
} = require('../lib/ai-gateway');
const { raceAbort } = require('../lib/ai-gateway/http');
const { admitTurn } = require('../lib/ai-quota');
const {
  FLOW,
  RequestSchema,
  buildPrompt,
  buildSources,
  finalizeSummary,
  loadIndex,
  mockResponder,
  scrubPii,
} = require('./summary');

registerMockResponder(FLOW, mockResponder);

/** Stay well inside Static Web Apps' 45 s request limit. */
const FUNCTION_BUDGET_MS = 40_000;
const GATEWAY_TIMEOUT_MS = 25_000;
/** Bounds on the quota store, whose SDK retries could otherwise outlast the request. */
const QUOTA_TIMEOUT_MS = 6_000;
const RELEASE_TIMEOUT_MS = 3_000;
/** Below this much budget, answer 503 instead of starting a model call. */
const MIN_GATEWAY_MS = 3_000;

/** An AbortSignal that fires after `ms` (setTimeout-based, unref'd). */
function timeoutSignal(ms) {
  const controller = new AbortController();
  setTimeout(() => controller.abort(), ms).unref?.();
  return controller.signal;
}
const MAX_TOKENS = 300;

function isEnabled() {
  return (
    String(process.env.SEARCH_SUMMARY_ENABLED || '')
      .trim()
      .toLowerCase() === 'true'
  );
}

function getIndexUrl() {
  const configured = String(process.env.SEARCH_INDEX_URL || '').trim();
  if (configured) return configured;
  const siteUrl = String(process.env.SITE_URL || '')
    .trim()
    .replace(/\/+$/, '');
  return siteUrl ? `${siteUrl}/search/ecosystem-index.json` : null;
}

/** Parses the body whether the host delivered it as an object or a string. */
function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string' && req.body.trim()) {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return null;
}

module.exports = async function (context, req) {
  const startedAt = Date.now();
  const requestId = crypto.randomBytes(8).toString('hex');
  let mode = 'none';
  let outcome = 'ok';
  let sourceCount = 0;

  const headers = {
    ...getCorsHeaders(req),
    'Content-Type': 'application/json',
    'Cache-Control': 'no-store',
  };

  /** Sets the response and writes the one log line (metadata only). */
  const respond = (status, body, extraHeaders = {}) => {
    context.res = {
      status,
      headers: { ...headers, ...extraHeaders },
      body: body === undefined ? '' : JSON.stringify(body),
    };
    context.log(
      JSON.stringify({
        fn: 'search-summary',
        requestId,
        status,
        outcome,
        mode,
        sources: sourceCount,
        latencyMs: Date.now() - startedAt,
      })
    );
  };
  const fail = (status, error, code, extraHeaders) =>
    respond(
      status,
      { error, ...(code ? { code } : {}), requestId },
      extraHeaders
    );
  const unavailable = (code) => {
    outcome = code;
    return fail(503, 'Summary unavailable.', code);
  };

  const preflight = handleCors(req);
  if (preflight) {
    context.res = preflight;
    return;
  }
  if (req.method !== 'POST') return fail(405, 'Method Not Allowed');

  // Browser-only endpoint: an allow-listed Origin is required (R-02). It is
  // not a security boundary on its own; the quotas are.
  const origin = req.headers?.origin;
  if (!origin || headers['Access-Control-Allow-Origin'] !== origin) {
    return fail(403, 'Origin not allowed.');
  }

  if (!isEnabled()) {
    mode = 'off';
    return respond(204);
  }

  const parsed = RequestSchema.safeParse(readBody(req));
  if (!parsed.success) return fail(400, 'Invalid request.');
  const query = scrubPii(parsed.data.query);

  const indexUrl = getIndexUrl();
  if (!indexUrl) return unavailable('index');

  let sources;
  try {
    sources = buildSources(parsed.data.ids, await loadIndex(indexUrl), query);
    if (!sources.length) {
      // Ids from a newer deploy than the cached index: refetch once (rate-limited).
      sources = buildSources(
        parsed.data.ids,
        await loadIndex(indexUrl, { force: true }),
        query
      );
    }
  } catch {
    return unavailable('index');
  }
  sourceCount = sources.length;
  if (!sources.length) return respond(204);

  let release;
  const admission = admitTurn({ req, sessionId: parsed.data.sessionId });
  try {
    release = await raceAbort(
      admission,
      timeoutSignal(QUOTA_TIMEOUT_MS),
      'quota'
    );
  } catch (error) {
    // If admission succeeds after we gave up, release its lock at once.
    admission.then((late) => late()).catch(() => {});
    if (isAiGatewayError(error) && error.code === AI_ERROR_CODES.QUOTA) {
      outcome = error.code;
      return fail(
        429,
        'Too many requests. Please try again later.',
        error.code,
        {
          'Retry-After': String(error.retryAfterSeconds || 60),
        }
      );
    }
    // No quota store, no salt, a slow store or a storage failure: fail closed.
    return unavailable(
      isAiGatewayError(error) ? error.code : AI_ERROR_CODES.DISABLED
    );
  }

  let reply;
  try {
    const remaining = FUNCTION_BUDGET_MS - (Date.now() - startedAt);
    if (remaining < MIN_GATEWAY_MS) return unavailable(AI_ERROR_CODES.TIMEOUT);
    reply = await complete(
      {
        ...buildPrompt(query, sources),
        maxTokens: MAX_TOKENS,
        timeoutMs: Math.min(GATEWAY_TIMEOUT_MS, remaining),
      },
      { logger: context.log }
    );
  } catch (error) {
    const code = isAiGatewayError(error) ? error.code : AI_ERROR_CODES.UPSTREAM;
    if (code === AI_ERROR_CODES.QUOTA) {
      outcome = code;
      return fail(429, 'Too many requests. Please try again later.', code, {
        'Retry-After': String(error.retryAfterSeconds || 60),
      });
    }
    return unavailable(code);
  } finally {
    await raceAbort(
      release(),
      timeoutSignal(RELEASE_TIMEOUT_MS),
      'release'
    ).catch(() => {});
  }

  mode = reply.upstream === 'mock' ? 'mock' : 'upstream';
  let result = null;
  try {
    result = finalizeSummary(reply.text, sources);
  } catch {
    result = null; // model text must never become an untyped 500
  }
  if (!result) return unavailable('unusable');

  return respond(200, {
    summary: result.summary,
    citations: result.citations,
    mode,
  });
};
