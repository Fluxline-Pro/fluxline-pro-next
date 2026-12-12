'use strict';

/**
 * `wynet` adapter: the governance layer every PROD model call goes through.
 *
 *   POST {AI_WYNET_BASE}/v1/flows/{flow}/execute
 *   Authorization: Bearer <client-credentials token>   (wynetToken.js)
 *
 * PROVISIONAL: WYNet has not published its request or response shape yet.
 * Both are isolated below (`buildWynetRequest`, `mapWynetResponse`) and tested
 * against a fixture, so adopting the real contract touches only those two
 * functions and the fixture.
 *
 * Settings: AI_WYNET_BASE plus the token settings in wynetToken.js.
 */

const { AI_ERROR_CODES, AiGatewayError } = require('../errors');
const { fetchJson, retryAfterSeconds } = require('../http');
const { getWynetToken, invalidateWynetToken } = require('./wynetToken');

function readBase() {
  const base = String(process.env.AI_WYNET_BASE || '')
    .trim()
    .replace(/\/+$/, '');
  return base.startsWith('https://') ? base : null;
}

/** PROVISIONAL request body. Text only; carries no user identifiers. */
function buildWynetRequest({ system, messages, maxTokens }) {
  return {
    input: { system, messages },
    parameters: { maxTokens },
  };
}

/**
 * PROVISIONAL response mapping. Expected (until WYNet publishes its contract):
 *   { outcome: 'completed' | 'blocked', output: { text },
 *     finishReason, usage: { inputTokens, outputTokens } }
 * Anything else is an upstream error. Returns the gateway's result shape.
 */
function mapWynetResponse(json) {
  if (json?.outcome === 'blocked') {
    throw new AiGatewayError(
      AI_ERROR_CODES.REFUSED,
      'wynet: blocked by policy'
    );
  }
  const text = json?.output?.text;
  if (json?.outcome !== 'completed' || typeof text !== 'string') {
    throw new AiGatewayError(
      AI_ERROR_CODES.UPSTREAM,
      'wynet: unexpected response shape'
    );
  }
  const promptTokens = Number(json.usage?.inputTokens) || 0;
  const completionTokens = Number(json.usage?.outputTokens) || 0;
  return {
    text,
    finishReason: String(json.finishReason || 'stop'),
    usage: {
      promptTokens,
      completionTokens,
      totalTokens: promptTokens + completionTokens,
    },
  };
}

async function execute(url, token, body, { signal, fetchImpl }) {
  return fetchJson(
    fetchImpl,
    url,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
      signal,
    },
    'wynet'
  );
}

async function complete(request, { signal, fetchImpl, now }) {
  const base = readBase();
  if (!base)
    throw new AiGatewayError(
      AI_ERROR_CODES.DISABLED,
      'wynet base not configured'
    );
  const url = `${base}/v1/flows/${encodeURIComponent(request.flow)}/execute`;
  const body = buildWynetRequest(request);

  let token = await getWynetToken({ fetchImpl, signal, now });
  let result = await execute(url, token, body, { signal, fetchImpl });
  if (result.status === 401) {
    // The token was revoked or rotated early: fetch a new one once.
    invalidateWynetToken(token);
    token = await getWynetToken({ fetchImpl, signal, now });
    result = await execute(url, token, body, { signal, fetchImpl });
  }

  const { status, json, response } = result;
  if (status === 429) {
    throw new AiGatewayError(AI_ERROR_CODES.QUOTA, 'wynet: 429', {
      retryAfterSeconds: retryAfterSeconds(response),
    });
  }
  if (status < 200 || status >= 300) {
    throw new AiGatewayError(AI_ERROR_CODES.UPSTREAM, `wynet: HTTP ${status}`);
  }
  return mapWynetResponse(json);
}

module.exports = {
  name: 'wynet',
  complete,
  buildWynetRequest,
  mapWynetResponse,
};
