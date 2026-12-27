# AI Usage Log — Krikbuzz Live

## Purpose & Disclosure
This directory documents AI-assisted engineering, UI design iterations, bug fixes, and verification performed during the **Project Build** session for **Krikbuzz Live** (a real-time cricket match centre with grounded AI commentary, Q&A, predictions, and moderated chat).

- **Assistant:** Antigravity (Google Deepmind)
- **Models used in this session:** Gemini Helium (Medium) and Gemini Helium (High) — human-readable labels reflecting the session setting changes
- **Repository:** `krikbuzz-live` (`client/` React 19 + Vite 8 + Tailwind CSS v4, `server/` Node.js + Express + `ws` + PostgreSQL + Groq API)
- **Human role:** Problem scoping, architecture direction, visual QA against live screens, catching edge cases (innings rollover, team swaps, stale banners, chart glitch, scrollbars, AI Guess transparency), approving changes, and running final deployment steps.

---

## Chronological Task Table

| # | Milestone / Task | Primary Files Changed | Verification Recorded |
|---|---|---|---|
| 1 | Repository analysis & read-only walkthrough | None (read-only audit) | `git status -s`, `git log -n 5 --oneline` |
| 2 | Full UI enhancement (broadcast match centre, modular components) | `client/index.html`, `client/src/index.css`, `client/src/utils/cricket.js`, `client/src/components/{Icons,Navbar,ScoreboardHero,CommentaryFeed,ScorecardView,PredictPanel,ChatPanel,AskAIPanel,Sidebar,AuthModal}.jsx`, `client/src/App.jsx` | `npm run lint`, `npm run build` (pass) |
| 3 | Switch to light broadcast theme, bounded scrollable commentary, aligned WS level | `client/index.html`, `client/src/index.css`, `client/src/utils/cricket.js`, `client/src/components/*.jsx`, `client/src/App.jsx` | `npm run lint`, `npm run build` (pass) |
| 4 | Highlighted light-mint hero scoreboard card | `client/src/components/ScoreboardHero.jsx` | `npm run lint`, `npm run build` (pass) |
| 5 | Logo slot, borderless hero refinement, unconstrained sidebar, sticky footer WS pill | `client/src/components/{BrandLogo,Navbar,AuthModal,ScoreboardHero,Sidebar}.jsx`, `client/src/App.jsx` | `npm run lint`, `npm run build` (pass) |
| 6 | Apply uploaded Krikbuzz Live shield logo consistently + PWA/favicon | `client/public/krikbuzz-logo.webp`, `client/public/{manifest.webmanifest,sw.js}`, `client/index.html`, `client/src/components/{BrandLogo,AuthModal}.jsx`, `client/src/App.jsx` | `ALPH` chunk check, `npm run lint`, `npm run build` (pass) |
| 7 | Fade-in / fade-out logo welcome loader | `client/src/components/WelcomeLoader.jsx`, `client/src/index.css`, `client/src/App.jsx` | `npm run lint`, `npm run build` (pass) |
| 8 | Problem-statement & deployment readiness audit | None (read-only audit) | Contract checklist, `.gitignore` check via `git check-ignore` |
| 9 | Question-aware grounded AI fallback + T20 20-over / 10-wicket cap & match reset | `server/src/groq.js`, `server/src/engine.js` | `node --check`, `npm test` (6/6 pass) |
| 10 | Verify innings-end summary ordering before `DELETE FROM balls` | Verified `server/src/engine.js` (no edits needed) | `node --check src/engine.js`, `npm test` (6/6 pass) |
| 11 | Cricket-first Home Page (`#home`) & top nav | `client/src/components/{HomePage,Navbar,Icons}.jsx`, `client/src/utils/cricket.js`, `client/src/App.jsx` | `npm run lint`, `npm run build` (pass) |
| 12 | 4-link navbar, `Schedule` & `About` pages, `Edit Profile` modal, clickable chat profiles | `client/src/components/{Navbar,ScheduleView,AboutView,ProfileModal,ChatPanel,Icons}.jsx`, `client/src/utils/profiles.js`, `client/src/App.jsx` | `npm run lint`, `npm run build` (pass) |
| 13 | Clarify Over Predictor as Fan Guess / Pick + client-side `AI Guess` chip | `client/src/components/PredictPanel.jsx`, `client/src/App.jsx` | `npm run lint`, `npm run build` (pass) |
| 14 | Hide live banners on `#about` & keep only 5 core feature cards on `AboutView` | `client/src/App.jsx`, `client/src/components/AboutView.jsx` | `npm run lint`, `npm run build` (pass) |
| 15 | Team squad swap (`IND`/`AUS`), Innings 2 target/chase, stale summary clearing, simulator overlap guard | `server/src/engine.js`, `client/src/utils/cricket.js`, `client/src/App.jsx`, `client/src/components/{ScoreboardHero,Navbar,ScorecardView,HomePage}.jsx` | `node --check`, `npm test` (6/6 pass), `npm run lint`, `npm run build` (pass) |
| 16 | `#ask` view layout balancing, remove stray wicket dot in Over Momentum, hide `Quick Ask AI` on `#ask` | `client/src/components/{AskAIPanel,Sidebar}.jsx`, `client/src/App.jsx` | `npm run lint`, `npm run build` (pass) |
| 17 | Shared `teams.js` source of truth + inline SVG `<TeamFlag />` across all surfaces | `client/src/constants/teams.js`, `client/src/components/{TeamFlag,Navbar,HomePage,ScheduleView,ScoreboardHero,ScorecardView,ProfileModal,ChatPanel}.jsx`, `client/src/utils/cricket.js` | `npm run lint`, `npm run build` (pass) |
| 18 | Independent scrollbars for Batting & Bowling rows in `ScorecardView` | `client/src/components/ScorecardView.jsx` | `npm run lint`, `npm run build` (pass) |
| 19 | Grammatical Over Predictor heading (`Predict how many runs will they hit in the {n}th over?`) | `client/src/components/PredictPanel.jsx` | `npm run lint`, `npm run build` (pass) |
| 20 | Fix `AI Guess` to use completed overs only & display `avg X.X/ov · est.` | `client/src/components/PredictPanel.jsx` | `npm run lint`, `npm run build` (pass) |
| 21 | Create audit-ready `ai-usage-log/` directory and capture CLI evidence | `ai-usage-log/**` | `git status`, `git log -n 15 --stat`, `npm test` (6/6 pass) |

---

## Human Verification & Quality Gates
- **Contract Tests (`server/`):** Verified live against `http://localhost:4000` using `npm test` (`node --test tests/contract.test.mjs`). Output saved in [contract-tests-pass.txt](evidence/tests/contract-tests-pass.txt) — **6/6 pass** (`6966.76ms`).
- **Frontend Lint & Production Build (`client/`):** Verified after every UI edit via `npm run lint` (ESLint including React Hooks & React Refresh rules) and `npm run build` (Vite 8 production bundle).
- **Git Snapshot:** Saved in [git-status.txt](evidence/git/git-status.txt) and [git-log.txt](evidence/git/git-log.txt).
- **Visual Screenshots:** Checklist prepared in [screenshots/README.md](evidence/screenshots/README.md) (screenshots themselves: unrecorded until captured manually).
- **Production Load Test (50 concurrent clients) & Live Deployed URLs:** Unrecorded in this local build session.

---

## Supporting Documents
- [01-project-build-chat-summary.md](prompts/01-project-build-chat-summary.md) — Chronological summary of all prompts and iterations in this session.
- [rejections-and-fixes.md](notes/rejections-and-fixes.md) — Bugs, design issues, and ESLint errors caught and fixed.
- [evidence/tests/contract-tests-pass.txt](evidence/tests/contract-tests-pass.txt) — Live contract test output.
- [evidence/git/git-status.txt](evidence/git/git-status.txt) & [evidence/git/git-log.txt](evidence/git/git-log.txt) — Repository snapshot.
- [evidence/screenshots/README.md](evidence/screenshots/README.md) — UI screenshot checklist.

---

## Privacy & Secret Hygiene Check
- Verified that `client/.env` and `server/.env` are excluded via root `.gitignore` (`git check-ignore -v client/.env server/.env`).
- No `.env` contents, `DATABASE_URL` connection strings, `JWT_SECRET` values, `GROQ_API_KEY` tokens, or real user passwords are included anywhere in `ai-usage-log/`.
- Default seeded test account credentials from `README.md` are intentionally omitted from this log.
