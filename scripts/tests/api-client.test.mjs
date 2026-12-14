import { createServer } from 'node:http';
import { after, before, test } from 'node:test';
import assert from 'node:assert/strict';
import { createClient, ApiCheckError, verifyPage } from '../lib/api-client.mjs';

let server;
let baseUrl;

before(async () => {
  server = createServer(async (req, res) => {
    if (req.url === '/auth') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ bearer: req.headers.authorization }));
      return;
    }
    if (req.url === '/json' && req.method === 'POST') {
      const chunks = [];
      for await (const chunk of req) chunks.push(chunk);
      res.writeHead(201, { 'Content-Type': 'application/json' });
      res.end(Buffer.concat(chunks).toString());
      return;
    }
    if (req.url === '/missing') {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ detail: { code: 'not_found' } }));
      return;
    }
    res.writeHead(204);
    res.end();
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => (error ? reject(error) : resolve())));
});

test('adds a bearer token when requested', async () => {
  const client = createClient(baseUrl).withToken('test-token');
  const result = await client.request('/auth');
  assert.equal(result.bearer, 'Bearer test-token');
});

test('encodes JSON requests and parses the response', async () => {
  const client = createClient(baseUrl);
  assert.deepEqual(await client.request('/json', { method: 'POST', body: { name: 'moodboard' } }), {
    name: 'moodboard',
  });
});

test('returns null for HTTP 204', async () => {
  assert.equal(await createClient(baseUrl).request('/empty'), null);
});

test('reports meaningful HTTP errors', async () => {
  await assert.rejects(
    () => createClient(baseUrl).request('/missing'),
    (error) => {
      assert.ok(error instanceof ApiCheckError);
      assert.equal(error.status, 404);
      assert.match(error.message, /not_found/);
      return true;
    },
  );
});

test('validates paginated response shapes', () => {
  assert.deepEqual(verifyPage({ items: [] }, 'cards').items, []);
  assert.throws(() => verifyPage({ items: null }, 'cards'), /items/);
});
