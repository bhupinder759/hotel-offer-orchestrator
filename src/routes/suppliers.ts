import { Router } from 'express';
import { supplierAHotels, supplierBHotels } from '../data/suppliers';
import { SupplierHotel } from '../types';

// Up/down flag per supplier so we can test what happens when one is offline.
export const supplierStatus: Record<string, boolean> = { A: true, B: true };

function supplierRoute(key: 'A' | 'B', data: SupplierHotel[]) {
  const router = Router();

  router.get('/hotels', (req, res) => {
    if (!supplierStatus[key]) {
      return res.status(503).json({ error: `Supplier ${key} is down` });
    }
    const city = String(req.query.city || '').toLowerCase();
    res.json(city ? data.filter((h) => h.city === city) : data);
  });

  router.post('/status', (req, res) => {
    const up = req.body?.up;
    if (typeof up !== 'boolean') {
      return res.status(400).json({ error: 'body must be { "up": true | false }' });
    }
    supplierStatus[key] = up;
    res.json({ supplier: `Supplier ${key}`, up });
  });

  return router;
}

export const supplierARouter = supplierRoute('A', supplierAHotels);
export const supplierBRouter = supplierRoute('B', supplierBHotels);
