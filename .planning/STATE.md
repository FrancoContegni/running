---
gsd_state_version: 1.0
milestone: v1.0
milestone_name: milestone
status: executing
last_updated: "2026-04-02T23:16:07.930Z"
progress:
  total_phases: 7
  completed_phases: 0
  total_plans: 3
  completed_plans: 1
  percent: 33
---

# Project State: Running Club Funnel & Web App

*Single source of truth for session continuity. Updated at every transition.*

---

## Project Reference

**Core value:** Users can discover their running level before paying, then seamlessly purchase and access a structured annual training program with coaching, community, and education — all in one platform.

**Current focus:** Phase 01 — foundation

**Stack:** Next.js 15 (App Router) + Clerk + Drizzle ORM + Neon PostgreSQL + Stripe + Vercel

---

## Current Position

Phase: 01 (foundation) — EXECUTING
Plan: 2 of 3
**Active phase:** 1 — Foundation
**Active plan:** None (not started)
**Status:** Ready to execute

**Progress:**

```
Phase 1 [███░░░░░░░] 33% (1/3 plans)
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

| Metric | Value |
|--------|-------|
| Phases complete | 0/7 |
| Plans complete | 1/3 |
| Requirements mapped | 35/35 |
| Requirements complete | 2/35 |

---

## Accumulated Context

### Key Decisions Made

| Decision | Rationale | Phase |
|----------|-----------|-------|
| Clerk over Auth.js | Auth.js instability confirmed; Clerk Admin SDK maps to back-office requirements; publicMetadata for JWT claims | Phase 1 |
| Drizzle ORM over Prisma | 33KB vs 800KB bundle — eliminates cold-start on Vercel serverless; better for ad-burst traffic profile | Phase 1 |
| Neon PostgreSQL | Serverless-optimised, branch-per-preview-deployment, scale-to-zero | Phase 1 |
| Webhook-driven subscription state | App reads its own DB subscriptions table; Stripe webhooks sync it; never query Stripe at render time | Phase 3 |
| Defence-in-depth gating | Middleware (JWT claims, fast) + Server Components (DB re-validation, accurate) — neither layer trusts the other | Phase 1 |
| Vercel Blob for cert uploads | Zero-config, no HIPAA requirement makes S3 unnecessary | Phase 4 |

### Critical Constraints

- Pin Next.js >= 15.2.3 from first commit (CVE-2025-29927 — CVSS 9.1 middleware bypass)
- Access grant must come from Stripe webhook, never from checkout redirect URL
- Meta CAPI must be architected alongside browser Pixel from Phase 2 (event_id deduplication)
- Medical cert gate must ship simultaneously with admin cert queue — deploy one without the other = permanent user block
- Vimeo domain-level privacy must be configured on every video before Phase 5 launches
- Stripe `stripe_events` idempotency table required in Phase 3 to prevent duplicate webhook processing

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

**Last action:** Completed 01-foundation-00-PLAN.md (2026-04-02) — test stub files created
**Next action:** Execute 01-foundation-01-PLAN.md — project scaffold, i18n framework, Drizzle ORM schema, and test tooling

**To resume after context loss:**

1. Read `.planning/ROADMAP.md` for phase structure and success criteria
2. Read `.planning/REQUIREMENTS.md` for full requirement list
3. Read `.planning/research/SUMMARY.md` for architecture decisions and pitfall list
4. Check this file for current position and accumulated decisions

---

*State initialized: 2026-04-02*
*Last updated: 2026-04-02 after roadmap creation*
