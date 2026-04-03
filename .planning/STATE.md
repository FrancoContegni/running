---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
status: verifying
last_updated: "2026-04-02T23:59:53.918Z"
progress:
  total_phases: 7
  completed_phases: 1
  total_plans: 3
  completed_plans: 3
  percent: 100
---

# Project State: Running Club Funnel & Web App

*Single source of truth for session continuity. Updated at every transition.*

---

## Project Reference

**Core value:** Users can discover their running level before paying, then seamlessly purchase and access a structured annual training program with coaching, community, and education — all in one platform.

**Current focus:** Phase 01 — foundation

**Stack:** Next.js 16 (App Router) + Supabase Auth + Drizzle ORM + Supabase Postgres + Rebill + Vercel

---

## Current Position

Phase: 01 (foundation) — EXECUTING
Plan: 3 of 3
**Active phase:** 1 — Foundation
**Active plan:** None (not started)
**Status:** Phase complete — ready for verification

**Progress:**

[██████████] 100%
Phase 1 [██████░░░░] 67% (2/3 plans)
Phase 2 [          ] 0%
Phase 3 [          ] 0%
Phase 4 [          ] 0%
Phase 5 [          ] 0%
Phase 6 [          ] 0%
Phase 7 [          ] 0%

Overall: 0/7 phases complete

```

---

## Performance Metrics

| Phase/Plan | Duration (min) | Tasks | Files |
|-----------|---------------|-------|-------|
| Phase 01-foundation P00 | 5 | 1 | 5 |
| Phase 01-foundation P01 | 21 | 2 | 25 |

| Metric | Value |
|--------|-------|
| Phases complete | 0/7 |
| Plans complete | 2/3 |
| Requirements mapped | 35/35 |
| Requirements complete | 2/35 |
| Phase 01-foundation P02 | 12 | 2 tasks | 12 files |

## Accumulated Context

### Key Decisions Made

| Decision | Rationale | Phase |
|----------|-----------|-------|
| Supabase Auth over Clerk | Single platform for DB, auth, and file storage. RLS ideal for content gating. Supabase getClaims() for JWT validation. | Phase 1 |
| Rebill over Stripe | LATAM-focused payment processor. Supports local payment methods for the target market. | Phase 1 |
| Drizzle ORM over Prisma | 33KB vs 800KB bundle — eliminates cold-start on Vercel serverless; better for ad-burst traffic profile | Phase 1 |
| Supabase Postgres over Neon | Single platform — auth + DB + storage in one. Simpler architecture for this project. | Phase 1 |
| Webhook-driven subscription state | App reads its own DB subscriptions table; Rebill webhooks sync it; never query Rebill at render time | Phase 3 |
| Defence-in-depth gating | proxy.ts (JWT claims, fast) + Server Components (DB re-validation, accurate) — neither layer trusts the other | Phase 1 |
| Vercel Blob for cert uploads | Zero-config, no HIPAA requirement makes S3 unnecessary | Phase 4 |
| Deep namespace merge for i18n | Shallow top-level merge overwrites entire namespaces — deep merge preserves base keys not overridden regionally | Phase 1 |
| getClaims() data shape | Returns { data: null OR { claims, header, signature } } — data itself is null when unauthenticated; always use data?.claims ?? null pattern | Phase 1 |
| Suspense for cacheComponents | Next.js 16 cacheComponents requires Suspense wrappers for all async data fetching — pages render as Partial Prerender | Phase 1 |
| AuthGate pattern | Defense-in-depth Server Component inside Suspense in (app)/layout.tsx for getClaims() re-validation on every render | Phase 1 |

### Critical Constraints

- Using Next.js 16.2.2 with proxy.ts (middleware.ts is deprecated in Next.js 16)
- Use getClaims() in proxy.ts — never getSession() (no server-side JWT revalidation)
- Next.js 16 cacheComponents: all async uncached data access must be inside <Suspense> — force-dynamic is incompatible
- Browser Supabase client must be initialized lazily (inside event handlers) to avoid prerender-time env var errors
- Access grant must come from Rebill webhook, never from checkout redirect URL
- Meta CAPI must be architected alongside browser Pixel from Phase 2 (event_id deduplication)
- Medical cert gate must ship simultaneously with admin cert queue — deploy one without the other = permanent user block
- Vimeo domain-level privacy must be configured on every video before Phase 5 launches
- Rebill idempotency check required in Phase 3 to prevent duplicate webhook processing

### Research Flags (Carry Forward)

- **Phase 2:** Meta Pixel health/wellness event restrictions — confirm compliant event names in Events Manager before wiring any events
- **Phase 5:** Vimeo oEmbed + domain-privacy interaction with `@vimeo/player` SDK — test early in Phase 5
- **Phase 7:** Meta custom audience creation for health/wellness category — validate permissible retargeting event types before campaign spend

### Content Dependency (Non-technical)

Training content (3 levels x annual mesocycle plans) must be provided by the business. Recommended: ship mesocycles 1-3 first, populate remainder before trial conversions reach mesocycle 2. Flag at Phase 5 planning.

---

## Todos

*(None yet — populated during plan execution)*

---

## Blockers

*(None)*

---

## Session Continuity

**Last action:** Completed 01-foundation-02-PLAN.md (2026-04-02) — Supabase auth flows, protected routes, OTP/OAuth login, Rebill webhook stub
**Next action:** Phase 1 complete — proceed to Phase 2 (landing page and assessment funnel) via /gsd:transition

**To resume after context loss:**

1. Read `.planning/ROADMAP.md` for phase structure and success criteria
2. Read `.planning/REQUIREMENTS.md` for full requirement list
3. Read `.planning/research/SUMMARY.md` for architecture decisions and pitfall list
4. Check this file for current position and accumulated decisions

---

*State initialized: 2026-04-02*
*Last updated: 2026-04-02 after roadmap creation*
