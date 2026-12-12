'use strict';

/**
 * Typed failures from the AI gateway. Callers branch on `code`, never on the
 * message: messages are for server logs only and must never reach a browser
 * (they can describe upstream state).
 */
const AI_ERROR_CODES = Object.freeze({
  TIMEOUT: 'timeout', // deadline or per-call timeout hit
  QUOTA: 'quota', // our own budget, or the upstream's rate limit
  REFUSED: 'refused', // the upstream's content filter declined the prompt or reply
  UPSTREAM: 'upstream', // any other upstream failure (network, 4xx/5xx, bad shape)
  DISABLED: 'disabled', // not allowed to run here (PROD guard, bad config, no quota store)
});

class AiGatewayError extends Error {
  /**
   * @param {string} code One of AI_ERROR_CODES.
   * @param {string} [message] Server-side detail; never sent to a browser.
   * @param {{ retryAfterSeconds?: number }} [extra]
   */
  constructor(code, message, extra = {}) {
    super(message || code);
    this.name = 'AiGatewayError';
    this.code = code;
    if (extra.retryAfterSeconds)
      this.retryAfterSeconds = extra.retryAfterSeconds;
  }
}

function isAiGatewayError(error) {
  return error instanceof AiGatewayError;
}

module.exports = { AI_ERROR_CODES, AiGatewayError, isAiGatewayError };
