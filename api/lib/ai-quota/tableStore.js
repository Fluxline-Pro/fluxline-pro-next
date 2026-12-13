'use strict';

/**
 * Azure Table storage quota store, shared by every Function instance.
 *
 * Layout (one table, AI_QUOTA_TABLE, default `AiQuota`):
 *   PartitionKey = UTC day `YYYYMMDD`, RowKey = counter key, `count`
 *   PartitionKey = `lock`,             RowKey = lock key,    `expiresAt` (ms)
 *
 * Counters only ever move up through ETag-conditional writes, so a counter
 * never passes its limit even under concurrency. Contention is retried a
 * fixed number of times and then FAILS CLOSED (a typed quota error): a request
 * is never allowed because the store was busy. Table storage has no TTL, so
 * old day partitions stay until deleted (see api/README.md).
 */

const { AI_ERROR_CODES, AiGatewayError } = require('../ai-gateway/errors');

const MAX_ATTEMPTS = 5;
const LOCK_PARTITION = 'lock';

function statusOf(error) {
  return error?.statusCode ?? error?.status;
}

function createTableStore(tableClient) {
  let ensured = null;
  const ensureTable = () => {
    if (!ensured) {
      // createTable already treats "table exists" as success.
      ensured = tableClient.createTable().catch((error) => {
        ensured = null;
        throw error;
      });
    }
    return ensured;
  };

  const busy = (what) =>
    new AiGatewayError(
      AI_ERROR_CODES.QUOTA,
      `quota store contention: ${what}`,
      {
        retryAfterSeconds: 2,
      }
    );

  return {
    kind: 'table',

    async consume(day, key, limit) {
      await ensureTable();
      for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
        let entity = null;
        try {
          entity = await tableClient.getEntity(day, key);
        } catch (error) {
          if (statusOf(error) !== 404) throw error;
        }

        if (!entity) {
          if (limit < 1) return false;
          try {
            await tableClient.createEntity({
              partitionKey: day,
              rowKey: key,
              count: 1,
            });
            return true;
          } catch (error) {
            if (statusOf(error) === 409) continue; // someone created it first
            throw error;
          }
        }

        const count = Number(entity.count) || 0;
        if (count >= limit) return false;
        try {
          await tableClient.updateEntity(
            { partitionKey: day, rowKey: key, count: count + 1 },
            'Replace',
            { etag: entity.etag }
          );
          return true;
        } catch (error) {
          if (statusOf(error) === 412) continue; // lost the race; re-read
          throw error;
        }
      }
      throw busy(key.split(':')[0]);
    },

    async acquireLock(key, ttlMs, now = Date.now()) {
      await ensureTable();
      const entity = {
        partitionKey: LOCK_PARTITION,
        rowKey: key,
        expiresAt: now + ttlMs,
      };
      try {
        await tableClient.createEntity(entity);
        return true;
      } catch (error) {
        if (statusOf(error) !== 409) throw error;
      }
      let existing;
      try {
        existing = await tableClient.getEntity(LOCK_PARTITION, key);
      } catch (error) {
        if (statusOf(error) === 404) return false; // released meanwhile; let the client retry
        throw error;
      }
      if (Number(existing.expiresAt) > now) return false;
      try {
        // An expired lock (a crashed or timed-out request) can be taken over.
        await tableClient.updateEntity(entity, 'Replace', {
          etag: existing.etag,
        });
        return true;
      } catch (error) {
        if (statusOf(error) === 412) return false;
        throw error;
      }
    },

    async releaseLock(key) {
      try {
        await tableClient.deleteEntity(LOCK_PARTITION, key);
      } catch (error) {
        if (statusOf(error) !== 404) throw error;
      }
    },
  };
}

module.exports = { createTableStore, MAX_ATTEMPTS };
