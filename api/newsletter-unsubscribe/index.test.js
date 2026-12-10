'use strict';

// Drives the function with a stubbed https module: no network, no Graph.
jest.mock('https');
const https = require('https');
const { EventEmitter } = require('events');

function stubGraph(handlers) {
  const calls = [];
  https.request.mockImplementation((options, cb) => {
    const req = new EventEmitter();
    let body = '';
    req.write = (chunk) => (body += chunk);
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

function run(email) {
  const fn = require('./index');
  const log = Object.assign(jest.fn(), { error: jest.fn(), warn: jest.fn() });
  const context = { log };
  return fn(context, { method: 'POST', body: { email } }).then(
    () => context.res
  );
}

beforeEach(() => {
  jest.resetAllMocks();
  Object.assign(process.env, {
    ENTRAID_SP_TENANT_ID: 'tenant',
    ENTRAID_SP_APP_REGISTRATION_CLIENT_ID: 'client',
    ENTRAID_SP_CLIENT_SECRET: 'secret',
    SHAREPOINT_SITE_ID: 'site',
    SHAREPOINT_LIST_ID: 'list',
    SHAREPOINT_EMAIL_FIELD: 'Title',
  });
});

test('marks the row Unsubscribed with a timestamp and never deletes it', async () => {
  const calls = stubGraph([
    token,
    {
      match: (o) => o.method === 'GET',
      reply: { status: 200, json: { value: [{ id: '7', fields: {} }] } },
    },
    { match: (o) => o.method === 'PATCH', reply: { status: 200, json: {} } },
  ]);

  const res = await run('a@example.com');

  expect(res.status).toBe(200);
  expect(calls.some((c) => c.method === 'DELETE')).toBe(false);
  const patch = calls.find((c) => c.method === 'PATCH');
  expect(patch.path).toBe('/v1.0/sites/site/lists/list/items/7/fields');
  const sent = JSON.parse(patch.body);
  expect(sent.Status).toBe('Unsubscribed');
  expect(Number.isNaN(Date.parse(sent.UnsubscribedAt))).toBe(false);
});

test('leaves an already-unsubscribed row (and its original date) alone', async () => {
  const calls = stubGraph([
    token,
    {
      match: (o) => o.method === 'GET',
      reply: {
        status: 200,
        json: { value: [{ id: '7', fields: { Status: 'Unsubscribed' } }] },
      },
    },
  ]);

  const res = await run('a@example.com');

  expect(res.status).toBe(200);
  expect(calls.some((c) => c.method === 'PATCH')).toBe(false);
});

test('answers 200 when the email is not on the list', async () => {
  stubGraph([
    token,
    {
      match: (o) => o.method === 'GET',
      reply: { status: 200, json: { value: [] } },
    },
  ]);
  expect((await run('nobody@example.com')).status).toBe(200);
});

test('answers 500 when SharePoint rejects the update', async () => {
  stubGraph([
    token,
    {
      match: (o) => o.method === 'GET',
      reply: { status: 200, json: { value: [{ id: '7', fields: {} }] } },
    },
    { match: (o) => o.method === 'PATCH', reply: { status: 400, json: {} } },
  ]);
  expect((await run('a@example.com')).status).toBe(500);
});

test('treats a hand-typed lowercase "unsubscribed" Status as already unsubscribed', async () => {
  const calls = stubGraph([
    token,
    {
      match: (o) => o.method === 'GET',
      reply: {
        status: 200,
        json: { value: [{ id: '7', fields: { Status: ' unsubscribed ' } }] },
      },
    },
  ]);

  const res = await run('a@example.com');

  expect(res.status).toBe(200);
  expect(calls.some((c) => c.method === 'PATCH')).toBe(false);
});
