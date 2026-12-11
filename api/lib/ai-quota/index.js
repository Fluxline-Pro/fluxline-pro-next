'use strict';

/**
 * AI quota: daily budgets and one-request-in-flight per session.
 *
 *   AI_QUOTA_SESSION_TURNS   turns per session per day      (default 10)
 *   AI_QUOTA_IP_DAILY        turns per client IP per day     (default 20)
 *   AI_QUOTA_GLOBAL_DAILY    model calls per day, all flows  (default 1000)
 *
 * The global budget is charged by the gateway itself on every `complete()`
 * call (ai-gateway/index.js), so no flow can skip it. Per-IP and per-session
 * turns are charged by the HTTP Function through `admitTurn`.
 *
 * Storage: AI_QUOTA_STORAGE (Azure Table storage connection string). Without
 * it, only local dev (ENVIRONMENT=dev) gets an in-memory store; everywhere else
 * the store is unavailable and AI features FAIL CLOSED (`disabled`). The IP
 * hash salt AI_QUOTA_IP_SALT follows the same rule.
 */

const crypto = require('crypto');
const { TableClient } = require('@azure/data-tables');
const { AI_ERROR_CODES, AiGatewayError } = require('../ai-gateway/errors');
const { isKnownDev } = require('../ai-gateway/environment');
const { createMemoryStore } = require('./memoryStore');
const { createTableStore } = require('./tableStore');
const { getClientIp, hashIp } = require('./clientIp');

/** Longer than a Static Web Apps request (45 s) can live, so a crashed request's lock expires. */
const LOCK_TTL_MS = 60_000;
const DEFAULT_TABLE = 'AiQuota';

let memoryStore = null;
let tableStore = null; // { connectionString, table, store }
let devSalt = null;

function positiveInt(value, fallback) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : fallback;
}

function getLimits() {
  return {
    sessionTurns: positiveInt(process.env.AI_QUOTA_SESSION_TURNS, 10),
    ipDaily: positiveInt(process.env.AI_QUOTA_IP_DAILY, 20),
    globalDaily: positiveInt(process.env.AI_QUOTA_GLOBAL_DAILY, 1000),
  };
}

/** UTC day as `YYYYMMDD`. */
function dayKey(now = Date.now()) {
  return new Date(now).toISOString().slice(0, 10).replace(/-/g, '');
}

function secondsUntilNextDay(now = Date.now()) {
  const next = new Date(now);
  next.setUTCHours(24, 0, 0, 0);
  return Math.max(1, Math.ceil((next.getTime() - now) / 1000));
}

/** In-memory counters and a random salt are for local dev only (unit tests inject a store). */
function localFallbackAllowed() {
  return isKnownDev();
}

const unavailable = (what) =>
  new AiGatewayError(AI_ERROR_CODES.DISABLED, `quota ${what} not configured`);

/** The configured store; throws `disabled` when none may be used here. */
function getQuotaStore() {
  const connectionString = String(process.env.AI_QUOTA_STORAGE || '').trim();
  if (connectionString) {
    const table =
      String(process.env.AI_QUOTA_TABLE || '').trim() || DEFAULT_TABLE;
    if (
      !tableStore ||
      tableStore.connectionString !== connectionString ||
      tableStore.table !== table
    ) {
      tableStore = {
        connectionString,
        table,
        store: createTableStore(
          TableClient.fromConnectionString(connectionString, table)
        ),
      };
    }
    return tableStore.store;
  }
  if (!localFallbackAllowed()) throw unavailable('storage');
  if (!memoryStore) memoryStore = createMemoryStore();
  return memoryStore;
}

function getIpSalt() {
  const salt = String(process.env.AI_QUOTA_IP_SALT || '').trim();
  if (salt) return salt;
  if (!localFallbackAllowed()) throw unavailable('IP salt');
  if (!devSalt) devSalt = crypto.randomBytes(32).toString('hex');
  return devSalt;
}

/** Charges one model call against the global daily budget. */
async function consumeGlobal({
  store = getQuotaStore(),
  now = Date.now(),
} = {}) {
  const allowed = await store.consume(
    dayKey(now),
    'global',
    getLimits().globalDaily
  );
  if (!allowed) {
    throw new AiGatewayError(
      AI_ERROR_CODES.QUOTA,
      'global daily budget reached',
      {
        retryAfterSeconds: secondsUntilNextDay(now),
      }
    );
  }
}

/**
 * Admits one turn for an HTTP request: takes the session's in-flight lock,
 * then charges the per-IP and per-session daily counters. Resolves to a
 * `release()` that the caller MUST call in a `finally`; the lock also expires
 * on its own after LOCK_TTL_MS.
 *
 * `sessionId` is client generated and so can be rotated; that is acceptable
 * only because the per-IP and global budgets still hold. Without one, the
 * session is the hashed IP. Neither is ever sent upstream or logged.
 *
 * Over-counting is possible (a turn rejected by the session counter has
 * already used an IP slot); under-counting is not.
 */
async function admitTurn({
  req,
  sessionId,
  store = getQuotaStore(),
  now = Date.now(),
}) {
  const day = dayKey(now);
  const limits = getLimits();
  const ipKey = `ip:${hashIp(getClientIp(req), day, getIpSalt())}`;
  const sessionKey = sessionId
    ? `session:${crypto.createHash('sha256').update(String(sessionId)).digest('hex').slice(0, 32)}`
    : `session:${ipKey}`;
  const lockKey = `${day}-${sessionKey.replace(/:/g, '-')}`;

  if (!(await store.acquireLock(lockKey, LOCK_TTL_MS, now))) {
    throw new AiGatewayError(
      AI_ERROR_CODES.QUOTA,
      'session already has a request in flight',
      {
        retryAfterSeconds: 5,
      }
    );
  }
  const release = async () => {
    try {
      await store.releaseLock(lockKey);
    } catch {
      // The lock expires on its own; a failed release must not fail the request.
    }
  };

  try {
    const overLimit = (what) =>
      new AiGatewayError(AI_ERROR_CODES.QUOTA, `${what} daily limit reached`, {
        retryAfterSeconds: secondsUntilNextDay(now),
      });
    if (!(await store.consume(day, ipKey, limits.ipDaily)))
      throw overLimit('ip');
    if (!(await store.consume(day, sessionKey, limits.sessionTurns)))
      throw overLimit('session');
  } catch (error) {
    await release();
    throw error;
  }
  return release;
}

/** Test hook: forget cached stores and the dev salt. */
function resetQuotaState() {
  memoryStore = null;
  tableStore = null;
  devSalt = null;
}

module.exports = {
  admitTurn,
  consumeGlobal,
  dayKey,
  getLimits,
  getQuotaStore,
  resetQuotaState,
  LOCK_TTL_MS,
};
