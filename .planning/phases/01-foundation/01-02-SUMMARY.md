---
phase: 01-foundation
plan: 02
subsystem: auth
tags: [supabase, next-intl, otp, oauth, jwt, middleware, webhooks, rebill]

# Dependency graph
requires:
  - phase: 01-01
    provides: Next.js 16 scaffold with Supabase template, i18n routing, Drizzle schema

provides:
  - Combined proxy.ts: Supabase session refresh + next-intl i18n + geo locale detection + auth redirect
  - OTP passwordless login page with email step and code verification step
  - Google and Facebook social login via Supabase OAuth
  - OAuth callback route at /api/auth/callback exchanging code for session
  - OTP token hash confirm endpoint at /[locale]/auth/confirm
  - Protected (app) layout with defense-in-depth getClaims() gating
  - Dashboard and account pages displaying Supabase profile data
  - Rebill webhook stub at /api/webhooks/rebill returning 200

affects:
  - Phase 2 (funnel): login redirect and auth flows used by assessment funnel
  - Phase 3 (payments): Rebill webhook stub expanded to full implementation with ACCS-07 level linking
  - Phase 5 (training app): protected layout and dashboard scaffold extended with content

# Tech tracking
tech-stack:
  added: []
  patterns:
    - Supabase getClaims() everywhere (never getSession()) — JWT-local validation, no server round-trip
    - updateSession() in proxy returns { supabaseResponse, claims } — caller copies cookies to i18n response
    - Defense-in-depth gating: proxy.ts (fast JWT, edge) + Server Component (accurate, DB)
    - Suspense wrappers for Next.js 16 cacheComponents compatibility on auth-gated pages
    - Lazy Supabase client initialization inside event handlers (not at component body level)

key-files:
  created:
    - proxy.ts (updated — combined Supabase + next-intl + geo detection)
    - src/lib/supabase/proxy.ts (updated — returns claims alongside supabaseResponse)
    - src/app/[locale]/(app)/layout.tsx
    - src/app/[locale]/(app)/dashboard/page.tsx
    - src/app/[locale]/(app)/account/page.tsx
    - src/app/[locale]/(public)/page.tsx
    - src/app/[locale]/(auth)/login/page.tsx
    - src/app/[locale]/(auth)/auth/confirm/route.ts (updated)
    - src/app/api/auth/callback/route.ts
    - src/app/api/webhooks/rebill/route.ts (updated)
  modified:
    - src/messages/es.json
    - src/messages/es-AR.json
    - src/messages/es-MX.json

key-decisions:
  - "Suspense wrappers required for all pages with uncached data in Next.js 16 cacheComponents mode"
  - "getClaims() returns { data: { claims, header, signature } | null } — data itself is null when unauthenticated, must use data?.claims"
  - "Supabase browser client initialized lazily inside event handlers to prevent prerender-time errors"
  - "AuthGate Server Component inside Suspense handles defense-in-depth redirect in (app)/layout.tsx"

patterns-established:
  - "Pattern: All pages accessing auth/DB in cacheComponents mode wrap async fetching inside a Suspense boundary"
  - "Pattern: proxy.ts always runs updateSession() first, then i18n routing, then copies cookies"
  - "Pattern: (app) layout uses AuthGate component inside Suspense for getClaims() defense-in-depth"

requirements-completed:
  - ACCS-01
  - ACCS-07

# Metrics
duration: 12min
completed: 2026-04-02
---

# Phase 01 Plan 02: Auth Flows and Protected Routes Summary

**Supabase OTP + OAuth login, defense-in-depth proxy.ts with geo locale detection, Suspense-wrapped protected layouts for Next.js 16 cacheComponents, and Rebill webhook stub**

## Performance

- **Duration:** 12 min
- **Started:** 2026-04-02T23:45:45Z
- **Completed:** 2026-04-02T23:57:54Z
- **Tasks:** 2
- **Files modified:** 12

## Accomplishments

- Combined proxy.ts: Supabase session refresh runs first, then next-intl routing, then Supabase cookies propagated to i18n response preventing session loss on locale routes
- Full OTP login flow (email capture → 6-digit code verification) plus Google and Facebook social login via Supabase OAuth — all strings use next-intl translations
- Defense-in-depth auth gating: proxy.ts JWT check (edge-fast) + (app)/layout.tsx Server Component getClaims() re-validation on every render
- All protected pages wrapped in Suspense for Next.js 16 cacheComponents compatibility (render as Partial Prerender)
- Rebill webhook stub with Phase 3 TODO comments including ACCS-07 level-linking reference, verified by Vitest unit test

## Task Commits

Each task was committed atomically:

1. **Task 1: proxy.ts + protected route layouts** - `5d16d53` (feat)
2. **Task 2: OTP login, OAuth callback, Rebill webhook** - `e6a2626` (feat)

**Plan metadata:** (created in this commit)

## Files Created/Modified

- `proxy.ts` — Combined Supabase auth refresh + next-intl routing + geo-based locale hint + protected route redirect
- `src/lib/supabase/proxy.ts` — updateSession() now returns `{ supabaseResponse, claims }` instead of just `supabaseResponse`
- `src/app/[locale]/(app)/layout.tsx` — AuthGate Server Component inside Suspense with getClaims() defense-in-depth
- `src/app/[locale]/(app)/dashboard/page.tsx` — Dashboard page showing profile email and level via DashboardContent in Suspense
- `src/app/[locale]/(app)/account/page.tsx` — Account page showing email, fullName, level via AccountContent in Suspense
- `src/app/[locale]/(public)/page.tsx` — Public landing page stub
- `src/app/[locale]/(auth)/login/page.tsx` — OTP login page with Suspense wrapper; LoginForm handles email/OTP steps and social login
- `src/app/[locale]/(auth)/auth/confirm/route.ts` — OTP token hash exchange (magic link click-through)
- `src/app/api/auth/callback/route.ts` — OAuth code-for-session exchange (locale-neutral)
- `src/app/api/webhooks/rebill/route.ts` — Rebill webhook stub returning 200 with Phase 3 TODOs
- `src/messages/es.json` / `es-AR.json` / `es-MX.json` — Added `auth.loading` and `auth.back` keys

## Decisions Made

- **getClaims() data shape:** Returns `{ data: { claims, header, signature } | null }` — `data` itself is null when unauthenticated, not just `claims`. Used `data?.claims ?? null` throughout.
- **Suspense wrappers for cacheComponents:** Next.js 16 with `cacheComponents: true` requires all uncached async data access to be inside `<Suspense>`. Added Suspense wrappers to all auth-gated pages and the login client component.
- **Lazy Supabase client in login:** Browser client (`createClient()`) moved inside event handlers to avoid initialization during static prerender phase.
- **AuthGate pattern:** Defense-in-depth `getClaims()` check placed in a child Server Component (`AuthGate`) inside `<Suspense>` in `(app)/layout.tsx` — layout itself is sync and Suspense-wraps the async auth logic.

## Deviations from Plan

### Auto-fixed Issues

**1. [Rule 1 - Bug] getClaims() returns data | null, not { claims } directly**
- **Found during:** Task 1 (proxy.ts and layout implementation)
- **Issue:** Plan specified `const { data: { claims } } = await supabase.auth.getClaims()` but the actual TypeScript type shows `data` is `null` when unauthenticated, making destructuring `{ claims }` from `null` a type error.
- **Fix:** Used `const { data } = await supabase.auth.getClaims()` then `const claims = data?.claims ?? null` in all affected files.
- **Files modified:** `src/lib/supabase/proxy.ts`, `src/app/[locale]/(app)/layout.tsx`, `src/app/[locale]/(app)/dashboard/page.tsx`, `src/app/[locale]/(app)/account/page.tsx`
- **Verification:** TypeScript check passes with no errors.
- **Committed in:** `5d16d53` (Task 1 commit)

**2. [Rule 1 - Bug] Next.js 16 cacheComponents incompatible with force-dynamic, requires Suspense**
- **Found during:** Task 1 (build verification)
- **Issue:** Protected pages with async DB calls failed build: "Uncached data was accessed outside of `<Suspense>`." `force-dynamic` and `connection()` are incompatible with `cacheComponents: true`.
- **Fix:** Wrapped all async data-fetching in Server Components inside `<Suspense>` boundaries. This achieves Partial Prerender (◐) — static shell with dynamic streamed auth content.
- **Files modified:** `src/app/[locale]/(app)/layout.tsx`, `src/app/[locale]/(app)/dashboard/page.tsx`, `src/app/[locale]/(app)/account/page.tsx`
- **Verification:** Build succeeds, pages render as ◐ (Partial Prerender) in build output.
- **Committed in:** `5d16d53` (Task 1 commit)

**3. [Rule 1 - Bug] Login client component initialized Supabase at body level causing prerender error**
- **Found during:** Task 2 (build verification for login page)
- **Issue:** `const supabase = createClient()` at component body level caused Supabase to initialize during static prerender, failing with "Your project's URL and API key are required."
- **Fix:** Moved `createClient()` call inside each event handler (`handleSendOTP`, `handleVerifyOTP`, `handleSocialLogin`). Also wrapped `LoginForm` in `<Suspense>` to handle `useSearchParams()` and `useRouter()` prerender issues.
- **Files modified:** `src/app/[locale]/(auth)/login/page.tsx`
- **Verification:** Build succeeds, login page renders as ◐ (Partial Prerender).
- **Committed in:** `e6a2626` (Task 2 commit)

**4. [Rule 2 - Missing Critical] auth.loading and auth.back i18n keys missing from message files**
- **Found during:** Task 2 (login page implementation)
- **Issue:** Login page uses `t('loading')` and `t('back')` from the `auth` namespace, but those keys only existed in the `common` namespace.
- **Fix:** Added `loading` and `back` keys to the `auth` namespace in all 3 locale files (es, es-AR, es-MX).
- **Files modified:** `src/messages/es.json`, `src/messages/es-AR.json`, `src/messages/es-MX.json`
- **Verification:** TypeScript check passes, build succeeds.
- **Committed in:** `e6a2626` (Task 2 commit)

---

**Total deviations:** 4 auto-fixed (2 Rule 1 bugs, 1 Rule 1 bug, 1 Rule 2 missing critical)
**Impact on plan:** All auto-fixes required for correctness and build success. No scope creep. The Suspense-wrapping pattern (deviation 2) is architecturally cleaner for Next.js 16 than force-dynamic.

## Known Stubs

- `src/app/[locale]/(app)/dashboard/page.tsx` — Minimal dashboard with email/level display. Full training dashboard built in Phase 5.
- `src/app/[locale]/(app)/account/page.tsx` — Read-only account view. Profile edit form added in later phase.
- `src/app/[locale]/(public)/page.tsx` — Empty landing page stub. Full landing page built in Phase 2.
- `src/app/api/webhooks/rebill/route.ts` — Webhook stub returns 200 without processing. Full implementation in Phase 3.

## Issues Encountered

None beyond the auto-fixed deviations documented above.

## User Setup Required

External services require manual configuration before this auth system can be tested end-to-end:

- **Supabase:** Create project, enable Google + Facebook OAuth providers, run `supabase/migrations/0001_initial.sql`
- **Resend:** Verify domain DNS, configure as Supabase SMTP provider
- **Environment variables:** `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, `DATABASE_URL_UNPOOLED`, `RESEND_API_KEY`

See the plan's `user_setup` section for full configuration details.

## Next Phase Readiness

- Auth foundation complete — proxy.ts + protected layouts + login flow ready for Phase 2 funnel pages
- Rebill webhook stub at `/api/webhooks/rebill` ready for Phase 3 expansion
- Dashboard and account pages scaffold ready for Phase 5 training content
- All routes built on locale-aware patterns (`/[locale]/...`) consistent with i18n setup

## Self-Check: PASSED

- proxy.ts: FOUND
- src/lib/supabase/proxy.ts: FOUND
- src/app/[locale]/(app)/layout.tsx: FOUND
- src/app/[locale]/(app)/dashboard/page.tsx: FOUND
- src/app/[locale]/(app)/account/page.tsx: FOUND
- src/app/[locale]/(auth)/login/page.tsx: FOUND
- src/app/api/auth/callback/route.ts: FOUND
- src/app/api/webhooks/rebill/route.ts: FOUND
- Commit 5d16d53: FOUND
- Commit e6a2626: FOUND

---
*Phase: 01-foundation*
*Completed: 2026-04-02*
