import { Context } from '@temporalio/activity';
import { config } from '../config';
import { saveOffers } from '../lib/redis';
import { BestOffer, SupplierHotel, SupplierResult } from '../types';

const SUPPLIERS: Record<string, string> = {
  'Supplier A': '/supplierA/hotels',
  'Supplier B': '/supplierB/hotels',
};

export async function fetchSupplierHotels(supplier: string, city: string): Promise<SupplierResult> {
  const log = Context.current().log;
  const path = SUPPLIERS[supplier];
  if (!path) throw new Error(`unknown supplier ${supplier}`);

  const url = `${config.supplierBaseUrl}${path}?city=${encodeURIComponent(city)}`;
  log.info('calling supplier', { supplier, url });

  const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
  if (!res.ok) {
    throw new Error(`${supplier} responded with ${res.status}`);
  }

  const hotels = (await res.json()) as SupplierHotel[];
  log.info('supplier responded', { supplier, count: hotels.length });
  return { supplier, hotels };
}

export async function cacheOffers(city: string, offers: BestOffer[]): Promise<void> {
  await saveOffers(city, offers);
  Context.current().log.info('offers saved to redis', { city, count: offers.length });
}
