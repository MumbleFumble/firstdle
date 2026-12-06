# firstdle-stats — deploy notes

Firstdle's anonymous per-day Daily-score counter (inc-057). The game
never depends on it: if the service is down, slow or unreachable, the
end screen simply shows no graph.

## Exact deploy inputs

| Thing | Value |
|---|---|
| Worker name | `firstdle-stats` |
| Worker source | `stats-worker/worker.js` (this directory) |
| KV namespace | `firstdle-stats` |
| KV binding name (in the Worker) | `STATS` |
| Custom domain | `stats.firstdle.io` (Worker custom domain on the firstdle.io zone) |
| Client base URL | `https://stats.firstdle.io` (the `STATS_BASE` constant in `script.js` — one place to correct if this lands differently) |
| Endpoints | `POST /submit`, `GET /stats?date=YYYY-MM-DD` |

## Deploy steps (manager)

1. Create the KV namespace: `wrangler kv namespace create firstdle-stats`
   and put the returned id in `stats-worker/wrangler.toml` (the
   `[[kv_namespaces]]` entry, binding `STATS`).
2. Deploy from `stats-worker/`: `wrangler deploy`. The `[[routes]]`
   entry attaches the custom domain `stats.firstdle.io`; the zone's
   DNS gets the proxied record from the custom-domain flow.
3. Deploy the Pages build as usual (the client ships in the same
   commit).
4. Verify end to end on the throwaway date **1999-01-01** (a real
   calendar date the validator accepts, never a real puzzle day):
   `POST https://stats.firstdle.io/submit {"date":"1999-01-01","score":4}`
   then `GET https://stats.firstdle.io/stats?date=1999-01-01` should
   show `n: 1` with `counts[4] = 1`. No real day is polluted.

## Behaviour notes

- Stored shape, one key per date: `day:{YYYY-MM-DD}` →
  `{"counts":[c0,c1,c2,c3,c4,c5,c6]}`. Nothing else is stored — no
  identifiers, IPs, user agents or timestamps.
- Validation is strict: a real calendar date in `YYYY-MM-DD` form
  and an integer score 0–6, or the request is a 400 with no write.
- CORS: `https://firstdle.io` only, plus `http://localhost` /
  `http://127.0.0.1` (any port) for local testing. Other origins get
  a 403 and no CORS headers.
- KV read-modify-write races are acceptable at this scale: two
  simultaneous submits for the same new day could lose one increment.
  Deliberately no locking, queues or Durable Objects.
- Local logic test: `node scripts/test_stats_worker.mjs` (host-only,
  from the repo root) exercises validation, incrementing, the stats
  maths and CORS against an in-memory KV stub.
