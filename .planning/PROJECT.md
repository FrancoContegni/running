# Running Club Funnel & Web App

## What This Is

A conversion-optimized landing page, assessment funnel, and gated web application for an online running club subscription. Replaces an existing broken funnel (poorly structured landing page, post-payment assessment, Moodle-based content delivery) with a modern lead capture → level assessment → checkout → training platform experience. Users arrive from paid ads and flow through a polished funnel into a full-year coached training program.

## Core Value

Users can discover their running level before paying, then seamlessly purchase and access a structured annual training program with coaching, community, and education — all in one platform.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] High-converting landing page with strong value proposition, testimonials, and clear CTA
- [ ] Early email capture before assessment begins
- [ ] Detailed level assessment form (15+ questions: running history, goals, availability, injuries, metrics)
- [ ] 3 running levels (Beginner / Intermediate / Advanced) each mapping to a distinct annual training plan
- [ ] Intentional suspense delay before showing level results (build perceived value)
- [ ] Stripe checkout with monthly and annual subscription options
- [ ] Free trial: 1-month full experience limited to first mesocycle content
- [ ] Medical certificate upload gate — blocks all content access until uploaded and approved
- [ ] Gated web app with annual training plans organized by mesocycles
- [ ] Video content integration via Vimeo (technique, guidance, education per mesocycle)
- [ ] Live coaching session scheduling/access (Zoom/Meet)
- [ ] Nutrition sessions with professionals
- [ ] Community space (chat/forum) for athlete and coach interaction
- [ ] Content gating by subscription status, level, and mesocycle progression
- [ ] Full Meta Pixel integration with funnel event tracking
- [ ] Back office: lead management, user management, certificate approval, content access control, analytics
- [ ] Automated email sequences for leads who assessed but didn't convert
- [ ] Meta retargeting via custom audiences from pixel events
- [ ] Manual outreach capability from back office for dropped leads

### Out of Scope

- Mobile native app — web-first, responsive design only
- Building a custom video hosting platform — Vimeo handles hosting
- Building a custom chat/forum from scratch — integrate existing solution
- Building a custom email marketing platform — integrate with existing ESP
- Real-time coach messaging/DMs — community space covers interaction
- Automated training plan generation — plans are pre-built per level

## Context

**Current state:** Existing funnel is broken. Paid ads → poorly structured landing page → payment before assessment → unnecessary delay → content delivered through Moodle. The flow is inverted (users pay before knowing their level), value proposition is unclear, and the tech stack is outdated.

**Business model:** Subscription-based online running club. Revenue from monthly/annual subscriptions. Acquisition through paid Meta ads. Retention through quality content, coaching access, and community.

**Content structure:** Full-year training program divided into mesocycles (structured blocks). Each mesocycle contains weekly running plans with session details and progression, explanatory content about the phase's purpose, and Vimeo-hosted video content. Three distinct plans exist — one per level (Beginner, Intermediate, Advanced).

**Additional services:** Live coaching sessions via Zoom/Meet, nutrition sessions with professionals, community space for athlete/coach interaction. These are available to both trial and paid users.

**Free trial strategy:** 1-month trial provides full experience (training + coaching + community) but limits content to the first mesocycle only. Future training blocks remain locked. Designed to demonstrate full value while gating long-term progression behind payment.

**Medical certificate:** Required by the business. Blocks all content access until uploaded and approved by admin. Non-negotiable gate.

**Remarketing strategy:** Three-pronged approach — automated email sequences for funnel dropoffs, Meta pixel retargeting via custom audiences, and manual outreach from back office for high-value leads.

## Constraints

- **Tech stack**: Next.js on Vercel — non-negotiable
- **Backend/Auth/Storage**: Supabase (Postgres + Auth + Storage) — single platform for DB, auth, file storage
- **Payments**: Rebill — LATAM-focused payment processor, non-negotiable
- **Video hosting**: Vimeo — content already hosted there
- **Tracking**: Meta Pixel with full funnel events — critical for ad optimization
- **Live sessions**: Zoom/Meet — existing coach workflow, integrate don't replace
- **Scope**: Full funnel + web app must be live end-to-end before launching ads

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| Pre-payment assessment | Fix inverted flow — users know their level before paying, increasing trust and conversion | — Pending |
| Intentional result delay | Build perceived value and anticipation around the assessment result | — Pending |
| 1-month free trial with full access to first mesocycle | Demonstrate complete value (training + coaching + community) while gating progression | — Pending |
| Medical cert blocks all content | Business/legal requirement, not optional | — Pending |
| Monthly + annual pricing | Give users flexibility, incentivize annual commitment | — Pending |
| 3 distinct training plans per level | Each level (Beginner/Intermediate/Advanced) gets a tailored annual program | — Pending |
| Supabase over Clerk + Neon | Single platform for DB, auth, and file storage. Reduces integration surface, simplifies architecture. RLS ideal for content gating. | — Pending |
| Rebill over Stripe | LATAM-focused payment processor. Supports local payment methods for the target market. | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd:transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd:complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-04-02 after initialization*
