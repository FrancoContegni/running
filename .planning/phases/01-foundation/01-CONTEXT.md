# Phase 1: Foundation - Context

**Gathered:** 2026-04-02
**Status:** Ready for planning

<domain>
## Phase Boundary

Project scaffold, Supabase setup (Postgres + Auth + Storage), middleware routing infrastructure, and i18n framework. This phase delivers the infrastructure so every subsequent phase can build, deploy, and be tested end-to-end.

Requirements: ACCS-01 (account + profile), ACCS-07 (level assignment persists through checkout).

</domain>

<decisions>
## Implementation Decisions

### Lead-to-User Flow
- **D-01:** Email capture in the funnel creates a **lead record** in a `leads` table — NOT a Supabase Auth account. Auth account is created only after successful payment via Rebill.
- **D-02:** Lead records store **full assessment data**: email, all assessment answers, assigned level, funnel stage, timestamps. This enables back office visibility into non-converting leads.
- **D-03:** Auth method is **passwordless OTP via email** using Resend as custom SMTP. No passwords anywhere in the system.
- **D-04:** Social login via **Google** and **Facebook** SSO through Supabase Auth.
- **D-05:** Post-payment first login: user receives OTP email to authenticate for the first time. Seamless — no password setup step.

### Schema Scope
- **D-06:** **Progressive migrations** — Phase 1 builds only core tables (leads, users/profiles). Each subsequent phase adds its own tables via new migrations.
- **D-07:** Training content is **hybrid**: structure (mesocycle order, gating rules, session metadata) in DB tables; content descriptions as MDX or static files; videos hosted on Vimeo.

### Route Structure

#### Claude's Discretion
- App Router layout groups structure (public vs authenticated vs admin split)
- Whether admin is same Next.js app (/admin routes) or separate project
- URL-level organization

### Deployment Setup
- **D-08:** Vercel account exists. Supabase project needs to be created.
- **D-09:** **Dev + Prod only** — two environments. Vercel preview deploys for testing branches.
- **D-10:** No custom domain yet — use Vercel default URL initially.

### Resend Integration
- **D-11:** Resend account exists (paid). Sending domain **not yet verified** — needs DNS setup.
- **D-12:** Supabase Auth configured with Resend as custom SMTP for OTP delivery.

#### Claude's Discretion
- Email sender strategy (single vs multiple sender addresses)

### Supabase RLS Strategy

#### Claude's Discretion
- Admin access pattern (role column vs separate table)
- RLS policy granularity per table

### Rebill Integration Prep
- **D-13:** Rebill account exists with API keys available.
- **D-14:** Phase 1 should stub webhook endpoint and set up env vars for Rebill. Actual checkout integration is Phase 3.
- **D-15:** Payment methods TBD — will be decided during Phase 3 (Rebill Integration).

### Internationalization (i18n)
- **D-16:** i18n framework wired from day one. **Three locales**: `es-AR` (Argentina), `es-MX` (Mexico), `es` (generic Spanish fallback).
- **D-17:** The purpose is **regional Spanish variants** — modismos and phrasing differences, not just translation. Someone in Mexico sees Mexican expressions; someone in Argentina sees rioplatense.
- **D-18:** Locale detection via **IP geolocation / browser locale**, with user override option.
- **D-19:** Spanish only at launch — no English. But i18n infrastructure supports adding languages later.

</decisions>

<canonical_refs>
## Canonical References

**Downstream agents MUST read these before planning or implementing.**

No external specs — requirements fully captured in decisions above and in:

### Project Context
- `.planning/PROJECT.md` — Project vision, core value, constraints, key decisions
- `.planning/REQUIREMENTS.md` — v1 requirements with REQ-IDs (ACCS-01, ACCS-07 for this phase)
- `.planning/ROADMAP.md` — Phase structure, success criteria, dependency chain

### Research
- `.planning/research/STACK.md` — Technology stack recommendations (NOTE: update Clerk→Supabase, Stripe→Rebill, Neon→Supabase Postgres)
- `.planning/research/ARCHITECTURE.md` — System architecture, component boundaries, data flow
- `.planning/research/PITFALLS.md` — Critical mistakes to avoid (CVE-2025-29927 middleware bypass, webhook-based access)

</canonical_refs>

<code_context>
## Existing Code Insights

### Reusable Assets
- None — greenfield project, no existing code

### Established Patterns
- None — patterns will be established by this phase

### Integration Points
- Supabase project (to be created)
- Resend account (exists, domain verification needed)
- Rebill account (exists, API keys available)
- Vercel account (exists)

</code_context>

<specifics>
## Specific Ideas

- OTP via Resend is the primary auth method — the login experience should feel fast and clean
- Lead records must be rich enough for remarketing (full assessment data, not just email)
- Regional Spanish modismos are important — this isn't just i18n, it's localization. The app should feel local to each Spanish-speaking market.

</specifics>

<deferred>
## Deferred Ideas

None — discussion stayed within phase scope

</deferred>

---

*Phase: 01-foundation*
*Context gathered: 2026-04-02*
