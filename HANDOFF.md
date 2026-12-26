# Session Handoff — 2026-12-26 09:42

## 1. Goal & Scope Guardrails
- Build **ManoReferida®** (`manoreferida.com`), a Spanish-first (`es-419`, USD) mobile-first PWA + Capacitor `.apk`-ready household trades & family care marketplace modeled on The Help Market dark pill UI.
- Edge stack: Cloudflare Workers (`Hono` + Static Assets, next D1/R2/DO + Google Sign-In) + isolated Google Cloud Run Python FastAPI microservice for **worker-only** ID + selfie video verification.
- Off-limits: never push to `origin/main` without user approval; never require biometric ID verification for `hiring` (family) accounts; never hand-write `Env` (use `npx wrangler types`).

## 2. Where Things Stand
- Branch & latest commit: `main` @ `012db75` (clean working tree; `HANDOFF.md`, `HISTORY.md`, and `PLAN.md` excluded locally in `.git/info/exclude`).
- Repository path: `D:\alienGraphs\Labs\Apps\ManoReferida\manoreferida.com` (active Antigravity project folder).
- Completed tasks: M1 complete — THM browser audit, Vite/React/Tailwind v4/Capacitor/Hono/Cloudflare scaffolding, Cloud Run FastAPI verifier scaffold (`services/identity-verifier-cloudrun/main.py:1`), pan-LatAm/US-Latino USD seed data, pure monetization engine (`src/lib/monetization.ts:1`), all UI routes (`/panel`, `/explorar`, `/tareas/:slug`, `/servicios/:slug`, `/maestros`, `/u/:username`, `/publicar`, `/tratos`, `/mensajes`), and Avatar Menu Mode/Plan simulator.
- Last verified check: `npm run typecheck` (exit 0), `npm test` (13/13 passed, 570ms), `npm run build` (JS `405.48 kB` / `118.10 kB` gzip, CSS `37.70 kB`, 2.60s), preview probe (`HTTP 200`, `1290` bytes).

## 3. Next Steps (Ordered)
1. In the active project thread, read `PLAN.md` (`T1`–`T8`) and approve pushing `012db75` to `origin/main` if ready.
2. Execute `T2` first (Cloudflare D1 `DB` schema + `wrangler.jsonc` bindings + `npx wrangler types`), which unlocks parallel tracks `T3` (R2 media), `T4` (Google OAuth), `T6` (DO chat), and `T7` (Cloud Run verifier).
3. Wire live D1 CRUD (`T5`) replacing seed reads in `src/worker/index.ts:1` and `src/store/useMarketplaceStore.tsx:1`.
4. Wrap with Capacitor Android (`T8`) using `capacitor.config.ts:1` and deploy Workers preview.

## 4. Gotchas & Dead Ends (Do Not Repeat)
- `Move-Item` fails across `C:` -> `D:` in Windows PowerShell 5.1; use `robocopy /E /MOVE` (exit codes `0..7` = success).
- Windows sandbox `TEMP` (`D:\Temp\Temp`) causes Vitest `EPERM mkdir`; override `$env:TEMP`/`$env:TMP` to a temporary folder inside the repo during sandboxed test runs and delete it afterward (`.tmp-test/` is gitignored).
- `npx wrangler types` needs `BypassSandbox: true` on Windows due to log writes under `~/.wrangler/logs` and Miniflare temp dir access.
- Do not gate or hide free worker listings after 24h; freeze content/rate/photo edits only and keep `Disponible hoy / Ocupado` toggle free (`src/lib/monetization.ts:19`).

## 5. Workflow Friction Note (1 Line)
- Earlier move placed the repo at `D:\alienGraphs\Labs\Apps\ManoReferida.com` instead of `D:\alienGraphs\Labs\Apps\ManoReferida\manoreferida.com`; now corrected and `PLAN.md` added.

## 6. Minimal Reload Set (Max 5 Files)
- `PLAN.md` — Milestone 2 dependency-ordered task graph (`T1`–`T8`) with parallel swarm tracks.
- `wrangler.jsonc` — Cloudflare Workers config, observability, assets, and upcoming D1/R2/DO bindings.
- `src/worker/index.ts` — Hono edge API routes and worker-only `/api/verify-identity` guard.
- `src/lib/monetization.ts` — 24h edit freeze, 10/day & 25/week quota, WhatsApp gate, and search-intent ad matcher.
- `src/store/useMarketplaceStore.tsx` — client state, localStorage persistence, and plan/mode simulator.
