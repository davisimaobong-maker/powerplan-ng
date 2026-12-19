import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculate, defaultSettings, example } from '../lib/plan.ts';
const near = (actual: number | null | undefined, expected: number) => {
  assert.equal(typeof actual, 'number');
  assert.ok(Math.abs((actual as number) - expected) < 1e-9);
};

test('fictional Abuja hand calculation: 360 + 330 + 180 + 96 + 260 Wh', () => {
  const result = calculate(example(), defaultSettings).results!;
  assert.equal(result.essentials!.wh, 966);
  assert.equal(result.all!.wh, 1226);
  near(result.all!.usableKWh, 1226 / 900);
  near(result.all!.nominalKWh, 1226 / 720);
  near(result.comparisonAC, 1.44);
  near(result.essentials!.runtime, 1440 * 8 / 966);
  near(result.all!.runtime, 1440 * 8 / 1226);
});

test('continuous headroom and one unit starting with other appliances running', () => {
  const items = example();
  const result = calculate(items, defaultSettings).results!.all!;
  assert.equal(result.runningW, 288);
  near(result.continuousW, 345.6);
  assert.equal(result.peakW, 648);
  items[0].units = '2';
  items[1].startup = '';
  const adjusted = calculate(items, defaultSettings).results!.all!;
  assert.equal(adjusted.peakW, 768);
  assert.equal(adjusted.unknownStartup, true);
});

test('turning off laptop saves 260 / 720 nominal kWh and aligns both plans', () => {
  const items = example();
  items[4].enabled = false;
  const result = calculate(items, defaultSettings).results!;
  near(result.saved, 260 / 720);
  assert.deepEqual(result.essentials, result.all);
  items[4].enabled = true;
  items[4].essential = true;
  assert.equal(calculate(items, defaultSettings).results!.essentials!.wh, 1226);
});

test('all off and zero hours do not imply infinite runtime or active peak', () => {
  const allOff = calculate(example().map(item => ({ ...item, enabled: false })), defaultSettings).results!;
  assert.equal(allOff.all!.runtime, null);
  assert.equal(allOff.all!.peakW, 0);
  near(allOff.saved, 1226 / 720);
  const zero = calculate([{ ...example()[0], hours: '0' }], defaultSettings).results!.all!;
  assert.equal(zero.continuousW, 0);
  assert.equal(zero.wh, 0);
  assert.equal(calculate([], defaultSettings).results!.all!.runtime, null);
});

test('rejects incomplete, non-finite, fractional quantity, or out-of-window input', () => {
  for (const patch of [{ watts: '' }, { watts: 'Infinity' }, { units: '1.2' }, { hours: '9' }, { startup: '100' }]) {
    const row = { ...example()[0], ...patch };
    assert.equal(calculate([row], defaultSettings).results!.all, null);
    assert.equal(calculate([{ ...row, enabled: false }], defaultSettings).results!.all!.wh, 0);
  }
  for (const patch of [{ efficiency: '0' }, { usable: '101' }, { battery: 'NaN' }, { window: '' }]) {
    assert.equal(calculate(example(), { ...defaultSettings, ...patch }).results, null);
  }
});
