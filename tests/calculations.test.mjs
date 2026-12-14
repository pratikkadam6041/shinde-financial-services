import test from 'node:test';
import assert from 'node:assert/strict';
import { savingsProjection, seasonalTheme } from '../app/calculations.ts';
test('zero return equals the contributions paid', () => {
  assert.deepEqual(savingsProjection(5000, 20, 0), { invested: 1200000, future: 1200000 });
});
test('end-of-month projection compounds correctly', () => {
  const result = savingsProjection(1000, 1, 12);
  assert.ok(Math.abs(result.future - 12682.503013) < 0.01);
  assert.equal(result.invested, 12000);
});
test('automatic seasons and manual override', () => {
  assert.equal(seasonalTheme('auto', 3), 'finance');
  assert.equal(seasonalTheme('auto', 5), 'summer');
  assert.equal(seasonalTheme('auto', 12), 'winter');
  assert.equal(seasonalTheme('auto', 8), 'classic');
  assert.equal(seasonalTheme('winter', 5), 'winter');
});
test('invalid and negative values cannot create negative projections', () => {
  assert.deepEqual(savingsProjection(-1, 10, NaN), { invested: 0, future: 0 });
});
