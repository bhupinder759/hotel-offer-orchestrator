# Hotel Offer Orchestrator

Small service that pulls hotel offers from two (mocked) suppliers, removes duplicates by hotel name and keeps the cheapest offer for each hotel. The comparison runs as a Temporal workflow and the result is stored in Redis, where the price range filter is done.

Stack: Node.js + TypeScript, Express, Temporal, Redis, Docker Compose.

## How it works

```
GET /api/hotels?city=delhi
        |
        v
  Express API ──starts──> hotelOffersWorkflow (Temporal)
                              |
                 ┌────────────┴────────────┐
       fetchSupplierHotels(A)     fetchSupplierHotels(B)     (parallel activities)
                 └────────────┬────────────┘
                     pickBestOffers()   -> dedupe by name, keep cheaper price
                              |
                       cacheOffers()    -> Redis
```

- Both suppliers are called in parallel. Each activity retries up to 3 times.
- If one supplier is down the workflow keeps going with the other one and the API returns the header `X-Failed-Suppliers`. If both are down the API returns `502`.
- Redis layout per city:
  - `hotels:<city>:prices` – sorted set, score is the price
  - `hotels:<city>:data` – hash with the full offer JSON
- When `minPrice` / `maxPrice` are passed, the list is read back from Redis using `ZRANGEBYSCORE`, so the filter happens inside Redis.

## Endpoints

| Method | Path | Notes |
|---|---|---|
| GET | `/api/hotels?city=delhi` | best offer per hotel, sorted by price |
| GET | `/api/hotels?city=delhi&minPrice=3000&maxPrice=7000` | same, filtered in Redis (either bound is optional) |
| GET | `/supplierA/hotels` | mock supplier A (`?city=` optional) |
| GET | `/supplierB/hotels` | mock supplier B (`?city=` optional) |
| POST | `/supplierA/status`, `/supplierB/status` | body `{"up": false}` to simulate the supplier being down |
| GET | `/health` | status of both suppliers and Redis, `503` if something is down |

Example response:

```json
[
  { "name": "Holtin", "price": 5340, "supplier": "Supplier B", "commissionPct": 20 },
  { "name": "Radison", "price": 5900, "supplier": "Supplier A", "commissionPct": 13 }
]
```

Mock data has hotels for `delhi` and `mumbai`. Any other city returns `[]`.

## Run with Docker

```bash
docker compose up --build
```

This starts Redis, Postgres, Temporal, the Temporal UI, the API and the worker.

- API: http://localhost:3000
- Temporal UI: http://localhost:8080 (you can see every workflow run here)

First start takes a bit while Temporal sets up its schema. The API and worker wait for Temporal's health check.

## Run locally (without Docker)

Needs Node 20+, a local Redis and the Temporal CLI (`brew install temporal`).

```bash
npm install
cp .env.example .env

redis-server                       # terminal 1
temporal server start-dev          # terminal 2
npm run dev                        # terminal 3 - API
npm run dev:worker                 # terminal 4 - Temporal worker
```

Then:

```bash
curl "http://localhost:3000/api/hotels?city=delhi"
curl "http://localhost:3000/api/hotels?city=delhi&minPrice=3000&maxPrice=7000"
```

Unit tests for the dedupe logic:

```bash
npm test
```

## Postman

Import `postman/hotel-offer-orchestrator.postman_collection.json`. The `baseUrl` variable defaults to `http://localhost:3000`.

It has:
- delhi with overlapping hotels (checks no duplicates and the cheaper supplier wins)
- price range filter
- city with no results
- bad input cases
- "Supplier down simulation" folder – run it in order: take B down, call hotels, check health, bring B back

## Project layout

```
src/
  app.ts, server.ts         express setup
  config.ts                 env config
  data/suppliers.ts         mock supplier data
  lib/pickBest.ts           dedupe + cheapest offer logic
  lib/redis.ts              save / filter offers in redis
  routes/                   hotels, suppliers, health
  temporal/workflows.ts     hotelOffersWorkflow
  temporal/activities.ts    supplier calls + redis save
  temporal/worker.ts        worker process
  temporal/client.ts        temporal client used by the api
```

## Env variables

See `.env.example`. `SUPPLIER_BASE_URL` is where the worker reaches the mock suppliers (inside compose it is `http://api:3000`). `CACHE_TTL_SECONDS` controls how long offers stay in Redis (default 300).
