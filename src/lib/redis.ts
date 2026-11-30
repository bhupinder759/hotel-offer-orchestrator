import Redis from 'ioredis';
import { config } from '../config';
import { BestOffer } from '../types';

let client: Redis | null = null;

export function getRedis() {
  if (!client) {
    client = new Redis(config.redisUrl, { maxRetriesPerRequest: 2 });
    client.on('error', (err) => console.error('redis error:', err.message));
  }
  return client;
}

// Two keys per city:
//   hotels:<city>:prices  sorted set, member = hotel name, score = price
//   hotels:<city>:data    hash, field = hotel name, value = offer json
// The sorted set lets redis do the price range filter with ZRANGEBYSCORE.
const pricesKey = (city: string) => `hotels:${city}:prices`;
const dataKey = (city: string) => `hotels:${city}:data`;

export async function saveOffers(city: string, offers: BestOffer[]) {
  const redis = getRedis();
  const tx = redis.multi().del(pricesKey(city), dataKey(city));

  if (offers.length) {
    const zargs: (string | number)[] = [];
    const hargs: string[] = [];
    for (const o of offers) {
      zargs.push(o.price, o.name);
      hargs.push(o.name, JSON.stringify(o));
    }
    tx.zadd(pricesKey(city), ...zargs);
    tx.hset(dataKey(city), ...hargs);
    tx.expire(pricesKey(city), config.cacheTtlSeconds);
    tx.expire(dataKey(city), config.cacheTtlSeconds);
  }

  await tx.exec();
}

export async function getOffersByPrice(city: string, min = '-inf', max = '+inf'): Promise<BestOffer[]> {
  const redis = getRedis();
  const names = await redis.zrangebyscore(pricesKey(city), min, max);
  if (!names.length) return [];

  const rows = await redis.hmget(dataKey(city), ...names);
  return rows.filter((r): r is string => r !== null).map((r) => JSON.parse(r));
}
