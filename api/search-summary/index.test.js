'use strict';

/**
 * search-summary Azure Function on the AI gateway. Network is stubbed: fetch
 * serves a small index and, where configured, an upstream.
 */

const handler = require('./index');
const { resetIndexCache } = require('./summary');
const { resetQuotaState } = require('../lib/ai-quota');
const { clearAiEnv, jsonResponse } = require('../lib/ai-gateway/testUtils');

const INDEX_URL = 'https://www.fluxline.pro/search/ecosystem-index.json';
const AZURE_URL =
  'https://example.services.ai.azure.com/openai/v1/chat/completions';
const ALLOWED_ORIGIN = 'https://www.fluxline.pro';
const QUERY = 'what is the window of choice';
const SESSION = '2f1c5a0e-6b1d-4c8e-9a4f-0d3b7e2c1a90';

const INDEX = {
  contractVersion: 2,
  environment: 'test',
  generatedAt: '2026-12-10T12:00:00Z',
  sites: [],
  documents: [
    {
      id: 'fluxline:page:window-of-choice',
      site: 'fluxline',
      title: 'Window of Choice',
      excerpt: 'The space between a trigger and your response.',
      body: 'The range of choices you can see. It widens with presence. It narrows under stress.',
    },
    {
      id: 'cms:lesson:window-of-choice',
      site: 'cms',
      title: 'Window of Choice',
      excerpt: 'A lesson on keeping the window wide.',
      body: '',
    },
  ],
};
const IDS = INDEX.documents.map((doc) => doc.id);

const ENV_KEYS = [
  'SEARCH_SUMMARY_ENABLED',
  'SEARCH_INDEX_URL',
  'SITE_URL',
  'CORS_ALLOWED_ORIGINS',
];

/** Stub fetch: the index URL serves `index`; the Azure URL calls `azure`. */
function stubFetch({ index = INDEX, indexStatus = 200, azure } = {}) {
  global.fetch = jest.fn(async (url, init) => {
    if (url === AZURE_URL && azure) return azure(JSON.parse(init.body), init);
    if (url.endsWith('/search/ecosystem-index.json'))
      return jsonResponse(index, indexStatus);
    throw new Error(`unexpected fetch ${url}`);
  });
  return global.fetch;
}

function useAzure(azure) {
  process.env.AI_UPSTREAM = 'azure';
  process.env.AI_AZURE_ENDPOINT = 'https://example.services.ai.azure.com';
  process.env.AI_AZURE_KEY = 'test-key';
  process.env.AI_AZURE_DEPLOYMENT = 'phi-4';
  return stubFetch({ azure });
}

function makeContext() {
  const logs = [];
  const log = (...args) => logs.push(args.join(' '));
  log.warn = log;
  log.error = log;
  return { log, res: null, logs };
}

let ipCounter = 0;
function post(body, { origin = ALLOWED_ORIGIN, xff } = {}) {
  ipCounter += 1;
  return {
    method: 'POST',
    headers: {
      ...(origin ? { origin } : {}),
      'x-forwarded-for': xff ?? `198.51.100.${ipCounter}`,
    },
    body,
  };
}

async function call(req) {
  const context = makeContext();
  await handler(context, req);
  const { status, headers, body } = context.res;
  return {
    status,
    headers,
    json: body ? JSON.parse(body) : null,
    logs: context.logs,
  };
}

const completion = (content) =>
  jsonResponse({
    choices: [{ message: { content }, finish_reason: 'stop' }],
    usage: { prompt_tokens: 100, completion_tokens: 20, total_tokens: 120 },
  });

beforeEach(() => {
  clearAiEnv();
  for (const key of ENV_KEYS) delete process.env[key];
  process.env.ENVIRONMENT = 'dev'; // local dev: in-memory quota store and salt
  process.env.SEARCH_SUMMARY_ENABLED = 'true';
  process.env.SEARCH_INDEX_URL = INDEX_URL;
  resetIndexCache();
  resetQuotaState();
  stubFetch();
});

afterAll(() => {
  clearAiEnv();
  for (const key of ENV_KEYS) delete process.env[key];
});

describe('request handling', () => {
  it('answers CORS preflight', async () => {
    const context = makeContext();
    await handler(context, {
      method: 'OPTIONS',
      headers: { origin: ALLOWED_ORIGIN },
    });
    expect(context.res.status).toBe(204);
  });

  it('rejects methods other than POST', async () => {
    expect(
      (await call({ method: 'GET', headers: { origin: ALLOWED_ORIGIN } }))
        .status
    ).toBe(405);
  });

  it('refuses a foreign origin and, since R-02, a missing one, before any work', async () => {
    expect(
      (
        await call(
          post({ query: QUERY, ids: IDS }, { origin: 'https://evil.example' })
        )
      ).status
    ).toBe(403);
    expect(
      (await call(post({ query: QUERY, ids: IDS }, { origin: null }))).status
    ).toBe(403);
    expect(global.fetch).not.toHaveBeenCalled();
  });

  it('accepts a JSON string body and answers no-store JSON', async () => {
    const res = await call(post(JSON.stringify({ query: QUERY, ids: IDS })));
    expect(res.status).toBe(200);
    expect(res.headers['Cache-Control']).toBe('no-store');
    expect(res.headers['Content-Type']).toBe('application/json');
  });

  it('rejects an invalid body, including any content sent by the browser', async () => {
    expect(
      (await call(post({ query: QUERY, ids: IDS, sources: ['x'] }))).status
    ).toBe(400);
    expect((await call(post('not json'))).status).toBe(400);
  });
});

describe('feature flag', () => {
  it.each([undefined, 'false', '1', 'yes'])(
    'is off unless SEARCH_SUMMARY_ENABLED=true (%s)',
    async (value) => {
      if (value === undefined) delete process.env.SEARCH_SUMMARY_ENABLED;
      else process.env.SEARCH_SUMMARY_ENABLED = value;
      const res = await call(post({ query: QUERY, ids: IDS }));
      expect(res.status).toBe(204);
      expect(global.fetch).not.toHaveBeenCalled();
    }
  );
});

describe('summaries through the gateway', () => {
  it('returns a cited mock summary by default', async () => {
    const res = await call(post({ query: QUERY, ids: IDS }));
    expect(res.status).toBe(200);
    expect(res.json).toEqual({
      summary:
        'The space between a trigger and your response [1]. A lesson on keeping the window wide [2].',
      citations: IDS,
      mode: 'mock',
    });
  });

  it('builds the prompt from the index, never from the client (FR-17), and scrubs PII', async () => {
    const fetchImpl = useAzure(() =>
      completion('Window of Choice is the space before a response [1].')
    );
    const res = await call(
      post({
        query: 'window of choice, call 555-1234',
        ids: IDS,
        sessionId: SESSION,
      })
    );

    expect(res.status).toBe(200);
    expect(res.json).toEqual({
      summary: 'Window of Choice is the space before a response [1].',
      citations: [IDS[0]],
      mode: 'upstream',
    });
    const azureCall = fetchImpl.mock.calls.find(([url]) => url === AZURE_URL);
    const sent = azureCall[1].body;
    expect(sent).toContain('The range of choices you can see.');
    expect(sent).toContain('[removed]');
    expect(sent).not.toContain('555-1234');
    expect(sent).not.toContain(SESSION);
    expect(sent).not.toMatch(/198\.51\.100/);
  });

  it('applies the output checks to upstream text', async () => {
    useAzure(() =>
      completion('See https://evil.example [7]. A [1]. B [2]. C [1]. D [2].')
    );
    const res = await call(post({ query: QUERY, ids: IDS }));
    expect(res.json.summary).toBe('See. A [1]. B [2].');
  });

  it.each([
    [
      'refused',
      () => jsonResponse({ error: { code: 'content_filter' } }, 400),
      503,
      'refused',
    ],
    ['upstream', () => jsonResponse({}, 500), 503, 'upstream'],
    [
      'upstream quota',
      () => jsonResponse({}, 429, { 'retry-after': '9' }),
      429,
      'quota',
    ],
    ['unusable', () => completion('https://only.example'), 503, 'unusable'],
  ])(
    'maps a %s failure to %s without the raw upstream message',
    async (label, azure, status, code) => {
      useAzure(azure);
      const res = await call(post({ query: QUERY, ids: IDS }));
      expect(res.status).toBe(status);
      expect(res.json.code).toBe(code);
      expect(Object.keys(res.json).sort()).toEqual([
        'code',
        'error',
        'requestId',
      ]);
    }
  );

  it('refuses the azure upstream outside dev and test', async () => {
    useAzure(() => completion('A [1].'));
    process.env.ENVIRONMENT = 'prod';
    process.env.AI_QUOTA_STORAGE = ''; // PROD has no store yet either: fails closed first
    const res = await call(post({ query: QUERY, ids: IDS }));
    expect(res.status).toBe(503);
    expect(global.fetch.mock.calls.some(([url]) => url === AZURE_URL)).toBe(
      false
    );
  });
});

describe('search index', () => {
  it('falls back to SITE_URL when SEARCH_INDEX_URL is unset', async () => {
    delete process.env.SEARCH_INDEX_URL;
    process.env.SITE_URL = 'https://www.fluxline.pro/';
    expect((await call(post({ query: QUERY, ids: IDS }))).status).toBe(200);
    expect(global.fetch).toHaveBeenCalledWith(INDEX_URL, expect.anything());
  });

  it('returns 503 when no index is configured or it cannot be loaded', async () => {
    delete process.env.SEARCH_INDEX_URL;
    expect((await call(post({ query: QUERY, ids: IDS }))).status).toBe(503);
    process.env.SEARCH_INDEX_URL = INDEX_URL;
    stubFetch({ indexStatus: 500 });
    expect((await call(post({ query: QUERY, ids: IDS }))).status).toBe(503);
  });

  it('returns 204 when none of the ids are in the index, without charging quota', async () => {
    process.env.AI_QUOTA_IP_DAILY = '1';
    const xff = '203.0.113.50';
    expect(
      (await call(post({ query: QUERY, ids: ['fluxline:page:nope'] }, { xff })))
        .status
    ).toBe(204);
    expect((await call(post({ query: QUERY, ids: IDS }, { xff }))).status).toBe(
      200
    );
  });
});

describe('quota (R-02)', () => {
  it('limits per IP even when the client rotates X-Forwarded-For', async () => {
    process.env.AI_QUOTA_IP_DAILY = '2';
    const statuses = [];
    for (let i = 0; i < 4; i += 1) {
      const res = await call(
        post({ query: QUERY, ids: IDS }, { xff: `10.9.8.${i}, 203.0.113.7` })
      );
      statuses.push(res.status);
      if (res.status === 429)
        expect(Number(res.headers['Retry-After'])).toBeGreaterThan(0);
    }
    expect(statuses).toEqual([200, 200, 429, 429]);
  });

  it('limits turns per session across IPs', async () => {
    process.env.AI_QUOTA_SESSION_TURNS = '1';
    expect(
      (await call(post({ query: QUERY, ids: IDS, sessionId: SESSION }))).status
    ).toBe(200);
    expect(
      (await call(post({ query: QUERY, ids: IDS, sessionId: SESSION }))).status
    ).toBe(429);
  });

  it('allows one request in flight per session and releases it afterwards', async () => {
    let answer;
    let calls = 0;
    useAzure(() => {
      calls += 1;
      return calls === 1
        ? new Promise((resolve) => {
            answer = resolve;
          })
        : completion('B [1].');
    });
    const first = call(post({ query: QUERY, ids: IDS, sessionId: SESSION }));
    await new Promise((resolve) => setTimeout(resolve, 10));
    const second = await call(
      post({ query: QUERY, ids: IDS, sessionId: SESSION })
    );
    expect(second.status).toBe(429);
    answer(completion('A [1].'));
    expect((await first).status).toBe(200);
    expect(
      (await call(post({ query: QUERY, ids: IDS, sessionId: SESSION }))).status
    ).toBe(200);
  });

  it('releases the session after a gateway failure', async () => {
    useAzure(() => jsonResponse({}, 500));
    expect(
      (await call(post({ query: QUERY, ids: IDS, sessionId: SESSION }))).status
    ).toBe(503);
    expect(
      (await call(post({ query: QUERY, ids: IDS, sessionId: SESSION }))).status
    ).toBe(503);
  });

  it('fails closed in deployed test when no quota storage is configured', async () => {
    process.env.ENVIRONMENT = 'test';
    process.env.AI_QUOTA_IP_SALT = 'salt';
    const res = await call(post({ query: QUERY, ids: IDS }));
    expect(res.status).toBe(503);
    expect(res.json.code).toBe('disabled');
  });
});

describe('untyped failures', () => {
  it('cites nothing for nested citation markers in model text', async () => {
    useAzure(() => completion('Answer [[9]7].'));
    const res = await call(post({ query: QUERY, ids: IDS }));
    expect(res.status).toBe(200);
    expect(res.json.citations).toEqual([]);
  });

  it('answers 503 without the message when the quota store throws', async () => {
    let isolated;
    jest.isolateModules(() => {
      jest.doMock('../lib/ai-quota', () => ({
        admitTurn: async () => {
          throw new Error('connect ECONNREFUSED storage-secret-host');
        },
      }));
      isolated = require('./index');
    });
    const context = makeContext();
    await isolated(context, post({ query: QUERY, ids: IDS }));
    expect(context.res.status).toBe(503);
    expect(context.res.body).not.toContain('storage-secret-host');
    expect(context.logs.join('\n')).not.toContain('storage-secret-host');
    jest.dontMock('../lib/ai-quota');
  });
});

describe('request budget', () => {
  /** The handler with a stubbed admitTurn (fresh module graph). */
  function withAdmit(admitTurn) {
    let isolated;
    jest.isolateModules(() => {
      jest.doMock('../lib/ai-quota', () => ({ admitTurn }));
      isolated = require('./index');
    });
    jest.dontMock('../lib/ai-quota');
    return isolated;
  }

  it('answers 503 after 6 s when the quota store never answers, and releases a late lock', async () => {
    jest.useFakeTimers();
    let admit;
    const release = jest.fn(async () => {});
    const handlerWithSlowStore = withAdmit(
      () =>
        new Promise((resolve) => {
          admit = resolve;
        })
    );
    const context = makeContext();
    const pending = handlerWithSlowStore(
      context,
      post({ query: QUERY, ids: IDS })
    );
    await jest.advanceTimersByTimeAsync(6000);
    await pending;
    expect(context.res.status).toBe(503);
    expect(JSON.parse(context.res.body).code).toBe('timeout');
    admit(release);
    await jest.advanceTimersByTimeAsync(0);
    expect(release).toHaveBeenCalledTimes(1);
    jest.useRealTimers();
  });

  it('answers 503 without calling the model when under 3 s of budget is left', async () => {
    let clock = 1_000_000;
    const nowSpy = jest.spyOn(Date, 'now').mockImplementation(() => clock);
    const release = jest.fn(async () => {});
    const handlerLate = withAdmit(async () => {
      clock += 38_000; // a slow quota store used up the budget
      return release;
    });
    const fetchImpl = useAzure(() => completion('A [1].'));
    const context = makeContext();
    await handlerLate(context, post({ query: QUERY, ids: IDS }));
    nowSpy.mockRestore();
    expect(context.res.status).toBe(503);
    expect(fetchImpl.mock.calls.some(([url]) => url === AZURE_URL)).toBe(false);
    expect(release).toHaveBeenCalledTimes(1);
  });
});

describe('logging (NFR-7)', () => {
  it('logs metadata only: never the query, ids, session, IP or summary', async () => {
    const res = await call(
      post(
        { query: 'window of choice SENTINEL', ids: IDS, sessionId: SESSION },
        { xff: '203.0.113.77' }
      )
    );
    expect(res.status).toBe(200);
    const all = res.logs.join('\n');
    for (const secret of [
      'SENTINEL',
      IDS[0],
      SESSION,
      '203.0.113.77',
      'trigger and your response',
    ]) {
      expect(all).not.toContain(secret);
    }
    const line = JSON.parse(res.logs[res.logs.length - 1]);
    expect(line).toMatchObject({
      fn: 'search-summary',
      status: 200,
      mode: 'mock',
      sources: 2,
    });
  });
});
