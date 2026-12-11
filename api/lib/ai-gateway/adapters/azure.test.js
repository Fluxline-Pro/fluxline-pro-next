'use strict';

const azure = require('./azure');
const { jsonResponse, clearAiEnv } = require('../testUtils');

const REQUEST = {
  flow: 'test-flow',
  system: 'Be brief.',
  messages: [{ role: 'user', content: 'Hello' }],
  maxTokens: 100,
};

function configure(environment = 'test') {
  if (environment) process.env.ENVIRONMENT = environment;
  process.env.AI_AZURE_ENDPOINT = 'https://example.services.ai.azure.com';
  process.env.AI_AZURE_KEY = 'test-key';
  process.env.AI_AZURE_DEPLOYMENT = 'phi-4';
}

const ok = (content = 'Hi there.', extra = {}) =>
  jsonResponse({
    choices: [
      { message: { role: 'assistant', content }, finish_reason: 'stop' },
    ],
    usage: { prompt_tokens: 12, completion_tokens: 3, total_tokens: 15 },
    ...extra,
  });

const run = (fetchImpl) =>
  azure.complete(REQUEST, { signal: undefined, fetchImpl });

beforeEach(clearAiEnv);
afterAll(clearAiEnv);

describe('PROD refusal (fail closed)', () => {
  it.each([
    ['ENVIRONMENT=prod', { ENVIRONMENT: 'prod' }],
    ['ENVIRONMENT=production', { ENVIRONMENT: 'production' }],
    ['no environment set', {}],
    ['a misspelt environment', { ENVIRONMENT: 'tset' }],
    [
      'dev on one variable but prod on the other',
      { ENVIRONMENT: 'test', NEXT_PUBLIC_ENVIRONMENT: 'prod' },
    ],
  ])('refuses with %s and makes no request', async (label, env) => {
    configure(null);
    Object.assign(process.env, env);
    const fetchImpl = jest.fn();
    await expect(run(fetchImpl)).rejects.toMatchObject({ code: 'disabled' });
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it.each(['dev', 'test', 'TEST', 'development'])(
    'runs when ENVIRONMENT=%s',
    async (value) => {
      configure(value);
      await expect(run(jest.fn(async () => ok()))).resolves.toMatchObject({
        text: 'Hi there.',
      });
    }
  );

  it('is disabled when a setting is missing or not https', async () => {
    configure();
    process.env.AI_AZURE_ENDPOINT = 'http://example.services.ai.azure.com';
    await expect(run(jest.fn())).rejects.toMatchObject({ code: 'disabled' });
  });
});

describe('request', () => {
  it('posts a text-only chat completion to the v1 route with the api-key header', async () => {
    configure();
    const fetchImpl = jest.fn(async () => ok());
    const result = await run(fetchImpl);

    const [url, init] = fetchImpl.mock.calls[0];
    expect(url).toBe(
      'https://example.services.ai.azure.com/openai/v1/chat/completions'
    );
    expect(init.method).toBe('POST');
    expect(init.headers['api-key']).toBe('test-key');
    const body = JSON.parse(init.body);
    expect(body).toEqual({
      model: 'phi-4',
      messages: [
        { role: 'system', content: 'Be brief.' },
        { role: 'user', content: 'Hello' },
      ],
      max_completion_tokens: 100,
      temperature: 0.2,
    });
    expect(body).not.toHaveProperty('tools');
    expect(body).not.toHaveProperty('response_format');
    expect(result).toEqual({
      text: 'Hi there.',
      finishReason: 'stop',
      usage: { promptTokens: 12, completionTokens: 3, totalTokens: 15 },
    });
  });

  it.each([
    [
      'https://r.services.ai.azure.com',
      'https://r.services.ai.azure.com/openai/v1/chat/completions',
    ],
    [
      'https://r.services.ai.azure.com/',
      'https://r.services.ai.azure.com/openai/v1/chat/completions',
    ],
    [
      'https://r.openai.azure.com/openai/v1/',
      'https://r.openai.azure.com/openai/v1/chat/completions',
    ],
  ])('builds the chat URL from %s', (endpoint, expected) => {
    expect(azure.chatCompletionsUrl(endpoint)).toBe(expected);
  });
});

describe('error mapping', () => {
  beforeEach(() => configure());

  it('maps 429 to quota with Retry-After', async () => {
    const error = await run(async () =>
      jsonResponse({}, 429, { 'Retry-After': '7' })
    ).catch((e) => e);
    expect(error).toMatchObject({ code: 'quota', retryAfterSeconds: 7 });
  });

  it.each([
    [
      'flat',
      {
        status: 400,
        code: 'content_filter',
        message: 'The response was filtered',
      },
    ],
    [
      'nested',
      {
        error: { code: 'content_filter', message: 'The response was filtered' },
      },
    ],
  ])('maps a %s content-filter 400 to refused', async (label, body) => {
    await expect(
      run(async () => jsonResponse(body, 400))
    ).rejects.toMatchObject({ code: 'refused' });
  });

  it('maps a filtered completion to refused', async () => {
    const response = jsonResponse({
      choices: [{ message: { content: '' }, finish_reason: 'content_filter' }],
    });
    await expect(run(async () => response)).rejects.toMatchObject({
      code: 'refused',
    });
  });

  it.each([401, 404, 500, 503])('maps HTTP %s to upstream', async (status) => {
    await expect(
      run(async () => jsonResponse({}, status))
    ).rejects.toMatchObject({ code: 'upstream' });
  });

  it('maps a network failure and an unexpected shape to upstream', async () => {
    await expect(
      run(async () => {
        throw new TypeError('fetch failed');
      })
    ).rejects.toMatchObject({ code: 'upstream' });
    await expect(
      run(async () => jsonResponse({ choices: [] }))
    ).rejects.toMatchObject({ code: 'upstream' });
  });
});
