import { Router } from 'express';
import { config } from '../config';
import { getRedis } from '../lib/redis';

const router = Router();

async function checkSupplier(path: string) {
  const started = Date.now();
  try {
    const res = await fetch(`${config.supplierBaseUrl}${path}`, { signal: AbortSignal.timeout(2000) });
    return { status: res.ok ? 'up' : 'down', httpStatus: res.status, latencyMs: Date.now() - started };
  } catch (err) {
    return { status: 'down', error: (err as Error).message };
  }
}

async function checkRedis() {
  try {
    await getRedis().ping();
    return { status: 'up' };
  } catch (err) {
    return { status: 'down', error: (err as Error).message };
  }
}

router.get('/health', async (_req, res) => {
  const [supplierA, supplierB, redis] = await Promise.all([
    checkSupplier('/supplierA/hotels'),
    checkSupplier('/supplierB/hotels'),
    checkRedis(),
  ]);

  const allUp = [supplierA, supplierB, redis].every((c) => c.status === 'up');
  res.status(allUp ? 200 : 503).json({
    status: allUp ? 'ok' : 'degraded',
    suppliers: { 'Supplier A': supplierA, 'Supplier B': supplierB },
    redis,
  });
});

export default router;
