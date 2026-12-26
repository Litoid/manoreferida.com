# ManoReferida® — Milestone 2 Execution Plan (`PLAN.md`)

Workspace: `D:\alienGraphs\Labs\Apps\ManoReferida\manoreferida.com`  
Baseline: `main` @ `012db75` (Milestone 1 complete, 13/13 Vitest tests green, `tsc --noEmit` 0 errors, Vite build green)

---

## Dependency Graph & Parallel Swarm Evaluation

```text
T1 (Git push & CF account check)
  └─> T2 (D1 schema, migrations, wrangler.jsonc bindings, wrangler types)
        ├─> T3 (R2 MEDIA_BUCKET presigned upload/stream API)
        ├─> T4 (Google Sign-In OAuth + session cookies/JWT)
        ├─> T5 (D1-backed Hono CRUD + client store migration + tests)
        ├─> T6 (Durable Objects CHAT_ROOMS realtime messaging)
        └─> T7 (Cloud Run Python worker-only face-matching deploy + wire)
              └─> T8 (Capacitor Android .apk wrapper + Workers deploy)
```

> **Swarm note:** `T2` is a short serial foundation (schema + `wrangler.jsonc` + `npx wrangler types`). Once `T2` lands, `T3`, `T4`, `T6`, and `T7` touch disjoint files/services and are strong candidates for parallel `/swarm` workers. `T5` integrates `T2`–`T4`, and `T8` wraps the verified full-stack app.

---

## Atomic Tasks

- [ ] **T1 — Remote Sync & Cloud Readiness** *(depends on: user approval)*
  - Push `012db75` to `origin/main` (`https://github.com/Litoid/manoreferida.com.git`) once approved.
  - Create `.env.example` listing required secrets (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `SESSION_SECRET`, `FACE_VERIFY_SHARED_SECRET`).
  - Confirm target Cloudflare account/zone (`*.aliengraphs.com` or `manoreferida.com`) and GCP project for Cloud Run.

- [ ] **T2 — Cloudflare D1 Schema, Migrations & Bindings** *(depends on: T1)*
  - Create `migrations/0001_init.sql` covering `users`, `worker_profiles`, `listings` (with `created_at` 24h edit lock & `available_today` flag), `before_after_pairs`, `referrals`, `deals`, `saved_items`, `favorite_workers`, `private_notes`, `search_intent_logs`, `quota_counters`, and `messages`.
  - Add `d1_databases` (`DB`), `r2_buckets` (`MEDIA_BUCKET`), and `durable_objects` (`CHAT_ROOMS` + migration) to `wrangler.jsonc`.
  - Run `npx wrangler types` to regenerate `worker-configuration.d.ts` (never hand-write `Env`).

- [ ] **T3 — R2 Zero-Egress Media Pipeline (`MEDIA_BUCKET`)** *(depends on: T2; parallelizable)*
  - Add signed upload & streaming routes in `src/worker/routes/media.ts` for:
    - 20–30s worker intro videos (`intro-video`)
    - `Antes / Después` portfolio photo pairs (`before-after`)
    - Temporary worker ID + selfie verification media (auto-deleted post-check)
  - Enforce `Maestro Pro` cap for >N `Antes / Después` photo pairs on server side.

- [ ] **T4 — Google Sign-In OAuth & Session Auth** *(depends on: T2; parallelizable)*
  - Implement `/api/auth/google`, `/api/auth/callback`, `/api/auth/me`, and `/api/auth/logout` with HMAC/JWT HttpOnly session cookies (Web Crypto API).
  - Preserve a dev-only plan/mode simulator toggle gated behind `APP_ENV === 'development'`.
  - Keep `hiring` (family) onboarding frictionless (zero biometric ID required).

- [ ] **T5 — Live D1-Backed CRUD & Client Store Migration** *(depends on: T2, T4)*
  - Replace seed array reads/writes in `src/worker/index.ts` with D1 queries for `/api/listings`, `/api/workers`, `/api/deals`, `/api/notes`, `/api/quota`, and `/api/ads/match`.
  - Enforce 24h free worker edit lock (`canEditWorkerListing`) and rolling 10/day · 25/week family profile quota (`checkAndConsumeProfileQuota`) authoritatively on the Worker (keeping `Disponible hoy / Ocupado` toggle free).
  - Update `src/store/useMarketplaceStore.tsx` to hydrate from API with optimistic updates and add Vitest integration tests.

- [ ] **T6 — Durable Objects Realtime Chat (`CHAT_ROOMS`)** *(depends on: T2; parallelizable)*
  - Implement `ChatRoomDurableObject` (`src/worker/do/chatRoom.ts`) extending `DurableObject` with WebSocket Hibernation API and D1/DO message persistence.
  - Connect `src/pages/MessagesPage.tsx` to live WebSocket thread updates with unread count sync.

- [ ] **T7 — Worker-Only Cloud Run Biometric Verifier Integration** *(depends on: T2; parallelizable)*
  - Replace scaffold logic in `services/identity-verifier-cloudrun/main.py` with InsightFace/MediaPipe liveness + face match reading temporary R2 presigned URLs and deleting temp media immediately after verdict.
  - Deploy to Google Cloud Run (`--min-instances=0 --no-allow-unauthenticated`).
  - Wire `/api/verify-identity` to call `env.FACE_VERIFY_CLOUD_RUN_URL` with `FACE_VERIFY_SHARED_SECRET`, preserving the HTTP 400 rejection for `hiring` accounts.

- [ ] **T8 — Capacitor Android `.apk` & Production Edge Deploy** *(depends on: T3–T7)*
  - Run `npx cap add android` using `capacitor.config.ts`, configure Android camera/network permissions & deep-link Google OAuth callback.
  - Verify `npm run typecheck`, `npm test`, `npm run build`, and `npx cap sync android`.
  - Build debug `.apk` for phone playtest and deploy Cloudflare Worker (`wrangler deploy`).

---

## Verification Gate (Per Task)
- `npm run typecheck` -> exit `0`
- `npm test` -> exit `0` (all unit + API tests green; override `$env:TEMP`/`$env:TMP` inside sandbox on Windows)
- `npm run build` -> exit `0`
- `npx wrangler types` -> exit `0` after any `wrangler.jsonc` binding change
