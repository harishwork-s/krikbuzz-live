# Project Build Chat Summary — Chronological Prompts & Iterations

This log summarizes every user prompt, constraint, file change, and verification result from the **Project Build** session in chronological order, grouped by milestone. No secrets, API keys, JWT secrets, or database URLs are recorded.

---

## Milestone 1: Initial Project Analysis & Frontend Redesign

### 1. Full Repository Audit (Read-Only)
- **User intent:** Analyze all files, folders, architecture, and flows without modifying anything.
- **Files changed:** None.
- **Verification:** Listed workspace files; read root docs, `server/src/*.js`, `server/tests/contract.test.mjs`, and `client/` configs/source; checked `git status -s` and `git log -n 5 --oneline`.

### 2. Broadcast-Grade Frontend UI Enhancement
- **User intent:** Upgrade the React/Tailwind frontend to match production cricket score platforms while keeping the backend and functionality untouched.
- **Constraints:** Preserve API calls, WebSocket `seq` replay, `localStorage` caching, auth, predictions, chat, Ask AI + voice, and PWA setup; avoid new npm icon dependencies.
- **Files changed:** `client/index.html`, `client/src/index.css`, `client/src/utils/cricket.js`, `client/src/components/{Icons,Navbar,ScoreboardHero,CommentaryFeed,ScorecardView,PredictPanel,ChatPanel,AskAIPanel,Sidebar,AuthModal}.jsx`, `client/src/App.jsx`.
- **Verification:** `client` `npm run lint` (pass), `npm run build` (pass, `140ms`).

### 3. Light Theme, Scrollable Commentary & Matched WS Status Level
- **User intent:** Switch entire UI to light theme, replace long commentary page scrolling with an internal scrollbar, and align the WebSocket connected bar level.
- **Files changed:** `client/index.html`, `client/src/index.css`, `client/src/utils/cricket.js`, `client/src/components/{Navbar,ScoreboardHero,CommentaryFeed,ScorecardView,PredictPanel,ChatPanel,AskAIPanel,Sidebar,AuthModal}.jsx`, `client/src/App.jsx`.
- **Verification:** `npm run lint` (pass), `npm run build` (pass, `143ms`).

### 4. Highlighted Light-Mint Hero Scoreboard Card
- **User intent:** Update only `ScoreboardHero.jsx` to a light mint-green broadcast gradient (`#ecfdf5` → `#d1fae5`) with deep forest/emerald ink (`#064e3b` / `#065f46`), `#047857` secondary labels, and frosted white/mint stat tiles (`bg-white/80`, `border-emerald-700/15`).
- **Files changed:** `client/src/components/ScoreboardHero.jsx`.
- **Verification:** `npm run lint` (pass), `npm run build` (pass, `154ms`).

### 5. Brand Logo Slot, Borderless Hero, Unconstrained Sidebar & Sticky Footer Sync
- **User intent:** Wire brand logo (`0238703e.png`), remove top/bottom green accent lines on `ScoreboardHero`, remove scrollbars/height constraints on `Sidebar`, remove WS widget from sidebar, and move WS status into a sticky bottom footer.
- **Files changed:** `client/src/components/{BrandLogo,Navbar,AuthModal,ScoreboardHero,Sidebar}.jsx`, `client/src/App.jsx`.
- **Note:** `0238703e.png` was not present in the repo, so a graceful fallback was added until the user uploaded the logo in the next turn.
- **Verification:** `npm run lint` (pass), `npm run build` (pass, `151ms`).

### 6. Consistent Uploaded Logo & PWA/Favicon Wiring
- **User intent:** Use the uploaded Krikbuzz Live shield logo consistently on all pages.
- **Files created/changed:** `client/public/krikbuzz-logo.webp` (verified WebP `VP8X` + lossless `ALPH` channel), `client/src/components/{BrandLogo,AuthModal}.jsx`, `client/src/App.jsx`, `client/index.html`, `client/public/{manifest.webmanifest,sw.js}` (`krikbuzz-v2`).
- **Verification:** Confirmed zero leftover `KB` text marks; `npm run lint` (pass), `npm run build` (pass, `135ms`).

### 7. Simple Fade-In / Fade-Out Logo Welcome Loader
- **User intent:** Add a simple logo welcome loader where the logo fades in and out on load.
- **Files created/changed:** `client/src/components/WelcomeLoader.jsx`, `client/src/index.css`, `client/src/App.jsx`.
- **Verification:** `npm run lint` (pass), `npm run build` (pass, `142ms`).

---

## Milestone 2: Backend Engine, Grounded AI & Compliance Audit

### 8. Problem-Statement & Deployment Readiness Audit
- **User intent:** Check compliance against M1–M7, G1–G2, bonus features, API/WS contract, and readiness for GitHub/Vercel/Railway deployment.
- **Key findings:** All required API/WS contracts implemented; `.env` files properly ignored by `.gitignore`; flagged two `engine.js` rollover edge cases (per-innings stats filtering and scoring the 20th over) plus untracked `client/`/`server/` folders.
- **Files changed:** None (read-only audit).

### 9. Question-Aware Grounded Fallback & T20 Caps / Match Reset
- **User intent:** Add `buildDeterministicAnswer(q, stats)` in `groq.js` for timeout/rate-limit fallbacks (covering wickets/bowler, top scorer/batter, run rate/CRR, extras/wides, and default summary). Enforce 20-over / 10-wicket / 120-legal-ball innings caps, score final over before `innings_summary`, and delete old balls on Innings 2 completion while preserving monotonic `lastSeq`.
- **Files changed:** `server/src/groq.js`, `server/src/engine.js`.
- **Verification:** `node --check src/groq.js`, `node --check src/engine.js`, `npm test` in `server/` (**6/6 pass**, `5775.65ms`).

### 10. Innings-End Summary Ordering Check
- **User intent:** Ensure `summaryStats` and `innings_summary` broadcast happen strictly before `DELETE FROM balls WHERE match_id = $1` so highlights never report `0/0 in 0.0 overs`.
- **Outcome:** Confirmed `engine.js` already executes in the requested order (no edits needed). Flagged potential overlapping `setInterval` race condition when Groq takes >3s (subsequently fixed in step 15).
- **Verification:** `node --check src/engine.js`, `npm test` (**6/6 pass**, `7313.25ms`).

---

## Milestone 3: Cricket Home, Schedule, About & Profile Modal

### 11. Cricket-First Home Page & Portal Navigation
- **User intent:** Add a cricket-only Home Page in the light-mint/emerald theme featuring the **India XI vs Australia XI** hero spotlight, a 3-card **Matches** section (1 LIVE + 2 UPCOMING), and seamless Home ↔ Match Centre switching with persistent footer WS sync.
- **Files created/changed:** `client/src/components/HomePage.jsx`, `client/src/components/{Navbar,Icons}.jsx`, `client/src/utils/cricket.js`, `client/src/App.jsx`.
- **Verification:** `npm run lint` (pass), `npm run build` (pass, `170ms`).

### 12. 4-Link Navbar, Schedule, About & Profile Modal
- **User intent:** Trim top navbar to 4 links (`Home`, `Live Match`, `Schedule`, `About`), add `ScheduleView` and `AboutView`, add an `Edit Profile` modal with 5 specific fields (`Name`, `Age`, locked `Email Address`, `Favorite team` with exact helper text, `Bio` with exact helper text) and emerald `Submit` button, and make Fan Chat names/avatars clickable to view profiles.
- **Files created/changed:** `client/src/components/{ScheduleView,AboutView,ProfileModal,ChatPanel,Navbar,Icons}.jsx`, `client/src/utils/profiles.js`, `client/src/App.jsx`.
- **Verification:** `npm run lint` (pass), `npm run build` (pass, `149ms`).

### 13. Over Predictor Fan Guess Framing & Client-Side AI Guess Chip
- **User intent:** Clarify Over Predictor buckets are a **Fan Guess / Pick** and add a lightweight client-side `AI Guess` estimate chip with disclaimer.
- **Files changed:** `client/src/components/PredictPanel.jsx`, `client/src/App.jsx`.
- **Note:** Fixed React Compiler `react-hooks/preserve-manual-memoization` ESLint error by extracting `const runRate = stats?.runRate || 0;`.
- **Verification:** `npm run lint` (pass), `npm run build` (pass, `178ms`).

### 14. Clean About Page (Hide Live Banners & Core Features Only)
- **User intent:** Hide live status/innings/admin banners on `#about` (and `#schedule`) and keep only the 5 core problem-statement cards on `AboutView`.
- **Files changed:** `client/src/App.jsx`, `client/src/components/AboutView.jsx`.
- **Verification:** `npm run lint` (pass), `npm run build` (pass, `491ms`).

---

## Milestone 4: Match Cycle Integrity, Layout Alignment, Flags, Scrollbars & Predictor Fixes

### 15. Squad Swap, Innings 2 Chase Target & Stale Banner Clearing
- **User intent:** Swap batting/bowling squads (`TEAM_A` India XI / `TEAM_B` Australia XI) in Innings 2, expose `target` and `runsNeeded` in `stats`, end Innings 2 early when chased, clear stale `inningsSummary` banners across cycles, and add simulator overlap protection.
- **Files changed:** `server/src/engine.js`, `client/src/utils/cricket.js`, `client/src/App.jsx`, `client/src/components/{ScoreboardHero,Navbar,ScorecardView,HomePage}.jsx`.
- **Verification:** `node --check src/engine.js`, `npm test` (**6/6 pass**, `8071.94ms`), `npm run lint` (pass), `npm run build` (pass, `662ms`).

### 16. `#ask` View Balancing & Chart Glitch Iterations (3 focused turns)
- **Turn A:** Removed tall `min-h` gap on `AskAIPanel`, added horizontal Top Performers strip inside `AskAIPanel`, hid duplicate sidebar Top Performers on `#ask`. (`npm run lint` & `build` pass, `150ms`.)
- **Turn B:** Rebalanced `#ask` so right rail held 3 proportioned cards (`Over Momentum`, expanded `Quick Ask AI`, compact 2-col `Top Performers`) and removed duplicate card below `AskAIPanel`. (`npm run lint` & `build` pass, `667ms`.)
- **Turn C:** Equalized `#ask` column heights (`items-stretch`, `flex flex-col h-full`, expanded `AI MATCH ANSWER` box with grounded footer), and removed the stray floating red wicket dot above bars in `Over Momentum`. (`npm run lint` & `build` pass, `165ms`.)
- **Turn D:** Removed `Quick Ask AI` on `#ask` (keeping it on other match tabs) so `#ask` right rail cleanly displays `Over Momentum` + expanded `Top Performers`. (`npm run lint` & `build` pass, `175ms`.)

### 17. Shared Team Metadata & Inline SVG `<TeamFlag />`
- **User intent:** Standardize team names, codes, and flags across every page/component without Windows Chrome `TOFU` boxes.
- **Files created/changed:** `client/src/constants/teams.js`, `client/src/components/{TeamFlag,Navbar,HomePage,ScheduleView,ScoreboardHero,ScorecardView,ProfileModal,ChatPanel}.jsx`, `client/src/utils/cricket.js`.
- **Note:** Split `teams.jsx` into `teams.js` + `TeamFlag.jsx` to resolve 3 `react-refresh/only-export-components` ESLint errors.
- **Verification:** `npm run lint` (pass), `npm run build` (pass, `152ms`).

### 18. Independent Scrollable Player Rows in Scorecard
- **User intent:** Give Batting and Bowling cards their own independent scrollbars while keeping headers, column labels, and Batting `Extras`/`Total` footer fixed.
- **Files changed:** `client/src/components/ScorecardView.jsx`.
- **Verification:** `npm run lint` (pass), `npm run build` (pass, `156ms`).

### 19. Over Predictor Heading Grammar
- **User intent:** Replace `Predict Over {n} Runs` with `Predict how many runs will they hit in the {n}th over?` (with ordinal formatting).
- **Files changed:** `client/src/components/PredictPanel.jsx`.
- **Verification:** `npm run lint` (pass), `npm run build` (pass, `149ms`).

### 20. Completed-Over `AI Guess` Fix & Transparency
- **User intent:** Fix `AI Guess` appearing stuck on `11+` by computing from completed overs only (`legalBalls >= 6`), guarding against empty/bad data, and showing numeric average (`avg X.X/ov · est.`).
- **Files changed:** `client/src/components/PredictPanel.jsx`.
- **Verification:** `npm run lint` (pass), `npm run build` (pass, `551ms`).

---

## Milestone 5: Audit-Ready AI Usage Log

### 21. Documentation & Objective Evidence Capture
- **User intent:** Create `ai-usage-log/` with master disclosure, chronological chat summary, rejections/fixes notes, screenshot checklist, git snapshot, and live contract test output.
- **Files created:** `ai-usage-log/AI_USAGE_LOG.md`, `ai-usage-log/prompts/01-project-build-chat-summary.md`, `ai-usage-log/notes/rejections-and-fixes.md`, `ai-usage-log/evidence/screenshots/README.md`, `ai-usage-log/evidence/git/{git-status.txt,git-log.txt}`, `ai-usage-log/evidence/tests/contract-tests-pass.txt`.
- **Verification:** Live `npm test` in `server/` (**6/6 pass**, `6966.76ms`), `git status`, `git log -n 15 --stat`, and secret hygiene check.
