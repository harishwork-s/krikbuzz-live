# System Architecture — Krikbuzz Live

## Overview
- **Client:** React + Vite + Tailwind CSS (PWA-enabled, mobile-first) hosted on Vercel.
- **Server:** Node.js + Express + native `ws` WebSocket server hosted on Render/Railway.
- **Database:** PostgreSQL (Neon/Supabase) with unique constraints for idempotency.
- **AI Engine:** Groq (`llama-3.1-8b-instant`) for async ball commentary, chat moderation, and grounded Q&A.

## Reconnect Replay & Ordering Design (`M3`)
1. Every ball is persisted in PostgreSQL with a monotonically increasing `seq` integer per match before broadcasting.
2. When a client connects to `/ws?matchId=<id>&since=<seq>`, the server marks the socket `isReplaying = true` and queues any incoming live broadcasts into a per-socket buffer.
3. The server queries `seq > since ORDER BY seq ASC`, streams missed balls first, flushes buffered live balls deduplicated by `seq`, and switches to direct live fan-out.

## Grounded AI Guardrails (`M6`)
- **Commentary:** Triggered asynchronously after ball broadcast so LLM latency never delays live scores.
- **Ask the Match:** Deterministic SQL/in-memory stats (runs, wickets, overs, top batters/bowlers) are computed first and injected as strict JSON context. The prompt forbids extrapolation and forces explicit refusal when data is missing.

## Scaling Bottlenecks at 100,000 Concurrent Fans
1. **Single-Process WebSocket Memory & File Descriptors:** A single Node process hits OS socket limits and event-loop saturation during JSON serialization fan-out. *Mitigation:* Horizontal scaling behind a load balancer using **Redis Pub/Sub** (`G1`) for cross-instance fan-out.
2. **Reconnect Replay Thundering Herd:** If 20,000 fans reconnect simultaneously after a network blip, querying PostgreSQL `balls` directly exhausts the DB connection pool. *Mitigation:* Cache recent balls in a **Redis Sorted Set (`ZADD` by `seq`)** so `since` replays read from memory (`ZRANGEBYSCORE`) without touching PostgreSQL.
