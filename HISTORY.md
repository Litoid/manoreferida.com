# ManoReferida® — Project History

## Milestone 1 — Spanish Mobile-First PWA, Hono Worker API & Cloud Run Verifier Scaffold (2026-12-26)
- **Commit**: `main` @ `012db75` (local, not pushed to `origin/main` yet)
- **Location**: `D:\alienGraphs\Labs\Apps\ManoReferida\manoreferida.com` (aligned to active Antigravity project workspace)

### Durable Verification Baseline
- `npx wrangler types`: exit 0 (`worker-configuration.d.ts` generated from `wrangler.jsonc`)
- `npm run typecheck` (`tsc --noEmit`): exit 0 (0 errors)
- `npm test` (`vitest run`): exit 0 (**2 test files, 13/13 tests passed** in 570ms)
- `npm run build` (`tsc -b && vite build`): exit 0 (`dist/` 1660 modules; JS `405.48 kB` / `118.10 kB` gzip; CSS `37.70 kB` in 2.60s)
- Preview HTTP probe (`vite preview`): exit 0 (`HTTP 200`, `1290` bytes)

### Core Architectural Invariants
- **Client SPA / Native APK Path**: React 19 + Vite 6 + TypeScript + Tailwind CSS v4 + React Router (`public/manifest.webmanifest`, `capacitor.config.ts` `webDir: "dist"`, `appId: "com.manoreferida.app"`).
- **Edge API & Static Hosting**: Hono (`src/worker/index.ts`) on Cloudflare Workers Static Assets (`wrangler.jsonc`, `nodejs_compat`, `observability` logs & traces enabled). Never hand-write `Env`; regenerate via `npx wrangler types`.
- **Worker-Only Biometric Verification**: Stateless Python FastAPI scaffold (`services/identity-verifier-cloudrun/main.py`) for Google Cloud Run (`min-instances=0`). Families (`hiring`) never undergo biometric ID verification; `/api/verify-identity` rejects `role !== 'working'` with HTTP 400.
- **Monetization & Quota Rules** (`src/lib/monetization.ts`):
  - Free worker listings: editable for 24h; after 24h content/rate/photo edits freeze, but `canToggleAvailability` (`Disponible hoy / Ocupado`) remains free forever. `worker_pro` (`Maestro Pro`) unlocks unlimited edits.
  - Free family accounts: feed scrolling always free; full worker profile/video unlocks metered at 10/day and 25/week with same-day repeat-view deduplication. `family_pass` (`Pase Familiar`) bypasses caps.
  - Direct WhatsApp (`wa.me` links) gated behind `family_pass`.
  - First-party search-intent native ads promote verified `Maestro Pro` workers matching search history/city and return `[]` on `family_pass`.
