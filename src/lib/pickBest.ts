import { BestOffer, SupplierResult } from '../types';

// Kept free of any IO so it can run inside the workflow sandbox.
export function pickBestOffers(results: SupplierResult[]): BestOffer[] {
  const byName = new Map<string, BestOffer>();

  for (const { supplier, hotels } of results) {
    for (const h of hotels) {
      const key = h.name.trim().toLowerCase();
      const current = byName.get(key);
      if (!current || h.price < current.price) {
        byName.set(key, {
          name: h.name,
          price: h.price,
          supplier,
          commissionPct: h.commissionPct,
        });
      }
    }
  }

  return [...byName.values()].sort((a, b) => a.price - b.price);
}
