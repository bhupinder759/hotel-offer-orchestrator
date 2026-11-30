import { Router } from 'express';
import { WorkflowFailedError } from '@temporalio/client';
import { config } from '../config';
import { getOffersByPrice } from '../lib/redis';
import { logger } from '../lib/logger';
import { getTemporalClient } from '../temporal/client';
import type { hotelOffersWorkflow } from '../temporal/workflows';

const router = Router();

function parsePrice(value: unknown): number | undefined | null {
  if (value === undefined || value === '') return undefined;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

router.get('/hotels', async (req, res) => {
  const city = String(req.query.city || '').trim().toLowerCase();
  if (!city) {
    return res.status(400).json({ error: 'city query param is required' });
  }

  const minPrice = parsePrice(req.query.minPrice);
  const maxPrice = parsePrice(req.query.maxPrice);
  if (minPrice === null || maxPrice === null) {
    return res.status(400).json({ error: 'minPrice and maxPrice must be non-negative numbers' });
  }
  if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) {
    return res.status(400).json({ error: 'minPrice cannot be greater than maxPrice' });
  }

  try {
    const client = await getTemporalClient();
    const result = await client.workflow.execute<typeof hotelOffersWorkflow>('hotelOffersWorkflow', {
      taskQueue: config.taskQueue,
      workflowId: `hotel-offers-${city}-${Date.now()}`,
      args: [city],
    });

    if (result.failedSuppliers.length) {
      res.setHeader('X-Failed-Suppliers', result.failedSuppliers.join(', '));
    }

    // no filter asked -> just return what the workflow built
    if (minPrice === undefined && maxPrice === undefined) {
      return res.json(result.offers);
    }

    const filtered = await getOffersByPrice(
      city,
      minPrice !== undefined ? String(minPrice) : '-inf',
      maxPrice !== undefined ? String(maxPrice) : '+inf',
    );
    res.json(filtered);
  } catch (err) {
    if (err instanceof WorkflowFailedError) {
      logger.error('hotel workflow failed', { city, cause: err.cause?.message });
      return res.status(502).json({ error: 'could not get hotels from suppliers', detail: err.cause?.message });
    }
    logger.error('unexpected error in /api/hotels', { city, error: (err as Error).message });
    res.status(500).json({ error: 'internal server error' });
  }
});

export default router;
