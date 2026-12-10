'use strict';

// Drives the function with a stubbed https module: no network, no Graph.
jest.mock('https');
const https = require('https');
const { EventEmitter } = require('events');

let nextIp = 1;

function stubGraph(handlers) {
  const calls = [];
  https.request.mockImplementation((options, cb) => {
    const req = new EventEmitter();
    let body = '';
    req.write = (chunk) => (body += chunk);
    req.setTimeout = () => {};
    req.destroy = () => {};
    req.end = () => {
      calls.push({ method: options.method, path: options.path, body });
      const handler = handlers.find((h) => h.match(options, body));
      const reply = handler ? handler.reply : { status: 200, json: {} };
      const res = new EventEmitter();
      res.statusCode = reply.status;
      cb(res);
      res.emit('data', JSON.stringify(reply.json));
      res.emit('end');
    };
    return req;
  });
  return calls;
}

const token = {
  match: (o) => o.hostname === 'login.microsoftonline.com',
  reply: { status: 200, json: { access_token: 't' } },
};
const lookup = (items, status = 200) => ({
  match: (o) => o.method === 'GET',
  reply: { status, json: { value: items } },
});
const patch = (status = 200) => ({
  match: (o) => o.method === 'PATCH',
  reply: { status, json: {} },
});
const create = {
  match: (o) => o.method === 'POST' && o.hostname === 'graph.microsoft.com',
  reply: { status: 201, json: { id: '99' } },
};

function run(email) {
  const fn = require('./index');
  const context = {
    log: Object.assign(jest.fn(), { error: jest.fn(), warn: jest.fn() }),
  };
  // A fresh IP per call keeps the per-IP rate limit out of the way.
  const req = {
    method: 'POST',
    headers: { 'x-forwarded-for': `203.0.113.${nextIp++}` },
    body: { email },
  };
  return fn(context, req).then(() => ({ res: context.res, context }));
}

beforeEach(() => {
  jest.resetAllMocks();
  delete process.env.RECAPTCHA_SECRET_KEY;
  Object.assign(process.env, {
    ENTRAID_SP_TENANT_ID: 'tenant',
    ENTRAID_SP_APP_REGISTRATION_CLIENT_ID: 'client',
    ENTRAID_SP_CLIENT_SECRET: 'secret',
    SHAREPOINT_SITE_ID: 'site',
    SHAREPOINT_LIST_ID: 'list',
    SHAREPOINT_EMAIL_FIELD: 'Title',
    SHAREPOINT_PLATFORM_FIELD: 'field_1',
    SHAREPOINT_TIMESTAMP_FIELD: 'Timestamp',
  });
});

test('creates a row for a new email', async () => {
  const calls = stubGraph([token, lookup([]), create]);

  const { res } = await run('new@example.com');

  expect(res.status).toBe(200);
  expect(
    calls.some((c) => c.method === 'POST' && c.path.includes('/items'))
  ).toBe(true);
  expect(calls.some((c) => c.method === 'PATCH')).toBe(false);
});

test('reactivates a returning subscriber instead of adding a second row', async () => {
  const calls = stubGraph([
    token,
    lookup([{ id: '7', fields: { Status: 'Unsubscribed' } }]),
    patch(),
  ]);

  const { res, context } = await run('back@example.com');

  expect(res.status).toBe(200);
  const sent = calls.find((c) => c.method === 'PATCH');
  expect(sent.path).toBe('/v1.0/sites/site/lists/list/items/7/fields');
  expect(JSON.parse(sent.body)).toEqual({ Status: null, UnsubscribedAt: null });
  expect(
    calls.some((c) => c.method === 'POST' && c.path.includes('/items'))
  ).toBe(false);
  expect(context.log.mock.calls.some((c) => /reactivated/.test(c[0]))).toBe(
    true
  );
});

test('reactivates a hand-typed lowercase "unsubscribed" row and several duplicates', async () => {
  const calls = stubGraph([
    token,
    lookup([
      { id: '1', fields: { Status: 'unsubscribed' } },
      { id: '2', fields: {} },
      { id: '3', fields: { Status: 'Unsubscribed' } },
    ]),
    patch(),
  ]);

  const { res } = await run('dupes@example.com');

  expect(res.status).toBe(200);
  const patched = calls
    .filter((c) => c.method === 'PATCH')
    .map((c) => c.path.split('/items/')[1].split('/')[0]);
  expect(patched).toEqual(['1', '3']);
});

test('does nothing when the reader is already subscribed', async () => {
  const calls = stubGraph([token, lookup([{ id: '7', fields: {} }])]);

  const { res } = await run('here@example.com');

  expect(res.status).toBe(200);
  expect(calls.some((c) => c.method === 'PATCH')).toBe(false);
  expect(
    calls.some((c) => c.method === 'POST' && c.path.includes('/items'))
  ).toBe(false);
});

test('answers 500 when reactivating the row fails', async () => {
  stubGraph([
    token,
    lookup([{ id: '7', fields: { Status: 'Unsubscribed' } }]),
    patch(400),
  ]);

  const { res } = await run('back@example.com');

  expect(res.status).toBe(500);
});
