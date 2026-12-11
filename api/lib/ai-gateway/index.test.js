'use strict';

const {
  complete,
  registerMockResponder,
  AI_ERROR_CODES,
  OVERALL_DEADLINE_MS,
} = require('./index');
const { createMemoryStore } = require('../ai-quota/memoryStore');
const { resetQuotaState } = require('../ai-quota');
const {
  hangingFetch,
  jsonResponse,
  makeLogger,
  clearAiEnv,
} = require('./testUtils');

const SECRET_PROMPT = 'SENTINEL-PROMPT-7f3a';
const SECRET_REPLY = 'SENTINEL-REPLY-91bc';

const request = (overrides = {}) => ({
  flow: 'test-flow',
  system: `You are a test. ${SECRET_PROMPT}`,
  messages: [{ role: 'user', content: `Hello ${SECRET_PROMPT}` }],
  ...overrides,
});

let store;
/** complete() with a fresh in-memory quota store (the store is injected, as in unit tests). */
const call = (req, deps = {}) => complete(req, { quotaStore: store, ...deps });

beforeEach(() => {
  clearAiEnv();
  resetQuotaState();
  store = createMemoryStore();
  jest.useRealTimers();
});

afterAll(clearAiEnv);

describe('upstream selection', () => {
  it('defaults to the mock upstream with no network', async () => {
    const fetchImpl = jest.fn();
    const result = await call(request(), { fetchImpl });
    expect(result).toMatchObject({
      text: 'Mock reply for test-flow.',
      finishReason: 'stop',
      upstream: 'mock',
    });
    expect(result.usage.totalTokens).toBeGreaterThan(0);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('uses a registered mock responder for its flow', async () => {
    registerMockResponder(
      'scripted-flow',
      ({ messages }) => `echo:${messages.length}`
    );
    const result = await call(request({ flow: 'scripted-flow' }));
    expect(result.text).toBe('echo:1');
  });

  it.each(['off', 'openai', 'MOCKK', 'constructor', '__proto__', 'toString'])(
    'is disabled for AI_UPSTREAM=%s and never falls back to mock',
    async (value) => {
      process.env.AI_UPSTREAM = value;
      await expect(call(request())).rejects.toMatchObject({
        code: AI_ERROR_CODES.DISABLED,
      });
    }
  );
});

describe('request hygiene', () => {
  it('rejects malformed requests as disabled', async () => {
    await expect(call(request({ flow: 'Bad Flow' }))).rejects.toMatchObject({
      code: 'disabled',
    });
    await expect(call(request({ messages: [] }))).rejects.toMatchObject({
      code: 'disabled',
    });
    await expect(
      call(request({ messages: [{ role: 'system', content: 'x' }] }))
    ).rejects.toMatchObject({ code: 'disabled' });
  });

  it('sends only role and content upstream, never user identifiers', async () => {
    process.env.AI_UPSTREAM = 'azure';
    process.env.ENVIRONMENT = 'test';
    process.env.AI_AZURE_ENDPOINT = 'https://example.services.ai.azure.com';
    process.env.AI_AZURE_KEY = 'test-key';
    process.env.AI_AZURE_DEPLOYMENT = 'phi-4';
    const fetchImpl = jest.fn(async () =>
      jsonResponse({
        choices: [{ message: { content: 'ok' }, finish_reason: 'stop' }],
      })
    );
    await call(
      {
        ...request({
          messages: [
            { role: 'user', content: 'hi', user: 'oid-123', ip: '203.0.113.9' },
          ],
        }),
        user: 'oid-123',
        sessionId: 'abc',
      },
      { fetchImpl }
    );
    const body = JSON.parse(fetchImpl.mock.calls[0][1].body);
    expect(body.messages[1]).toEqual({ role: 'user', content: 'hi' });
    expect(JSON.stringify(body)).not.toMatch(
      /oid-123|203\.0\.113\.9|sessionId|"user":/
    );
  });
});

describe('deadline', () => {
  it('does not call the upstream when the deadline passed during the quota check', async () => {
    process.env.AI_UPSTREAM = 'azure';
    process.env.ENVIRONMENT = 'test';
    process.env.AI_AZURE_ENDPOINT = 'https://example.services.ai.azure.com';
    process.env.AI_AZURE_KEY = 'k';
    process.env.AI_AZURE_DEPLOYMENT = 'phi-4';
    const slowStore = {
      consume: () =>
        new Promise((resolve) => setTimeout(() => resolve(true), 40)),
    };
    const fetchImpl = jest.fn();
    await expect(
      complete(request({ timeoutMs: 10 }), { quotaStore: slowStore, fetchImpl })
    ).rejects.toMatchObject({ code: 'timeout' });
    await new Promise((resolve) => setTimeout(resolve, 60));
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('times out a hanging upstream at the per-call timeout', async () => {
    process.env.AI_UPSTREAM = 'azure';
    process.env.ENVIRONMENT = 'test';
    process.env.AI_AZURE_ENDPOINT = 'https://example.services.ai.azure.com';
    process.env.AI_AZURE_KEY = 'k';
    process.env.AI_AZURE_DEPLOYMENT = 'phi-4';
    await expect(
      call(request({ timeoutMs: 20 }), { fetchImpl: hangingFetch() })
    ).rejects.toMatchObject({ code: AI_ERROR_CODES.TIMEOUT });
  });

  it('never waits longer than the 30 s overall deadline', async () => {
    jest.useFakeTimers();
    process.env.AI_UPSTREAM = 'azure';
    process.env.ENVIRONMENT = 'test';
    process.env.AI_AZURE_ENDPOINT = 'https://example.services.ai.azure.com';
    process.env.AI_AZURE_KEY = 'k';
    process.env.AI_AZURE_DEPLOYMENT = 'phi-4';
    const pending = call(request({ timeoutMs: 120_000 }), {
      fetchImpl: hangingFetch(),
    });
    const settled = expect(pending).rejects.toMatchObject({ code: 'timeout' });
    await jest.advanceTimersByTimeAsync(OVERALL_DEADLINE_MS - 1);
    let done = false;
    pending
      .catch(() => {})
      .finally(() => {
        done = true;
      });
    await Promise.resolve();
    expect(done).toBe(false);
    await jest.advanceTimersByTimeAsync(2);
    await settled;
  });

  it('bounds a quota store that never answers', async () => {
    const stuckStore = { consume: () => new Promise(() => {}) };
    await expect(
      complete(request({ timeoutMs: 20 }), { quotaStore: stuckStore })
    ).rejects.toMatchObject({ code: 'timeout' });
  });
});

describe('global daily budget', () => {
  it('charges every call and refuses once the budget is spent', async () => {
    process.env.AI_QUOTA_GLOBAL_DAILY = '2';
    const quotaStore = createMemoryStore();
    await complete(request(), { quotaStore });
    await complete(request({ flow: 'other-flow' }), { quotaStore });
    const error = await complete(request(), { quotaStore }).catch((e) => e);
    expect(error.code).toBe(AI_ERROR_CODES.QUOTA);
    expect(error.retryAfterSeconds).toBeGreaterThan(0);
  });

  it('fails closed (upstream) when the quota store errors', async () => {
    const quotaStore = {
      consume: async () => {
        throw new Error('storage down');
      },
    };
    await expect(complete(request(), { quotaStore })).rejects.toMatchObject({
      code: 'upstream',
    });
  });

  it.each([
    ['deployed test', 'test'],
    ['PROD', 'prod'],
    ['an unknown environment', undefined],
  ])(
    'is disabled in %s when AI_QUOTA_STORAGE is not set',
    async (label, environment) => {
      if (environment) process.env.ENVIRONMENT = environment;
      await expect(complete(request())).rejects.toMatchObject({
        code: 'disabled',
      });
    }
  );

  it('uses an in-memory store in local dev when AI_QUOTA_STORAGE is not set', async () => {
    process.env.ENVIRONMENT = 'dev';
    await expect(complete(request())).resolves.toMatchObject({
      upstream: 'mock',
    });
  });
});

describe('logging', () => {
  it('logs metadata only, never prompt or reply text', async () => {
    registerMockResponder('sentinel-flow', () => SECRET_REPLY);
    const logger = makeLogger();
    await call(request({ flow: 'sentinel-flow' }), { logger });
    process.env.AI_UPSTREAM = 'azure'; // refused: not dev/test
    await call(request(), { logger }).catch(() => {});

    expect(logger.lines).toHaveLength(2);
    const ok = JSON.parse(logger.lines[0]);
    expect(ok).toMatchObject({
      fn: 'ai-gateway',
      flow: 'sentinel-flow',
      upstream: 'mock',
      outcome: 'ok',
    });
    expect(ok).toHaveProperty('latencyMs');
    expect(ok).toHaveProperty('promptTokens');
    expect(JSON.parse(logger.lines[1]).outcome).toBe('disabled');
    for (const line of logger.lines) {
      expect(line).not.toContain(SECRET_PROMPT);
      expect(line).not.toContain(SECRET_REPLY);
    }
  });

  it('does not put upstream error bodies (which can echo the prompt) in the error', async () => {
    process.env.AI_UPSTREAM = 'azure';
    process.env.ENVIRONMENT = 'dev';
    process.env.AI_AZURE_ENDPOINT = 'https://example.services.ai.azure.com';
    process.env.AI_AZURE_KEY = 'k';
    process.env.AI_AZURE_DEPLOYMENT = 'phi-4';
    const fetchImpl = async () =>
      jsonResponse(
        { error: { message: `bad request near ${SECRET_PROMPT}` } },
        400
      );
    const error = await call(request(), { fetchImpl }).catch((e) => e);
    expect(error.code).toBe('upstream');
    expect(error.message).not.toContain(SECRET_PROMPT);
  });
});
