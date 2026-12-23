import { runSandboxCheck } from '../lib/vtpass-sandbox.mjs';
import { defaultProvider, sandboxAmount, sandboxMeter, validSandboxAmount, validSandboxProvider } from '../lib/prepaid-sandbox-options.mjs';

const routes = new Set(['/verify', '/purchase', '/status']);
const uuid = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;
const day = 86_400_000;
const allowedFields = {
  '/verify': ['meter', 'serviceID'],
  '/purchase': ['attempt', 'serviceID', 'amount'],
  '/status': ['attempt'],
};

function validInput(path, data) {
  if (!data || typeof data !== 'object' || Array.isArray(data) || !Object.keys(data).every(key => allowedFields[path].includes(key))) return false;
  if (data.serviceID !== undefined && !validSandboxProvider(data.serviceID)) return false;
  if (path === '/verify') return data.meter === sandboxMeter;
  if (typeof data.attempt !== 'string' || !uuid.test(data.attempt)) return false;
  return data.amount === undefined || validSandboxAmount(data.amount);
}
const json = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function smallJson(request) {
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json' || !request.body) return null;
  const reader = request.body.getReader();
  let length = 0;
  let body = '';
  const decoder = new TextDecoder();
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) return JSON.parse(body + decoder.decode());
      length += value.length;
      if (length > 256) {
        await reader.cancel();
        return null;
      }
      body += decoder.decode(value, { stream: true });
    }
  } catch {
    return null;
  } finally {
    reader.releaseLock();
  }
}

export default {
  async fetch(request, env) {
    const origin = request.headers.get('Origin');
    if (origin !== env.ALLOWED_ORIGIN) return json({ error: 'Origin not allowed.' }, 403);
    const cors = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Vary': 'Origin',
    };
    const path = new URL(request.url).pathname;
    let response;
    if (!routes.has(path)) response = json({ error: 'Unknown route.' }, 404);
    else if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    else if (request.method !== 'POST') response = json({ error: 'Use POST.' }, 405);
    else {
      try {
        const ip = request.headers.get('CF-Connecting-IP') ?? 'local';
        if (!(await env.REQUEST_LIMIT.limit({ key: ip })).success) {
          response = json({ error: 'Too many requests. Try again in a minute.' }, 429);
        } else {
          const data = await smallJson(request);
          if (!validInput(path, data)) response = json({ error: path === '/verify' ? 'Use a supported provider and the fictional test meter.' : 'Invalid test attempt or test amount.' }, 400);
          else {
            const storage = env.SANDBOX.get(env.SANDBOX.idFromName('aedc-test-wallet'));
            response = await storage.fetch('https://sandbox.internal' + path, { method: 'POST', body: JSON.stringify(data) });
          }
        }
      } catch {
        response = json({ error: 'Sandbox temporarily unavailable.' }, 503);
      }
    }
    return Response.json(await response.json(), { status: response.status, headers: { ...cors, 'Cache-Control':'no-store' } });
  },
};

export class AedcSandbox {
  constructor(ctx, env) {
    this.env = env;
    this.sql = ctx.storage.sql;
    this.sql.exec('CREATE TABLE IF NOT EXISTS attempts (id TEXT PRIMARY KEY, created INTEGER NOT NULL, result TEXT NOT NULL)');
  }

  async fetch(request) {
    const path = new URL(request.url).pathname;
    const { attempt, serviceID = defaultProvider, amount = sandboxAmount } = await request.json();
    if (!this.env.VTPASS_SANDBOX_API_KEY || !this.env.VTPASS_SANDBOX_SECRET_KEY) return json({ error:'Sandbox credentials are not configured.' }, 503);
    const provider = { env: this.env, serviceID, amount };
    if (path === '/verify') {
      const result = await runSandboxCheck(['verify'], provider);
      return result.status === 'verified'
        ? json({ status:'verified', meter:sandboxMeter })
        : json({ error:'VTpass could not confirm the test meter. Try again later.', providerCode:result.providerCode, transportIssue:result.transportIssue }, 502);
    }

    const row = this.sql.exec('SELECT result FROM attempts WHERE id = ?', attempt).toArray()[0];
    const previous = row ? JSON.parse(row.result) : null;
    if (path === '/status') {
      if (!previous) return json({ error:'This test attempt was not found. Check again shortly if you just submitted it.' }, 404);
      if (previous.status !== 'unknown-or-pending' || !previous.requestId) return json(previous);
      const current = await runSandboxCheck(['status',previous.requestId], provider);
      if (current.status !== 'unknown-or-pending') return json(this.save(attempt,current));
      return json(this.save(attempt,current));
    }
    if (previous) {
      if ((previous.serviceID ?? defaultProvider) !== serviceID || (previous.amount ?? sandboxAmount) !== amount) return json({ error:'This test attempt has different purchase details.' }, 409);
      return json(previous);
    }

    const now = Date.now();
    this.sql.exec('DELETE FROM attempts WHERE created < ?', now - 7 * day);
    const windowStart = Math.floor((now + 3600000) / day) * day - 3600000;
    const [{ total, budgetUsed }] = this.sql.exec(
      "SELECT COUNT(*) AS total, COALESCE(SUM(COALESCE(json_extract(result, '$.amount'), ?)), 0) AS budgetUsed FROM attempts WHERE created >= ?",
      sandboxAmount, windowStart,
    ).toArray();
    if (total >= 30 || budgetUsed + amount > 60000) return json({ error:'Today’s sandbox test limit has been reached. Try again tomorrow.' }, 429);
    this.sql.exec('INSERT INTO attempts VALUES (?, ?, ?)',attempt,now,JSON.stringify({status:'unknown-or-pending', serviceID, amount}));
    try {
      const result = await runSandboxCheck(['vend','--confirm-test'], {
        ...provider,
        onRequestId: requestId => this.save(attempt,{ status:'unknown-or-pending',requestId }),
      });
      return json(this.save(attempt,result));
    } catch {
      const latest = this.sql.exec('SELECT result FROM attempts WHERE id = ?',attempt).toArray()[0];
      return json(JSON.parse(latest.result));
    }
  }

  save(attempt, result) {
    const safe = {
      status: result.status, ...(result.requestId ? {requestId:result.requestId}:{}),
      ...(result.providerCode ? {providerCode:result.providerCode}:{}),
      ...(result.status === 'delivered' ? {unitsKWh:result.unitsKWh}:{}),
    };
    const previous = this.sql.exec('SELECT result FROM attempts WHERE id = ?',attempt).toArray()[0];
    const stored = previous ? JSON.parse(previous.result) : null;
    if (stored?.status === 'delivered' || stored?.status === 'failed') return stored;
    safe.amount = stored?.amount ?? sandboxAmount;
    safe.serviceID = stored?.serviceID ?? defaultProvider;
    this.sql.exec('UPDATE attempts SET result = ? WHERE id = ?',JSON.stringify(safe),attempt);
    return safe;
  }
}
