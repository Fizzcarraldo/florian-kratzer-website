import test from 'node:test';
import assert from 'node:assert/strict';
import { compareQuantities, MAX_QUANTITY } from './compare-order.mjs';

test('compares both directions and equality at the limits', () => {
  assert.equal(compareQuantities(20, 18).difference, -2);
  assert.equal(compareQuantities(18, 20).difference, 2);
  assert.equal(compareQuantities(0, 0).state, 'equal');
  assert.equal(compareQuantities(MAX_QUANTITY, MAX_QUANTITY).state, 'equal');
});

test('rejects invalid quantities and identifies the affected fields', () => {
  for (const value of [NaN, -1, 1.5, MAX_QUANTITY + 1, Infinity, '20']) {
    assert.deepEqual(compareQuantities(20, value), { state: 'invalid', invalid: { ordered: false, confirmed: true } });
  }
  assert.deepEqual(compareQuantities(NaN, -1), { state: 'invalid', invalid: { ordered: true, confirmed: true } });
});
