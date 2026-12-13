'use strict';

const wynet = require('./wynet');
const {
  getWynetToken,
  clearWynetToken,
  EXPIRY_MARGIN_MS,
} = require('./wynetToken');
const fixture = require('./__fixtures__/wynet-execute.json');
const { jsonResponse, clearAiEnv } = require('../testUtils');

const TOKEN_URL = 'https://login.example.test/oauth2/v2.0/token';
const BASE = 'https://wynet.example.test';
const REQUEST = {
  flow: 'fluxline-search-summary',
  system: 'Be brief.',
  messages: [{ role: 'user', content: 'Hello' }],
  maxTokens: 300,
};

function configure() {
  process.env.AI_WYNET_BASE = `${BASE}/`;
  process.env.AI_WYNET_TOKEN_URL = TOKEN_URL;
  process.env.AI_WYNET_CLIENT_ID = 'client-id';
  process.env.AI_WYNET_CLIENT_SECRET = 'client-secret';
  process.env.AI_WYNET_SCOPE = 'api://wynet/.default';
}

/** Token endpoint issues tok-1, tok-2, …; execute answers with `execute(init, n)`. */
function stubFetch({
  expiresIn = 3600,
  execute = () => jsonResponse(fixture.completed),
} = {}) {
  let tokens = 0;
  let executions = 0;
  const fetchImpl = jest.fn(async (url, init) => {
    if (url === TOKEN_URL) {
      tokens += 1;
      return jsonResponse({
        access_token: `tok-${tokens}`,
        token_type: 'Bearer',
        expires_in: expiresIn,
      });
    }
    executions += 1;
    return execute(init, executions);
  });
  fetchImpl.tokenCalls = () =>
    fetchImpl.mock.calls.filter(([url]) => url === TOKEN_URL).length;
  return fetchImpl;
}

beforeEach(() => {
  clearAiEnv();
  clearWynetToken();
  configure();
});
afterAll(clearAiEnv);

describe('provisional response mapping (fixture)', () => {
  it('maps a completed execution', () => {
    expect(wynet.mapWynetResponse(fixture.completed)).toEqual({
      text: fixture.completed.output.text,
      finishReason: 'stop',
      usage: { promptTokens: 220, completionTokens: 18, totalTokens: 238 },
    });
  });

  it('maps a blocked execution to refused', () => {
    expect(() => wynet.mapWynetResponse(fixture.blocked)).toThrow(
      expect.objectContaining({ code: 'refused' })
    );
  });

  it.each([
    null,
    {},
    { outcome: 'completed' },
    { outcome: 'pending', output: { text: 'x' } },
  ])('treats %j as an upstream error', (body) => {
    expect(() => wynet.mapWynetResponse(body)).toThrow(
      expect.objectContaining({ code: 'upstream' })
    );
  });
});

describe('flow execution', () => {
  it('posts to /v1/flows/{flow}/execute with a client-credentials bearer', async () => {
    const fetchImpl = stubFetch();
    const result = await wynet.complete(REQUEST, { fetchImpl, now: Date.now });

    const [tokenUrl, tokenInit] = fetchImpl.mock.calls[0];
    expect(tokenUrl).toBe(TOKEN_URL);
    expect(Object.fromEntries(new URLSearchParams(tokenInit.body))).toEqual({
      grant_type: 'client_credentials',
      client_id: 'client-id',
      client_secret: 'client-secret',
      scope: 'api://wynet/.default',
    });

    const [url, init] = fetchImpl.mock.calls[1];
    expect(url).toBe(`${BASE}/v1/flows/fluxline-search-summary/execute`);
    expect(init.headers.Authorization).toBe('Bearer tok-1');
    const body = JSON.parse(init.body);
    expect(body).toEqual({
      input: {
        system: 'Be brief.',
        messages: [{ role: 'user', content: 'Hello' }],
      },
      parameters: { maxTokens: 300 },
    });
    expect(result.text).toBe(fixture.completed.output.text);
  });

  it('fetches a new token once after a 401', async () => {
    const fetchImpl = stubFetch({
      execute: (init, n) =>
        n === 1 ? jsonResponse({}, 401) : jsonResponse(fixture.completed),
    });
    await expect(
      wynet.complete(REQUEST, { fetchImpl, now: Date.now })
    ).resolves.toMatchObject({ finishReason: 'stop' });
    expect(fetchImpl.tokenCalls()).toBe(2);
    expect(fetchImpl.mock.calls[3][1].headers.Authorization).toBe(
      'Bearer tok-2'
    );
  });

  it('maps 429 to quota and other statuses to upstream', async () => {
    let fetchImpl = stubFetch({
      execute: () => jsonResponse({}, 429, { 'retry-after': '30' }),
    });
    await expect(
      wynet.complete(REQUEST, { fetchImpl, now: Date.now })
    ).rejects.toMatchObject({
      code: 'quota',
      retryAfterSeconds: 30,
    });
    fetchImpl = stubFetch({ execute: () => jsonResponse({}, 502) });
    await expect(
      wynet.complete(REQUEST, { fetchImpl, now: Date.now })
    ).rejects.toMatchObject({ code: 'upstream' });
  });

  it('is disabled when settings are missing', async () => {
    delete process.env.AI_WYNET_BASE;
    await expect(
      wynet.complete(REQUEST, { fetchImpl: jest.fn(), now: Date.now })
    ).rejects.toMatchObject({
      code: 'disabled',
    });
    configure();
    delete process.env.AI_WYNET_CLIENT_SECRET;
    await expect(
      wynet.complete(REQUEST, { fetchImpl: jest.fn(), now: Date.now })
    ).rejects.toMatchObject({
      code: 'disabled',
    });
  });
});

describe('token caching', () => {
  it('shares one refresh between concurrent 401s', async () => {
    const fetchImpl = stubFetch({
      execute: (init) =>
        init.headers.Authorization === 'Bearer tok-1'
          ? jsonResponse({}, 401)
          : jsonResponse(fixture.completed),
    });
    await getWynetToken({ fetchImpl }); // tok-1 cached
    const results = await Promise.all(
      [1, 2, 3].map(() => wynet.complete(REQUEST, { fetchImpl, now: Date.now }))
    );
    expect(results.every((r) => r.finishReason === 'stop')).toBe(true);
    expect(fetchImpl.tokenCalls()).toBe(2);
  });

  it('does not start a token request for a caller already past its deadline', async () => {
    const fetchImpl = stubFetch();
    const controller = new AbortController();
    controller.abort();
    await expect(
      getWynetToken({ fetchImpl, signal: controller.signal })
    ).rejects.toMatchObject({ code: 'timeout' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it('reuses the token until shortly before it expires', async () => {
    let clock = 1_000_000;
    const now = () => clock;
    const fetchImpl = stubFetch({ expiresIn: 3600 });

    expect(await getWynetToken({ fetchImpl, now })).toBe('tok-1');
    clock += 3600_000 - EXPIRY_MARGIN_MS - 1;
    expect(await getWynetToken({ fetchImpl, now })).toBe('tok-1');
    clock += 2;
    expect(await getWynetToken({ fetchImpl, now })).toBe('tok-2');
    expect(fetchImpl.tokenCalls()).toBe(2);
  });

  it('shares one token request between concurrent callers', async () => {
    const fetchImpl = stubFetch();
    const tokens = await Promise.all(
      [1, 2, 3].map(() => getWynetToken({ fetchImpl }))
    );
    expect(tokens).toEqual(['tok-1', 'tok-1', 'tok-1']);
    expect(fetchImpl.tokenCalls()).toBe(1);
  });

  it("does not fail other callers when one caller's deadline aborts", async () => {
    let answer;
    const fetchImpl = jest.fn(
      () =>
        new Promise((resolve) => {
          answer = resolve;
        })
    );
    const aborted = new AbortController();

    const first = getWynetToken({ fetchImpl, signal: aborted.signal });
    const second = getWynetToken({
      fetchImpl,
      signal: new AbortController().signal,
    });
    aborted.abort();
    await expect(first).rejects.toMatchObject({ code: 'timeout' });

    answer(jsonResponse({ access_token: 'tok-shared', expires_in: 3600 }));
    await expect(second).resolves.toBe('tok-shared');
    expect(fetchImpl).toHaveBeenCalledTimes(1);
  });

  it('does not cache a failed token request', async () => {
    let calls = 0;
    const fetchImpl = jest.fn(async () => {
      calls += 1;
      return calls === 1
        ? jsonResponse({ error: 'invalid_client' }, 401)
        : jsonResponse({ access_token: 'tok-ok', expires_in: 60 * 60 });
    });
    await expect(getWynetToken({ fetchImpl })).rejects.toMatchObject({
      code: 'upstream',
    });
    await expect(getWynetToken({ fetchImpl })).resolves.toBe('tok-ok');
  });
});
