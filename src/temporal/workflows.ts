import { ApplicationFailure, log, proxyActivities } from '@temporalio/workflow';
import type * as activities from './activities';
import { pickBestOffers } from '../lib/pickBest';
import { BestOffer, SupplierResult } from '../types';

const { fetchSupplierHotels, cacheOffers } = proxyActivities<typeof activities>({
  startToCloseTimeout: '10 seconds',
  retry: {
    maximumAttempts: 3,
    initialInterval: '300 milliseconds',
  },
});

export interface HotelOffersResult {
  city: string;
  offers: BestOffer[];
  failedSuppliers: string[];
}

export async function hotelOffersWorkflow(city: string): Promise<HotelOffersResult> {
  const suppliers = ['Supplier A', 'Supplier B'];

  const settled = await Promise.allSettled(suppliers.map((s) => fetchSupplierHotels(s, city)));

  const ok: SupplierResult[] = [];
  const failedSuppliers: string[] = [];
  settled.forEach((r, i) => {
    if (r.status === 'fulfilled') ok.push(r.value);
    else {
      failedSuppliers.push(suppliers[i]);
      log.warn('supplier failed, continuing without it', { supplier: suppliers[i], error: String(r.reason) });
    }
  });

  if (!ok.length) {
    throw ApplicationFailure.nonRetryable('all suppliers are down', 'SuppliersUnavailable');
  }

  const offers = pickBestOffers(ok);
  await cacheOffers(city, offers);

  log.info('workflow done', { city, offers: offers.length, failedSuppliers });
  return { city, offers, failedSuppliers };
}
