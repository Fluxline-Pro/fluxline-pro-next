'use strict';

const {
  admitTurn,
  consumeGlobal,
  dayKey,
  getQuotaStore,
  resetQuotaState,
  LOCK_TTL_MS,
} = require('./index');
const { createMemoryStore } = require('./memoryStore');
const { createTableStore, MAX_ATTEMPTS } = require('./tableStore');
const { getClientIp, hashIp, UNKNOWN_IP } = require('./clientIp');
const { clearAiEnv } = require('../ai-gateway/testUtils');

const NOW = Date.UTC(2026, 11, 10, 12, 0, 0);
const SESSION = '2f1c5a0e-6b1d-4c8e-9a4f-0d3b7e2c1a90';

const reqFrom = (headers) => ({ headers });
const xff = (value) => reqFrom({ 'x-forwarded-for': value });

let store;
beforeEach(() => {
  clearAiEnv();
  resetQuotaState();
  process.env.AI_QUOTA_IP_SALT = 'unit-test-salt';
  store = createMemoryStore();
});
afterAll(clearAiEnv);

describe('client IP (R-02)', () => {
  it('uses the right-most X-Forwarded-For hop, the one the platform edge added', () => {
    expect(getClientIp(xff('1.1.1.1, 2.2.2.2, 203.0.113.7'))).toBe(
      '203.0.113.7'
    );
    expect(getClientIp(xff('203.0.113.7:51234'))).toBe('203.0.113.7');
    expect(getClientIp(xff('[2001:db8::1]:443'))).toBe(
      '2001:0db8:0000:0000::/64'
    );
  });

  it('ignores client-settable headers such as x-client-ip and x-azure-clientip', () => {
    const req = reqFrom({
      'x-client-ip': '198.51.100.1',
      'x-azure-clientip': '198.51.100.2',
      'x-forwarded-for': '203.0.113.7',
    });
    expect(getClientIp(req)).toBe('203.0.113.7');
    expect(getClientIp(reqFrom({ 'x-client-ip': '198.51.100.1' }))).toBe(
      UNKNOWN_IP
    );
  });

  it('buckets IPv6 by its /64, so rotating within it does not get a new bucket', () => {
    expect(getClientIp(xff('2001:db8:1:2:aaaa::1'))).toBe(
      '2001:0db8:0001:0002::/64'
    );
    expect(getClientIp(xff('2001:db8:1:2:bbbb:cccc:dddd:eeee'))).toBe(
      '2001:0db8:0001:0002::/64'
    );
    expect(getClientIp(xff('2001:db8:1:3::1'))).toBe(
      '2001:0db8:0001:0003::/64'
    );
    expect(getClientIp(xff('::1'))).toBe('0000:0000:0000:0000::/64');
  });

  it('folds IPv4-mapped IPv6 back to IPv4', () => {
    expect(getClientIp(xff('::ffff:203.0.113.7'))).toBe('203.0.113.7');
  });

  it('puts a missing or unparseable address in one shared bucket', () => {
    expect(getClientIp(reqFrom({}))).toBe(UNKNOWN_IP);
    expect(getClientIp(xff('1.1.1.1, not-an-ip'))).toBe(UNKNOWN_IP);
  });

  it('can read another header once a probe shows a better one', () => {
    process.env.AI_CLIENT_IP_HEADER = 'X-Azure-SocketIP';
    expect(
      getClientIp(
        reqFrom({
          'x-azure-socketip': '203.0.113.9',
          'x-forwarded-for': '1.1.1.1',
        })
      )
    ).toBe('203.0.113.9');
  });

  it('rotating the left-hand X-Forwarded-For entries does not get a new bucket', async () => {
    process.env.AI_QUOTA_IP_DAILY = '2';
    const attempt = (i) =>
      admitTurn({
        req: xff(`10.0.0.${i}, 203.0.113.7`),
        sessionId: undefined,
        store,
        now: NOW + i,
      }).then(
        (release) => release().then(() => 'ok'),
        (error) => error.code
      );
    expect([
      await attempt(1),
      await attempt(2),
      await attempt(3),
      await attempt(4),
    ]).toEqual(['ok', 'ok', 'quota', 'quota']);
  });
});

describe('IP hashing', () => {
  it('never stores the raw IP and changes the hash every day', () => {
    const today = hashIp('203.0.113.7', '20261210', 'salt');
    expect(today).toMatch(/^[0-9a-f]{32}$/);
    expect(today).not.toContain('203');
    expect(hashIp('203.0.113.7', '20261210', 'salt')).toBe(today);
    expect(hashIp('203.0.113.7', '20261211', 'salt')).not.toBe(today);
    expect(hashIp('203.0.113.7', '20261210', 'other-salt')).not.toBe(today);
  });

  it('keys counters by the hash, not the address', async () => {
    const consume = jest.spyOn(store, 'consume');
    const release = await admitTurn({
      req: xff('203.0.113.7'),
      store,
      now: NOW,
    });
    await release();
    const keys = consume.mock.calls.map(([, key]) => key);
    expect(keys.join(' ')).not.toContain('203.0.113.7');
    expect(keys[0]).toMatch(/^ip:[0-9a-f]{32}$/);
  });
});

describe('admitTurn', () => {
  it('allows the configured turns per session per day, then answers quota until tomorrow', async () => {
    process.env.AI_QUOTA_SESSION_TURNS = '3';
    for (let i = 0; i < 3; i += 1) {
      const release = await admitTurn({
        req: xff(`203.0.113.${i}`),
        sessionId: SESSION,
        store,
        now: NOW,
      });
      await release();
    }
    const error = await admitTurn({
      req: xff('203.0.113.99'),
      sessionId: SESSION,
      store,
      now: NOW,
    }).catch((e) => e);
    expect(error.code).toBe('quota');
    expect(error.retryAfterSeconds).toBe(12 * 60 * 60); // noon to midnight UTC

    const tomorrow = await admitTurn({
      req: xff('203.0.113.99'),
      sessionId: SESSION,
      store,
      now: NOW + 86_400_000,
    });
    await tomorrow();
  });

  it('allows the configured turns per IP per day across sessions', async () => {
    process.env.AI_QUOTA_IP_DAILY = '2';
    const sessions = ['a', 'b', 'c'].map((c) => SESSION.replace(/^./, c));
    await (
      await admitTurn({
        req: xff('203.0.113.7'),
        sessionId: sessions[0],
        store,
        now: NOW,
      })
    )();
    await (
      await admitTurn({
        req: xff('203.0.113.7'),
        sessionId: sessions[1],
        store,
        now: NOW,
      })
    )();
    await expect(
      admitTurn({
        req: xff('203.0.113.7'),
        sessionId: sessions[2],
        store,
        now: NOW,
      })
    ).rejects.toMatchObject({ code: 'quota' });
  });

  it('defaults to 10 per session, 20 per IP and 1000 global', async () => {
    const { getLimits } = require('./index');
    expect(getLimits()).toEqual({
      sessionTurns: 10,
      ipDaily: 20,
      globalDaily: 1000,
    });
  });

  it('allows one request in flight per session', async () => {
    const release = await admitTurn({
      req: xff('203.0.113.7'),
      sessionId: SESSION,
      store,
      now: NOW,
    });
    await expect(
      admitTurn({
        req: xff('203.0.113.8'),
        sessionId: SESSION,
        store,
        now: NOW + 1,
      })
    ).rejects.toMatchObject({ code: 'quota', retryAfterSeconds: 5 });
    await release();
    await (
      await admitTurn({
        req: xff('203.0.113.8'),
        sessionId: SESSION,
        store,
        now: NOW + 2,
      })
    )();
  });

  it('lets a new request take a lock left by a crashed one after it expires', async () => {
    await admitTurn({
      req: xff('203.0.113.7'),
      sessionId: SESSION,
      store,
      now: NOW,
    }); // never released
    await expect(
      admitTurn({
        req: xff('203.0.113.7'),
        sessionId: SESSION,
        store,
        now: NOW + LOCK_TTL_MS - 1,
      })
    ).rejects.toMatchObject({ code: 'quota' });
    await (
      await admitTurn({
        req: xff('203.0.113.7'),
        sessionId: SESSION,
        store,
        now: NOW + LOCK_TTL_MS + 1,
      })
    )();
  });

  it('releases the lock when a daily limit refuses the turn', async () => {
    process.env.AI_QUOTA_IP_DAILY = '1';
    await (
      await admitTurn({
        req: xff('203.0.113.7'),
        sessionId: SESSION,
        store,
        now: NOW,
      })
    )();
    await expect(
      admitTurn({
        req: xff('203.0.113.7'),
        sessionId: SESSION,
        store,
        now: NOW,
      })
    ).rejects.toMatchObject({
      code: 'quota',
      retryAfterSeconds: 12 * 60 * 60,
    });
    expect(await store.acquireLock('probe', 1000, NOW)).toBe(true);
  });

  it('uses the hashed IP as the session when the browser sends none', async () => {
    process.env.AI_QUOTA_SESSION_TURNS = '1';
    await (
      await admitTurn({ req: xff('203.0.113.7'), store, now: NOW })
    )();
    await expect(
      admitTurn({ req: xff('203.0.113.7'), store, now: NOW })
    ).rejects.toMatchObject({ code: 'quota' });
    await (
      await admitTurn({ req: xff('203.0.113.8'), store, now: NOW })
    )();
  });
});

describe('global budget', () => {
  it('refuses once the daily budget is spent', async () => {
    process.env.AI_QUOTA_GLOBAL_DAILY = '2';
    await consumeGlobal({ store, now: NOW });
    await consumeGlobal({ store, now: NOW });
    await expect(consumeGlobal({ store, now: NOW })).rejects.toMatchObject({
      code: 'quota',
    });
    await consumeGlobal({ store, now: NOW + 86_400_000 });
  });
});

describe('store selection (fail closed)', () => {
  it.each([['test'], ['prod'], [undefined]])(
    'has no store when ENVIRONMENT=%s and AI_QUOTA_STORAGE is empty',
    (env) => {
      if (env) process.env.ENVIRONMENT = env;
      expect(() => getQuotaStore()).toThrow(
        expect.objectContaining({ code: 'disabled' })
      );
    }
  );

  it('ignores NEXT_PUBLIC_ENVIRONMENT=dev on its own (the Functions host must say dev)', () => {
    process.env.NEXT_PUBLIC_ENVIRONMENT = 'dev';
    expect(() => getQuotaStore()).toThrow(
      expect.objectContaining({ code: 'disabled' })
    );
  });

  it('uses in-memory counters only in local dev', () => {
    process.env.ENVIRONMENT = 'dev';
    expect(getQuotaStore().kind).toBe('memory');
  });

  it('uses Table storage whenever AI_QUOTA_STORAGE is set', () => {
    process.env.ENVIRONMENT = 'prod';
    process.env.AI_QUOTA_STORAGE = 'UseDevelopmentStorage=true';
    expect(getQuotaStore().kind).toBe('table');
  });

  it('needs AI_QUOTA_IP_SALT outside local dev', async () => {
    delete process.env.AI_QUOTA_IP_SALT;
    process.env.ENVIRONMENT = 'test';
    await expect(
      admitTurn({ req: xff('203.0.113.7'), store, now: NOW })
    ).rejects.toMatchObject({ code: 'disabled' });
    process.env.ENVIRONMENT = 'dev';
    await (
      await admitTurn({ req: xff('203.0.113.7'), store, now: NOW })
    )();
  });
});

describe('dayKey', () => {
  it('is the UTC day', () => {
    expect(dayKey(Date.UTC(2026, 0, 2, 23, 59))).toBe('20260102');
  });
});

// ---------------------------------------------------------------------------
// Table storage store against a fake TableClient
// ---------------------------------------------------------------------------

function httpError(statusCode) {
  return Object.assign(new Error(`HTTP ${statusCode}`), { statusCode });
}

function fakeTableClient() {
  const rows = new Map();
  let etag = 0;
  const id = (pk, rk) => `${pk}|${rk}`;
  return {
    rows,
    createTable: jest.fn(async () => {}),
    getEntity: jest.fn(async (pk, rk) => {
      const row = rows.get(id(pk, rk));
      if (!row) throw httpError(404);
      return { ...row };
    }),
    createEntity: jest.fn(async (entity) => {
      const key = id(entity.partitionKey, entity.rowKey);
      if (rows.has(key)) throw httpError(409);
      rows.set(key, { ...entity, etag: `e${(etag += 1)}` });
    }),
    updateEntity: jest.fn(async (entity, mode, options) => {
      const key = id(entity.partitionKey, entity.rowKey);
      const row = rows.get(key);
      if (!row) throw httpError(404);
      if (options?.etag && options.etag !== row.etag) throw httpError(412);
      rows.set(key, { ...entity, etag: `e${(etag += 1)}` });
    }),
    deleteEntity: jest.fn(async (pk, rk) => {
      if (!rows.delete(id(pk, rk))) throw httpError(404);
    }),
  };
}

describe('Table storage store', () => {
  it('counts up to the limit with conditional writes', async () => {
    const client = fakeTableClient();
    const table = createTableStore(client);
    expect(await table.consume('20261210', 'global', 2)).toBe(true);
    expect(await table.consume('20261210', 'global', 2)).toBe(true);
    expect(await table.consume('20261210', 'global', 2)).toBe(false);
    expect(client.rows.get('20261210|global').count).toBe(2);
    expect(client.updateEntity.mock.calls[0][2]).toEqual({ etag: 'e1' });
  });

  it('re-reads and retries after losing an ETag race', async () => {
    const client = fakeTableClient();
    const table = createTableStore(client);
    await table.consume('d', 'global', 10);
    const real = client.updateEntity.getMockImplementation();
    client.updateEntity.mockImplementationOnce(async () => {
      throw httpError(412);
    });
    client.updateEntity.mockImplementation(real);
    expect(await table.consume('d', 'global', 10)).toBe(true);
    expect(client.rows.get('d|global').count).toBe(2);
  });

  it('fails closed after a bounded number of conflicts', async () => {
    const client = fakeTableClient();
    const table = createTableStore(client);
    await table.consume('d', 'global', 10);
    client.updateEntity.mockImplementation(async () => {
      throw httpError(412);
    });
    await expect(table.consume('d', 'global', 10)).rejects.toMatchObject({
      code: 'quota',
    });
    expect(client.updateEntity).toHaveBeenCalledTimes(MAX_ATTEMPTS);
  });

  it('propagates storage outages (the caller fails closed)', async () => {
    const client = fakeTableClient();
    client.getEntity.mockImplementation(async () => {
      throw httpError(503);
    });
    await expect(
      createTableStore(client).consume('d', 'global', 10)
    ).rejects.toThrow('HTTP 503');
  });

  it('holds a lock until it expires, then lets it be taken over', async () => {
    const client = fakeTableClient();
    const table = createTableStore(client);
    expect(await table.acquireLock('s1', 1000, 0)).toBe(true);
    expect(await table.acquireLock('s1', 1000, 500)).toBe(false);
    expect(await table.acquireLock('s1', 1000, 1500)).toBe(true);
    await table.releaseLock('s1');
    await table.releaseLock('s1'); // already gone: no error
    expect(await table.acquireLock('s1', 1000, 1600)).toBe(true);
  });
});
