import express from 'express';
import hotelsRouter from './routes/hotels';
import healthRouter from './routes/health';
import { supplierARouter, supplierBRouter } from './routes/suppliers';
import { logger } from './lib/logger';

export function createApp() {
  const app = express();
  app.use(express.json());

  app.use((req, res, next) => {
    const start = Date.now();
    res.on('finish', () => {
      logger.info('request', {
        method: req.method,
        url: req.originalUrl,
        status: res.statusCode,
        ms: Date.now() - start,
      });
    });
    next();
  });

  app.use('/supplierA', supplierARouter);
  app.use('/supplierB', supplierBRouter);
  app.use('/api', hotelsRouter);
  app.use(healthRouter);

  app.use((_req, res) => res.status(404).json({ error: 'not found' }));

  return app;
}
