---
phase: 01-foundation
plan: 01
subsystem: scaffold
tags: [next.js, supabase, i18n, drizzle, vitest, playwright]
dependency_graph:
  requires: [01-00]
  provides: [next-js-scaffold, i18n-routing, drizzle-schema, test-infrastructure]
  affects: [all subsequent plans and phases]
tech_stack:
  added:
    - next@16.2.2
    - "@supabase/supabase-js@latest"
    - "@supabase/ssr@latest"
    - next-intl@4.9.0
    - drizzle-orm@0.45.2
    - drizzle-kit
    - postgres (Supabase Postgres driver)
    - zod@3.x
    - resend
    - vitest@4.1.2
    - "@vitejs/plugin-react"
    - "@playwright/test"
  patterns:
    - proxy.ts (Next.js 16 replaces middleware.ts)
    - Supabase getClaims() for JWT validation (never getSession())
    - next-intl defineRouting + [locale] segment for i18n
    - Deep namespace merge for regional Spanish override messages
    - Drizzle with postgres driver (prepare: false for Supabase pooler)
key_files:
  created:
    - package.json
    - tsconfig.json
    - next.config.ts
    - tailwind.config.ts
    - vitest.config.ts
    - playwright.config.ts
    - proxy.ts
    - .env.local.example
    - src/i18n/routing.ts
    - src/i18n/request.ts
    - src/i18n/navigation.ts
    - src/messages/es.json
    - src/messages/es-AR.json
    - src/messages/es-MX.json
    - src/app/[locale]/layout.tsx
    - src/app/[locale]/page.tsx
    - src/lib/supabase/proxy.ts
    - src/lib/supabase/server.ts
    - src/lib/supabase/client.ts
    - src/lib/db/client.ts
    - src/lib/db/schema.ts
    - src/lib/db/leads.ts
    - src/lib/db/profiles.ts
    - drizzle.config.ts
    - supabase/migrations/0001_initial.sql
  modified:
    - .planning/STATE.md
decisions:
  - "Used deep namespace merge (not shallow top-level merge) in request.ts — shallow merge overwrites entire namespaces (common, auth, nav), losing base keys not overridden in regional files"
  - "proxy.ts combines Supabase session refresh + next-intl routing with cookie propagation from Supabase response to i18n response — avoids Pitfall 2 from RESEARCH.md"
  - "Used timestamp({withTimezone: true}) instead of timestamptz — drizzle-orm/pg-core does not export timestamptz directly"
  - "Added setRequestLocale() in layout and pages for Next.js 16 static rendering compatibility"
  - "Scaffolded in temp dir then merged to project root to work around create-next-app conflict check"
metrics:
  duration_minutes: 21
  tasks_completed: 2
  files_created: 25
  completed_date: "2026-04-02"
---

# Phase 01 Plan 01: Project Scaffold Summary

**One-liner:** Next.js 16 scaffold with Supabase SSR template, next-intl for 3 Spanish locales (es/es-AR/es-MX) with deep namespace merge, Drizzle ORM schema for leads and profiles, and Vitest/Playwright test infrastructure.

---

## Tasks Completed

| Task | Description | Commit | Status |
|------|-------------|--------|--------|
| 1 | Scaffold Next.js 16 with Supabase template, install deps, configure i18n and test tooling | 469f71c | Complete |
| 2 | Configure Drizzle ORM schema (leads + profiles) and migration tooling | 1bf5dfa | Complete |

---

## Verification Results

| Check | Result |
|-------|--------|
| `npm run build` exits 0 | PASS |
| `npx tsc --noEmit` exits 0 | PASS |
| `npx vitest run tests/i18n/` — 7 tests pass | PASS |
| `npx vitest run` — all tests pass (8 pass, 16 todo stubs) | PASS |
| `/es`, `/es-AR`, `/es-MX` locale routes generated | PASS |
| `src/i18n/routing.ts` defines exactly 3 locales | PASS |
| `src/lib/db/schema.ts` exports Lead and Profile types | PASS |
| `src/app/[locale]/layout.tsx` contains NextIntlClientProvider | PASS |
| `.env.local.example` documents all required env vars | PASS |

---

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] `timestamptz` not exported from drizzle-orm/pg-core**
- **Found during:** Task 2 — TypeScript compilation
- **Issue:** `drizzle-orm/pg-core` does not export `timestamptz`. The function is named `timestamp` with a `{ withTimezone: true }` option.
- **Fix:** Changed `timestamptz('column_name')` to `timestamp('column_name', { withTimezone: true })` throughout schema.ts
- **Files modified:** `src/lib/db/schema.ts`
- **Commit:** 1bf5dfa

**2. [Rule 1 - Bug] Webhook route handler missing request parameter**
- **Found during:** Task 1 — TypeScript compilation of test stubs
- **Issue:** `tests/api/webhooks-rebill.test.ts` calls `POST(request)` but the stub route handler had `POST()` with no parameters.
- **Fix:** Updated signature to `POST(_request: Request)` to match the test expectation.
- **Files modified:** `src/app/api/webhooks/rebill/route.ts`
- **Commit:** 469f71c

**3. [Rule 1 - Bug] Shallow top-level merge lost nested translation keys**
- **Found during:** Task 1 — `npm run build` failure with `MISSING_MESSAGE: common.appName (es-AR)`
- **Issue:** Plan specified shallow merge (`{ ...baseMessages, ...regionalMessages }`). Since messages are structured as `{ common: {...}, auth: {...}, nav: {...} }`, a shallow merge overwrites entire namespaces. `es-AR.json` has a `common` block, so the shallow merge replaced the entire `common` namespace, losing `appName` and other keys not overridden in es-AR.
- **Fix:** Implemented deep namespace merge in `src/i18n/request.ts` — merges inner keys per namespace so regional files only override the specific keys they define.
- **Files modified:** `src/i18n/request.ts`
- **Commit:** 469f71c

**4. [Rule 3 - Blocking] Next.js 16 static rendering requires `setRequestLocale()`**
- **Found during:** Task 1 — `npm run build` failure with `Uncached data was accessed outside of <Suspense>`
- **Issue:** `getMessages()` in Next.js 16 is an uncached async call that blocks static rendering. next-intl v4 requires `setRequestLocale(locale)` to be called before `getMessages()` to enable static rendering.
- **Fix:** Added `generateStaticParams()` to `[locale]/layout.tsx` and `setRequestLocale(locale)` calls in both layout and page components.
- **Files modified:** `src/app/[locale]/layout.tsx`, `src/app/[locale]/page.tsx`
- **Commit:** 469f71c

**5. [Rule 3 - Blocking] `create-next-app` cannot scaffold into non-empty directory**
- **Found during:** Task 1 — scaffold command fails when existing files present
- **Issue:** `npx create-next-app@latest .` fails if any files exist in the target directory. The project root already has `tests/`, `CLAUDE.md`, `.planning/`.
- **Fix:** Scaffolded in `running-temp/` sibling directory, then merged files manually into project root. Deleted temp directory after merge.
- **Impact:** No code impact — scaffold output is identical.

---

## Known Stubs

None — all files are wired. The schema stubs in `tests/schema/` are `it.todo()` tests intentionally left for future phases when a real Supabase connection is available for integration testing.

---

## Architecture Notes

### proxy.ts Pattern (Next.js 16)

The project uses `proxy.ts` at the root (not `middleware.ts`, which is deprecated in Next.js 16). The proxy combines two pipelines:
1. Supabase `updateSession()` for token refresh
2. next-intl `createMiddleware(routing)` for locale routing

Supabase auth cookies are copied from the session refresh response onto the i18n routing response — preventing the session loss bug described in RESEARCH.md Pitfall 2.

### i18n Deep Merge Pattern

`src/i18n/request.ts` implements a two-level deep merge:
- Level 1 (top-level namespaces): `common`, `auth`, `nav`
- Level 2 (namespace keys): individual translation strings

Regional files (`es-AR.json`, `es-MX.json`) only define keys they override. Missing keys fall through to the `es.json` base. This gives correct regional Spanish variants without duplicating the entire message set.

### Drizzle + Supabase Connection

`src/lib/db/client.ts` uses the `postgres` driver (not `@neondatabase/serverless`) since the backend is Supabase Postgres (not Neon). The `prepare: false` option is required for Supabase's PgBouncer connection pooler in Transaction mode.

---

## Self-Check: PASSED
