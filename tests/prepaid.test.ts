import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyEnergy, parseSavedPrepaidAppliances, prepaidForecast, remainingPrepaidUnits, simulatePrepaidPurchase } from '../lib/prepaid.ts';

test('prepaid demo subtracts the entered fee and converts naira to units', () => {
  assert.deepEqual(simulatePrepaidPurchase('5000', '200', '200'), { amount: 5000, rate: 200, fee: 200, energyCredit: 4800, units: 24 });
  assert.equal(simulatePrepaidPurchase('5000', '200', '5000'), null);
  assert.equal(simulatePrepaidPurchase('5000', '0', '0'), null);
  assert.equal(simulatePrepaidPurchase('2.005', '200', '0'), null);
});

test('daily usage includes quantity and accepts up to 24 running hours', () => {
  assert.equal(dailyEnergy(9, 4, '5'), .18);
  assert.equal(dailyEnergy(120, 1, '24'), 2.88);
  assert.equal(dailyEnergy(120, 1, '25'), null);
  assert.equal(dailyEnergy('95', '2', '3'), .57);
  assert.equal(dailyEnergy('18.5', '1', '0.5'), .00925);
  assert.equal(dailyEnergy('', '1', '1'), null);
  assert.equal(dailyEnergy('75', '1.5', '1'), null);
  assert.equal(dailyEnergy('75', '0', '1'), null);
  assert.equal(dailyEnergy('75', '1', '0'), 0);
});

test('prepaid forecast uses average daily demand and supports a zero balance', () => {
  const start = Date.UTC(2026, 11, 23);
  const forecast = prepaidForecast(12, 3, start);
  assert.equal(forecast?.days, 4);
  assert.equal(forecast?.runOut.toISOString(), '2026-12-27T00:00:00.000Z');
  assert.equal(prepaidForecast(0, 3, start)?.days, 0);
  assert.equal(prepaidForecast(12, 0, start), null);
  assert.equal(remainingPrepaidUnits(''), null);
  assert.equal(remainingPrepaidUnits('18.25'), 18.25);
  assert.equal(remainingPrepaidUnits('0'), 0);
});

test('prepaid appliance storage retains custom, disabled and empty setups', () => {
  const row = { id:'custom-1', name:'TV', watts:'95', units:'1', hours:'2', startup:'', enabled:false, essential:false };
  assert.deepEqual(parseSavedPrepaidAppliances(JSON.stringify([row])), [row]);
  assert.deepEqual(parseSavedPrepaidAppliances('[]'), []);
  assert.equal(parseSavedPrepaidAppliances(JSON.stringify([row, row])), null);
  assert.equal(parseSavedPrepaidAppliances('[{}]'), null);
});
