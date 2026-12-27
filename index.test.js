'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { applyBatch } = require('./index');
const purchase = { id: 'in', sku: 'a', delta: 2 };

test('a retry counts once', () => {
  assert.equal(applyBatch({}, [purchase, purchase]).stock.get('a'), 2);
});

test('an ID cannot be reused with another quantity', () => {
  assert.throws(() => applyBatch({}, [purchase, { ...purchase, delta: 1 }]), /Conflicting/);
});

test('failed exchange leaves stock and event history unchanged', () => {
  const ledger = applyBatch({}, [purchase]);
  assert.throws(() => applyBatch(ledger, [
    { id: 'first', sku: 'a', delta: -1 },
    { id: 'second', sku: 'b', delta: -1 }
  ]), /balance/);
  assert.equal(ledger.stock.get('a'), 2);
  assert.equal(ledger.seen.size, 1);
});

test('fractional units are invalid for countable stock', () => {
  assert.throws(() => applyBatch({}, [{ ...purchase, delta: 0.4 }]));
});
