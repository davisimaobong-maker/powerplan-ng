import test from 'node:test';
import assert from 'node:assert/strict';
import { dailyEnergy, simulatePrepaidPurchase } from '../lib/prepaid.ts';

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
