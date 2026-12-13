'use strict';

/**
 * In-memory quota store. Unit tests and local dev ONLY: counters live in one
 * process, so on a scaled-out deployment every instance would hand out its own
 * allowance. index.js refuses to use it anywhere else.
 */
function createMemoryStore() {
  const counters = new Map();
  const locks = new Map();

  return {
    kind: 'memory',

    /** Adds one to `day/key` if it is below `limit`; false when the limit is reached. */
    async consume(day, key, limit) {
      const id = `${day}/${key}`;
      const count = counters.get(id) || 0;
      if (count >= limit) return false;
      counters.set(id, count + 1);
      return true;
    },

    /** Takes the lock unless someone holds an unexpired one. */
    async acquireLock(key, ttlMs, now = Date.now()) {
      const expiresAt = locks.get(key);
      if (expiresAt && expiresAt > now) return false;
      locks.set(key, now + ttlMs);
      return true;
    },

    async releaseLock(key) {
      locks.delete(key);
    },
  };
}

module.exports = { createMemoryStore };
