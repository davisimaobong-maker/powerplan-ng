import test from 'node:test';
import assert from 'node:assert/strict';
import { comparePowerCosts, inputNumber, monthlyUse, quoteTotals, rechargePanels } from '../lib/household.ts';

test('generator, grid and solar compare the same backup energy', () => {
  const costs = comparePowerCosts({
    demandKWh: 40, hours: 80, years: 2, tariff: 200, fuelPrice: 1000,
    litresPerHour: .5, chargingEfficiency: .8, solarShare: .75,
    upfront: [350000, 980000, 1800000], monthlyUpkeep: [2000, 1000, 1500],
  });
  assert.deepEqual(costs, [{ monthly: 42000, total: 1358000 }, { monthly: 11000, total: 1244000 }, { monthly: 4000, total: 1896000 }]);
});

test('2.56 kWh battery, from 20% to 100%, needs two 450 W panels on the assumed day', () => {
  const result = rechargePanels({ capacity: 2.56, from: .2, to: 1, panelWatts: 450, sunHours: 4, yieldFraction: .75 });
  assert.equal(result.recharge, 2.048);
  assert.equal(result.perPanel, 1.35);
  assert.equal(result.count, 2);
  assert.equal(rechargePanels({ capacity: 2.56, from: 1, to: 1, panelWatts: 450, sunHours: 4, yieldFraction: .75 }).count, 0);
});

test('monthly appliance energy and incomplete input', () => {
  assert.equal(monthlyUse(55, 2, 6, 30), 19.8);
  assert.equal(inputNumber('', 0, 24), null);
  assert.equal(inputNumber('25', 0, 24), null);
  assert.equal(inputNumber('Infinity', 0, 24), null);
  assert.equal(inputNumber('0', 0, 24), 0);
});

test('installation, materials and delivery count once in the budget', () => {
  const prices = { battery: '614250', inverter: '362250', labor: '45000', extras: '10000' };
  assert.deepEqual(quoteTotals(prices), { equipment: 976500, labor: 45000, extras: 10000, total: 1031500 });
  assert.equal(quoteTotals({ ...prices, labor: '' }), null);
  assert.equal(quoteTotals({ ...prices, extras: '-50' }), null);
  assert.equal(quoteTotals({ battery: '10000', inverter: '826348', labor: '30000', extras: '0' }, true)?.total, 856348);
});
