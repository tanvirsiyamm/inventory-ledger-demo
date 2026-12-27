'use strict';

function applyBatch(ledger, events) {
  const stock = new Map(ledger.stock);
  const seen = new Map(ledger.seen);
  for (const { id, sku, delta } of events) {
    if (!id || !sku || !Number.isSafeInteger(delta) || delta === 0) {
      throw new Error('Invalid movement');
    }
    const previous = seen.get(id);
    if (previous) {
      if (previous.sku !== sku || previous.delta !== delta) {
        throw new Error('Conflicting event ID');
      }
      continue;
    }
    const next = (stock.get(sku) ?? 0) + delta;
    if (!Number.isSafeInteger(next) || next < 0) throw new Error('Invalid balance');
    stock.set(sku, next);
    seen.set(id, { sku, delta });
  }
  return { stock, seen };
}

module.exports = { applyBatch };

if (require.main === module) {
  const sale = { id: 'sale-1', sku: 'pen', delta: -3 };
  let ledger = applyBatch({}, [{ id: 'opening', sku: 'pen', delta: 10 }]);
  for (const event of [sale, sale, { id: 'return-1', sku: 'pen', delta: 1 }]) {
    ledger = applyBatch(ledger, [event]);
    console.log(event.id, '=>', ledger.stock.get('pen'), 'pens remaining');
  }
}
