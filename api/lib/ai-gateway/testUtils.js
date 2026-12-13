'use strict';

/** Test helpers for the AI gateway (not loaded by any Function). */

function jsonResponse(body, status = 200, headers = {}) {
  const lower = Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [key.toLowerCase(), value])
  );
  return {
    ok: status >= 200 && status < 300,
    status,
    headers: { get: (name) => lower[String(name).toLowerCase()] ?? null },
    json: async () => body,
  };
}

/** A fetch that never answers until its signal aborts. */
function hangingFetch() {
  return jest.fn(
    (url, init) =>
      new Promise((resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          const error = new Error('aborted');
          error.name = 'AbortError';
          reject(error);
        });
      })
  );
}

/** Captures log lines written through a Functions-style logger. */
function makeLogger() {
  const lines = [];
  const logger = (line) => lines.push(line);
  logger.warn = (line) => lines.push(line);
  logger.error = (line) => lines.push(line);
  logger.lines = lines;
  return logger;
}

const AI_ENV_KEYS = [
  'AI_UPSTREAM',
  'AI_AZURE_ENDPOINT',
  'AI_AZURE_KEY',
  'AI_AZURE_DEPLOYMENT',
  'AI_WYNET_BASE',
  'AI_WYNET_TOKEN_URL',
  'AI_WYNET_CLIENT_ID',
  'AI_WYNET_CLIENT_SECRET',
  'AI_WYNET_SCOPE',
  'AI_QUOTA_STORAGE',
  'AI_QUOTA_TABLE',
  'AI_QUOTA_IP_SALT',
  'AI_QUOTA_SESSION_TURNS',
  'AI_QUOTA_IP_DAILY',
  'AI_QUOTA_GLOBAL_DAILY',
  'AI_CLIENT_IP_HEADER',
  'ENVIRONMENT',
  'NEXT_PUBLIC_ENVIRONMENT',
];

function clearAiEnv() {
  for (const key of AI_ENV_KEYS) delete process.env[key];
}

module.exports = { jsonResponse, hangingFetch, makeLogger, clearAiEnv };
