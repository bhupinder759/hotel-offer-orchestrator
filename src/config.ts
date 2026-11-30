import 'dotenv/config';

const port = Number(process.env.PORT || 3000);

export const config = {
  port,
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  temporalAddress: process.env.TEMPORAL_ADDRESS || 'localhost:7233',
  temporalNamespace: process.env.TEMPORAL_NAMESPACE || 'default',
  taskQueue: process.env.TASK_QUEUE || 'hotel-offers',
  // the worker calls the mock suppliers over http, same as it would call a real one
  supplierBaseUrl: process.env.SUPPLIER_BASE_URL || `http://localhost:${port}`,
  cacheTtlSeconds: Number(process.env.CACHE_TTL_SECONDS || 300),
};
