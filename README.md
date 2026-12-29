# Krikbuzz Live — Real-Time Cricket Match Centre with AI

A mobile-first, real-time cricket match centre featuring sub-second WebSocket score updates, sequence-based reconnect replay, live over predictions, moderated fan chat, and grounded AI commentary & Q&A.

## Live Links

- **Frontend:** https://krikbuzz-live-one-theta.vercel.app
- **Backend API & WS:** https://krikbuzz-live-api-rf5u.onrender.com (Health: https://krikbuzz-live-api-rf5u.onrender.com/api/health · WebSocket: `wss://krikbuzz-live-api-rf5u.onrender.com/ws`)

## Test Credentials (Seeded on Startup)
- **Admin:** `admin@krikbuzz.live` / `Admin@1234`
- **Demo Fan:** `fan@krikbuzz.live` / `Fan@1234`

## Local Setup
1. Clone the repo and copy `.env.example` to `.env` in `server/` and `client/`.
2. Install dependencies: `cd server && npm install && cd ../client && npm install`
3. Start backend: `cd server && npm run dev`
4. Start frontend: `cd client && npm run dev`
5. Run automated contract tests: `cd server && npm test`

## Feature Checklist
- [ ] **M1:** JWT Auth & server-enforced roles (`fan` / `admin`)
- [ ] **M2:** Sequenced deliveries, cricket math (legal overs, run rate), replay API
- [ ] **M3:** Native WebSocket (`/ws`) fan-out (<1s) + ordered reconnect catch-up
- [ ] **M4:** Over predictions (locking, no duplicates, 10/3 pt scoring, live leaderboard)
- [ ] **M5:** Real-time fan chat, 5 msg/10s rate limit (`429`), AI moderation (`422`)
- [ ] **M6:** Non-blocking AI commentary & grounded "Ask the Match" Q&A
- [ ] **M7:** Mobile-first responsive UI, loading/empty/error states, accessibility
- [ ] **G2:** AI 3-highlight innings summary
- [ ] **Bonus:** PWA Offline Scorecard + Voice "Ask the Match"

## AI Usage Log
- Planned architecture, edge-case handling, and contract test coverage with AI assistance; manually verified WebSocket ordering, PostgreSQL constraints, and live deployment.
