import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import test from 'node:test';
import worker, { AedcSandbox } from '../sandbox-api/worker.mjs';

test('AEDC sandbox limits requests and rechecks a pending vend without buying twice', async () => {
  const db = new DatabaseSync(':memory:');
  const sql = { exec: (query, ...params) => {
    const rows = db.prepare(query).all(...params);
    return { toArray: () => rows };
  } };
  const origin = 'https://davisimaobong-maker.github.io';
  let allowed = true;
  const env = {
    ALLOWED_ORIGIN: origin, VTPASS_SANDBOX_API_KEY: 'mock', VTPASS_SANDBOX_SECRET_KEY: 'mock',
    REQUEST_LIMIT: { limit: async () => ({ success: allowed }) },
  };
  const sandbox = new AedcSandbox({ storage: { sql } }, env);
  env.SANDBOX = { idFromName: name => name, get: () => ({ fetch: (url, init) => sandbox.fetch(new Request(url, init)) }) };
  let vends = 0;
  let checks = 0;
  let providerReference;
  const realFetch = globalThis.fetch;
  globalThis.fetch = async function (url, options) {
    assert.equal(this, globalThis);
    const target = new URL(url);
    assert.equal(target.origin, 'https://sandbox.vtpass.com');
    assert.equal(options.redirect, 'manual');
    const data = JSON.parse(options.body);
    if (target.pathname === '/api/merchant-verify') {
      assert.equal(data.billersCode, '1111111111111');
      return Response.json({ code:'000', content:{ MeterNumber:'1111111111111', Meter_Type:'PREPAID' } });
    }
    if (target.pathname === '/api/pay') {
      vends++;
      assert.equal(data.amount, 2000);
      assert.match(data.request_id, /^\d{12}[a-f0-9]{32}$/);
      providerReference = data.request_id;
      return Response.json({ code:'099' });
    }
    assert.equal(target.pathname, '/api/requery');
    checks++;
    assert.equal(data.request_id, providerReference);
    return Response.json({ code:'000', content:{ transactions:{ status:'delivered', unique_element:'1111111111111' } }, units:'13.3 kWh' });
  };

  const post = (path, payload, source = origin) => worker.fetch(new Request('https://test.example' + path, {
    method:'POST', headers:{ Origin:source, 'Content-Type':'application/json' }, body:JSON.stringify(payload),
  }), env);

  try {
    assert.equal((await post('/verify', { meter:'1111111111111' }, 'https://unrelated.example')).status, 403);
    assert.equal((await post('/verify', { meter:'1111111111112' })).status, 400);
    allowed = false;
    assert.equal((await post('/verify', { meter:'1111111111111' })).status, 429);
    allowed = true;
    assert.equal((await (await post('/verify', { meter:'1111111111111' })).json()).status, 'verified');

    const attempt = crypto.randomUUID();
    assert.equal((await post('/purchase', { attempt, amount:9000 })).status, 400);
    assert.equal((await post('/status', { attempt })).status, 404);
    const responses = await Promise.all([post('/purchase', { attempt }), post('/purchase', { attempt })]);
    for (const response of responses) assert.equal((await response.json()).status, 'unknown-or-pending');
    assert.equal(vends, 1);
    const receipt = await (await post('/status', { attempt })).json();
    assert.equal(receipt.status, 'delivered');
    assert.equal(receipt.unitsKWh, 13.3);
    assert.equal(receipt.amount, 2000);
    assert.deepEqual(await (await post('/status', { attempt })).json(), receipt);
    assert.equal(checks, 1);
  } finally {
    globalThis.fetch = realFetch;
    db.close();
  }
});
