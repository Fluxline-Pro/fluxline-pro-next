'use strict';

/**
 * Fluxline AI gateway: the one path from a Function to a language model.
 *
 *   const { complete } = require('../lib/ai-gateway');
 *   const { text, usage, finishReason } = await complete({
 *     flow: 'fluxline-search-summary', system, messages, maxTokens, timeoutMs,
 *   }, { logger: context.log });
 *
 * Failures are AiGatewayError with a `code`: timeout | quota | refused |
 * upstream | disabled. Map the code to an HTTP status; never forward the
 * message to a browser.
 *
 * Upstream (AI_UPSTREAM): `mock` (default, no network) | `azure` (direct
 * Phi-4, refused in PROD) | `wynet` (governance layer; required for PROD).
 * Any other value, including `off`, is `disabled`; it never falls back.
 *
 * Guarantees:
 * - At most OVERALL_DEADLINE_MS (30 s) per call, including the quota check and
 *   any token fetch; `timeoutMs` can only shorten it.
 * - Every call is charged to the global daily budget (ai-quota) first.
 * - Only `system` and `messages[].role/content` go upstream: no user ids, IPs
 *   or session ids, whatever the caller passes.
 * - Logs carry metadata only (flow, upstream, outcome, latency, tokens),
 *   never prompt or reply text.
 */

const {
  AI_ERROR_CODES,
  AiGatewayError,
  isAiGatewayError,
} = require('./errors');
const { raceAbort } = require('./http');
const mock = require('./adapters/mock');
const azure = require('./adapters/azure');
const wynet = require('./adapters/wynet');
const { consumeGlobal } = require('../ai-quota');

const OVERALL_DEADLINE_MS = 30_000;
const DEFAULT_MAX_TOKENS = 512;
const MAX_TOKENS_CAP = 4096;
const FLOW_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ROLES = new Set(['user', 'assistant']);

const ADAPTERS = { mock, azure, wynet };

function selectAdapter() {
  const name = String(process.env.AI_UPSTREAM || 'mock')
    .trim()
    .toLowerCase();
  return Object.hasOwn(ADAPTERS, name) ? ADAPTERS[name] : null;
}

/** Copies only the fields that may go upstream; throws `disabled` on a malformed request. */
function sanitizeRequest({
  flow,
  system,
  messages,
  maxTokens,
  timeoutMs,
} = {}) {
  const invalid = (what) =>
    new AiGatewayError(
      AI_ERROR_CODES.DISABLED,
      `invalid gateway request: ${what}`
    );
  if (
    typeof flow !== 'string' ||
    flow.length > 64 ||
    !FLOW_PATTERN.test(flow)
  ) {
    throw invalid('flow');
  }
  if (typeof system !== 'string') throw invalid('system');
  if (!Array.isArray(messages) || !messages.length) throw invalid('messages');
  const cleanMessages = messages.map((message) => {
    if (!ROLES.has(message?.role) || typeof message.content !== 'string') {
      throw invalid('message');
    }
    return { role: message.role, content: message.content };
  });
  const tokens =
    Number.isInteger(maxTokens) && maxTokens > 0
      ? maxTokens
      : DEFAULT_MAX_TOKENS;
  const timeout =
    Number.isFinite(timeoutMs) && timeoutMs > 0
      ? Math.min(timeoutMs, OVERALL_DEADLINE_MS)
      : OVERALL_DEADLINE_MS;
  return {
    flow,
    system,
    messages: cleanMessages,
    maxTokens: Math.min(tokens, MAX_TOKENS_CAP),
    timeoutMs: timeout,
  };
}

function writeLog(logger, entry) {
  if (!logger) return;
  const line = JSON.stringify({ fn: 'ai-gateway', ...entry });
  if (entry.outcome !== 'ok' && typeof logger.warn === 'function')
    logger.warn(line);
  else logger(line);
}

/**
 * @param {{ flow: string, system: string,
 *           messages: { role: 'user'|'assistant', content: string }[],
 *           maxTokens?: number, timeoutMs?: number }} request
 * @param {{ logger?: Function, fetchImpl?: typeof fetch, now?: () => number,
 *           quotaStore?: object }} [deps]
 * @returns {Promise<{ text: string, finishReason: string, upstream: string,
 *           usage: { promptTokens: number, completionTokens: number, totalTokens: number } }>}
 */
async function complete(request, deps = {}) {
  const { logger, fetchImpl = fetch, now = Date.now, quotaStore } = deps;
  const startedAt = now();
  const adapter = selectAdapter();
  const meta = {
    flow: String(request?.flow || ''),
    upstream: adapter?.name || 'none',
  };

  const controller = new AbortController();
  let timer = null;
  try {
    if (!adapter) {
      throw new AiGatewayError(
        AI_ERROR_CODES.DISABLED,
        'AI_UPSTREAM is not a known upstream'
      );
    }
    const clean = sanitizeRequest(request);
    timer = setTimeout(() => controller.abort(), clean.timeoutMs);

    const run = (async () => {
      await consumeGlobal({
        ...(quotaStore ? { store: quotaStore } : {}),
        now: now(),
      });
      if (controller.signal.aborted) {
        throw new AiGatewayError(
          AI_ERROR_CODES.TIMEOUT,
          'deadline before upstream call'
        );
      }
      return adapter.complete(clean, {
        signal: controller.signal,
        fetchImpl,
        now,
      });
    })();
    const result = await raceAbort(run, controller.signal, adapter.name);

    writeLog(logger, {
      ...meta,
      outcome: 'ok',
      finishReason: result.finishReason,
      latencyMs: now() - startedAt,
      promptTokens: result.usage.promptTokens,
      completionTokens: result.usage.completionTokens,
    });
    return { ...result, upstream: adapter.name };
  } catch (caught) {
    // Anything untyped (a bug, a storage SDK error) fails closed as `upstream`.
    const error = isAiGatewayError(caught)
      ? caught
      : new AiGatewayError(
          AI_ERROR_CODES.UPSTREAM,
          'unexpected gateway failure'
        );
    writeLog(logger, {
      ...meta,
      outcome: error.code,
      latencyMs: now() - startedAt,
    });
    throw error;
  } finally {
    clearTimeout(timer);
    controller.abort(); // stop any work still running after a deadline
  }
}

module.exports = {
  complete,
  registerMockResponder: mock.registerMockResponder,
  AI_ERROR_CODES,
  AiGatewayError,
  isAiGatewayError,
  OVERALL_DEADLINE_MS,
};
