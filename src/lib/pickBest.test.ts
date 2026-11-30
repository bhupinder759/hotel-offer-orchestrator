import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickBestOffers } from './pickBest';

test('keeps the cheaper offer when both suppliers have the hotel', () => {
  const result = pickBestOffers([
    { supplier: 'Supplier A', hotels: [{ hotelId: 'a1', name: 'Holtin', price: 6000, city: 'delhi', commissionPct: 10 }] },
    { supplier: 'Supplier B', hotels: [{ hotelId: 'b1', name: 'Holtin', price: 5340, city: 'delhi', commissionPct: 20 }] },
  ]);
  assert.deepEqual(result, [{ name: 'Holtin', price: 5340, supplier: 'Supplier B', commissionPct: 20 }]);
});

test('keeps hotels that only one supplier has', () => {
  const result = pickBestOffers([
    { supplier: 'Supplier A', hotels: [{ hotelId: 'a1', name: 'Oberoi', price: 9000, city: 'delhi', commissionPct: 9 }] },
    { supplier: 'Supplier B', hotels: [{ hotelId: 'b1', name: 'Ibis', price: 2900, city: 'delhi', commissionPct: 16 }] },
  ]);
  assert.equal(result.length, 2);
  assert.deepEqual(result.map((r) => r.name), ['Ibis', 'Oberoi']);
});

test('empty input gives empty list', () => {
  assert.deepEqual(pickBestOffers([{ supplier: 'Supplier A', hotels: [] }]), []);
});
