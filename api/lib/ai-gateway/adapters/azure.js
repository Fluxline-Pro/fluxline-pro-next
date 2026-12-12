'use strict';

/**
 * `azure` adapter: direct chat completions against a Phi-4 deployment on an
 * Azure AI Foundry resource, through the OpenAI-compatible v1 route
 * (`{endpoint}/openai/v1/chat/completions`, deployment name in `model`, key in
 * the `api-key` header, no api-version). See Microsoft Learn: "Azure OpenAI in
 * Microsoft Foundry Models v1 API" and "Endpoints for Foundry Models".
 *
 * A stopgap for TEST only, until the WYNet governance layer is ready: it
 * refuses to run unless the environment is positively known to be dev or test
 * (environment.js fails closed). Every PROD model call goes through WYNet.
 *
 * Phi-4 has no tool calling and no JSON mode, so requests are text only.
 *
 * Settings: AI_AZURE_ENDPOINT, AI_AZURE_KEY, AI_AZURE_DEPLOYMENT.
 */

const { AI_ERROR_CODES, AiGatewayError } = require('../errors');
const { isKnownNonProduction } = require('../environment');
const { fetchJson, retryAfterSeconds } = require('../http');

/** `https://<resource>.services.ai.azure.com[/openai/v1]` → full chat URL. */
function chatCompletionsUrl(endpoint) {
  let url;
  try {
    url = new URL(String(endpoint || '').trim());
  } catch {
    return null;
  }
  if (url.protocol !== 'https:') return null;
  const base = url.pathname.replace(/\/+$/, '');
  const path = /\/openai\/v1$/.test(base) ? base : `${base}/openai/v1`;
  return `${url.origin}${path}/chat/completions`;
}

function readConfig() {
  const url = chatCompletionsUrl(process.env.AI_AZURE_ENDPOINT);
  const key = String(process.env.AI_AZURE_KEY || '').trim();
  const deployment = String(process.env.AI_AZURE_DEPLOYMENT || '').trim();
  return url && key && deployment ? { url, key, deployment } : null;
}

/** The content filter can answer as a flat or a nested error body. */
function isContentFilterError(json) {
  return (
    json?.code === 'content_filter' || json?.error?.code === 'content_filter'
  );
}

async function complete(
  { system, messages, maxTokens },
  { signal, fetchImpl }
) {
  if (!isKnownNonProduction()) {
    throw new AiGatewayError(
      AI_ERROR_CODES.DISABLED,
      'azure adapter refused: environment is not known to be dev or test'
    );
  }
  const config = readConfig();
  if (!config) {
    throw new AiGatewayError(
      AI_ERROR_CODES.DISABLED,
      'azure adapter not configured'
    );
  }

  const { status, json, response } = await fetchJson(
    fetchImpl,
    config.url,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'api-key': config.key },
      body: JSON.stringify({
        model: config.deployment,
        messages: [{ role: 'system', content: system }, ...messages],
        max_completion_tokens: maxTokens,
        temperature: 0.2,
      }),
      signal,
    },
    'azure'
  );

  if (status === 429) {
    throw new AiGatewayError(AI_ERROR_CODES.QUOTA, 'azure: 429', {
      retryAfterSeconds: retryAfterSeconds(response),
    });
  }
  if (status === 400 && isContentFilterError(json)) {
    throw new AiGatewayError(
      AI_ERROR_CODES.REFUSED,
      'azure: content filter (prompt)'
    );
  }
  if (status < 200 || status >= 300) {
    throw new AiGatewayError(AI_ERROR_CODES.UPSTREAM, `azure: HTTP ${status}`);
  }

  const choice = json?.choices?.[0];
  const finishReason = String(choice?.finish_reason || 'stop');
  if (finishReason === 'content_filter') {
    throw new AiGatewayError(
      AI_ERROR_CODES.REFUSED,
      'azure: content filter (reply)'
    );
  }
  const text = choice?.message?.content;
  if (typeof text !== 'string') {
    throw new AiGatewayError(
      AI_ERROR_CODES.UPSTREAM,
      'azure: unexpected response shape'
    );
  }
  const usage = json.usage || {};
  return {
    text,
    finishReason,
    usage: {
      promptTokens: Number(usage.prompt_tokens) || 0,
      completionTokens: Number(usage.completion_tokens) || 0,
      totalTokens: Number(usage.total_tokens) || 0,
    },
  };
}

module.exports = { name: 'azure', complete, chatCompletionsUrl };
