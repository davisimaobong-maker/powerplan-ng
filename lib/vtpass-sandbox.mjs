import { defaultProvider, sandboxAmount, sandboxMeter, validSandboxAmount, validSandboxProvider } from './prepaid-sandbox-options.mjs';
export { sandboxAmount, sandboxMeter } from './prepaid-sandbox-options.mjs';

const sandboxBase = 'https://sandbox.vtpass.com/api/';
const testPhone = '123450987623'; // Example recipient from VTpass's AEDC documentation.
const requestIdPattern = /^\d{12}[a-z0-9]{1,64}$/i;

function requestId() {
  const fields = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Africa/Lagos', year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts();
  const parts = Object.fromEntries(fields.map(part => [part.type, part.value]));
  return parts.year + parts.month + parts.day + parts.hour + parts.minute + crypto.randomUUID().replaceAll('-', '');
}

function transactionSummary(response, id) {
  const rawCode = String(response?.code ?? '');
  const providerCode = /^\d{3}$/.test(rawCode) ? rawCode : null;
  const transaction = response?.content?.transactions;
  if (providerCode === '000' && transaction?.status === 'delivered' && String(transaction.unique_element) === sandboxMeter) {
    const value = String(response.PurchasedUnits ?? response.units ?? response.mainTokenUnits ?? '').trim();
    const match = /^(\d+(?:\.\d+)?)\s*(?:kWh)?$/i.exec(value);
    const units = match ? Number(match[1]) : null;
    return { status: 'delivered', requestId: id, unitsKWh: Number.isFinite(units) ? units : null };
  }
  if (['010', '011', '016', '017', '018', '023', '027', '028', '040', '087', '091'].includes(providerCode)) {
    return { status: 'failed', requestId: id, providerCode };
  }
  return { status: 'unknown-or-pending', requestId: id, providerCode };
}

export async function runSandboxCheck(args, {
  env, serviceID = defaultProvider, amount = sandboxAmount, fetchImpl = (input, init) => globalThis.fetch(input, init), onRequestId = () => {},
} = {}) {
  const [operation, argument, ...extra] = args;
  const valid = extra.length === 0 && (
    (operation === 'verify' && argument === undefined) ||
    (operation === 'vend' && argument === '--confirm-test') ||
    (operation === 'status' && requestIdPattern.test(argument ?? ''))
  );
  if (!valid) throw new Error('Use verify, vend --confirm-test, or status REQUEST_ID.');
  if (!validSandboxProvider(serviceID) || !validSandboxAmount(amount)) throw new Error('Invalid sandbox setup.');
  const apiKey = env.VTPASS_SANDBOX_API_KEY?.trim();
  const secretKey = env.VTPASS_SANDBOX_SECRET_KEY?.trim();
  if (!apiKey || !secretKey) throw new Error('Sandbox credentials are missing.');

  let transportIssue = null;

  async function post(path, payload) {
    try {
      const response = await fetchImpl(sandboxBase + path, {
        method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(15000),
        headers: { 'content-type': 'application/json', 'api-key': apiKey, 'secret-key': secretKey },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        transportIssue = { status: response.status };
        if (response.status >= 300 && response.status < 400) {
          const location = response.headers.get('Location');
          if (location) {
            const target = new URL(location, sandboxBase + path);
            transportIssue.redirectHost = target.hostname;
            transportIssue.sameSandboxPath = target.origin === new URL(sandboxBase).origin && target.pathname === '/api/' + path;
          }
        }
        return null;
      }
      return await response.json();
    } catch (error) {
      const message = error?.message ?? '';
      transportIssue = { kind: /redirect/i.test(message) ? 'redirect-blocked' : /illegal invocation/i.test(message) ? 'runtime-binding' : error?.name === 'TimeoutError' ? 'timeout' : error?.name === 'SyntaxError' ? 'invalid-json' : 'network' };
      return null;
    }
  }

  if (operation === 'status') {
    return transactionSummary(await post('requery', { request_id: argument }), argument);
  }

  const verification = await post('merchant-verify', { serviceID, billersCode: sandboxMeter, type: 'prepaid' });
  const verified = verification?.code === '000' &&
    (serviceID !== defaultProvider || String(verification.content?.MeterNumber) === sandboxMeter) &&
    String(verification.content?.Meter_Type ?? "").toUpperCase() === 'PREPAID' &&
    verification.content?.WrongBillersCode !== true && !/^(?:no|false|0)$/i.test(String(verification.content?.Can_Vend ?? ''));
  if (!verified) {
    const code = String(verification?.code ?? '');
    return { status: 'verification-unconfirmed', providerCode: /^\d{3}$/.test(code) ? code : null, transportIssue };
  }
  if (operation === 'verify') return { status: 'verified', meter: sandboxMeter, provider: 'VTpass AEDC sandbox' };

  const id = requestId();
  onRequestId(id);
  return transactionSummary(await post('pay', {
    request_id: id, serviceID, billersCode: sandboxMeter, variation_code: 'prepaid',
    amount, phone: testPhone,
  }), id);
}
