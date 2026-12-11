'use strict';

const { AI_ERROR_CODES, AiGatewayError } = require('./errors');

/** Parses a Retry-After header (seconds) into a positive integer, or undefined. */
function retryAfterSeconds(response) {
  const raw = response?.headers?.get?.('retry-after');
  const seconds = Math.ceil(Number(raw));
  return Number.isFinite(seconds) && seconds > 0 ? seconds : undefined;
}

/**
 * fetch + JSON parse that only ever throws AiGatewayError. Error messages carry
 * the status and a label, never the response body (it can echo the prompt).
 *
 * @returns {Promise<{ status: number, json: any, response: Response }>}
 *   Non-2xx responses are returned (not thrown) so adapters can map them.
 */
async function fetchJson(fetchImpl, url, init, label) {
  let response;
  try {
    response = await fetchImpl(url, init);
  } catch (error) {
    if (error?.name === 'AbortError' || init?.signal?.aborted) {
      throw new AiGatewayError(AI_ERROR_CODES.TIMEOUT, `${label}: aborted`);
    }
    throw new AiGatewayError(
      AI_ERROR_CODES.UPSTREAM,
      `${label}: network error`
    );
  }
  let json = null;
  try {
    json = await response.json();
  } catch {
    if (init?.signal?.aborted) {
      throw new AiGatewayError(AI_ERROR_CODES.TIMEOUT, `${label}: aborted`);
    }
    json = null;
  }
  return { status: response.status, json, response };
}

/**
 * Settles with `promise`, or rejects with a TIMEOUT error as soon as `signal`
 * aborts, whichever comes first. Bounds work that ignores the signal itself.
 */
function raceAbort(promise, signal, label) {
  if (!signal) return promise;
  const timeout = () =>
    new AiGatewayError(AI_ERROR_CODES.TIMEOUT, `${label}: deadline`);
  if (signal.aborted) {
    promise.catch(() => {});
    return Promise.reject(timeout());
  }
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(timeout());
    signal.addEventListener('abort', onAbort, { once: true });
    promise.then(
      (value) => {
        signal.removeEventListener('abort', onAbort);
        resolve(value);
      },
      (error) => {
        signal.removeEventListener('abort', onAbort);
        reject(error);
      }
    );
  });
}

module.exports = { fetchJson, raceAbort, retryAfterSeconds };
