# Project Research Summary

**Project:** Online Running Club — Subscription Funnel + Gated Training Web App
**Domain:** Subscription SaaS funnel + gated content platform (fitness/coaching)
**Researched:** 2026-04-02
**Confidence:** HIGH

## Executive Summary

This is a subscription SaaS product with a heavy emphasis on conversion funnel design. The core innovation is a pre-payment level assessment quiz that personalises the purchase decision, replacing a broken status-quo flow where users self-select levels after paying. Expert practice for products of this type follows a clear pattern: Next.js App Router on Vercel with Stripe subscriptions, webhook-driven state sync, middleware-plus-server-component defence-in-depth for content gating, and dual-channel Meta tracking (Pixel + Conversions API) to power paid acquisition. The stack is well-established, the architecture patterns are proven, and the build order is dependency-constrained: Stripe must be working end-to-end before the member app can be tested at all.

The recommended approach builds the critical revenue path first (funnel → Stripe → account creation → cert gate → content access) before investing in polish. Three features are genuine differentiators that set this product apart from Runna and TrainingPeaks: the pre-payment assessment quiz with suspense reveal, the scoped 1-month free trial (mesocycle 1 only), and the medical certificate gate marketed as a quality signal rather than bureaucracy. A three-channel remarketing system (Meta Pixel, ESP drip sequences, back-office manual outreach) is required from day one — it cannot be retrofitted cleanly after the funnel is live.

The most significant risk is Meta's 2025 health and wellness tracking restrictions, which block lower-funnel conversion events for this category. Mitigation requires the Conversions API (server-side) to be architected alongside the browser Pixel from the start, with validated event deduplication. Secondary risks are the level assignment state boundary at Stripe checkout redirect (a known failure point in quiz-to-checkout funnels), and the medical cert gate becoming a silent churn machine if the wait-state UX is neglected. Both are preventable with deliberate design, not technical heroics.

---

## Key Findings

### Recommended Stack

The canonical stack for this project type in 2026 is Next.js 15 (App Router) + Drizzle ORM + Neon PostgreSQL on Vercel, confirmed by the official Next.js SaaS starter. Clerk is the clear choice for authentication because its Admin SDK maps directly to the back-office user and certificate management requirements, and its `publicMetadata` field is ideal for storing subscription status and cert approval state for edge-accessible JWT claims. Drizzle is preferred over Prisma for serverless deployments due to its 33KB vs 800KB bundle size, eliminating cold-start issues on Vercel's free tier.

**Core technologies:**
- **Next.js 15 (App Router):** Framework — Server Components reduce client JS; Server Actions eliminate checkout boilerplate; middleware handles auth gating at the edge
- **Drizzle ORM + Neon PostgreSQL:** Data layer — serverless-optimised, branch-per-preview-deployment, scale-to-zero for ad-burst traffic profile
- **Clerk:** Auth + user management — pre-built UI, Admin SDK for back office, `publicMetadata` for JWT claims, 10K MAU free tier
- **Stripe (Node SDK 21.x):** Payments — Checkout for payment pages, recurring price objects for monthly/annual plans, webhook-driven subscription state sync
- **React Hook Form 7 + Zod 3:** Forms — ref-based (minimal re-renders for 15+ question assessment), single schema shared client/server
- **TanStack Query 5 + Zustand 5:** State — TanStack Query for server/async state (subscription status, content); Zustand for UI state (assessment wizard progress across steps)
- **Resend + React Email 3:** Email — developer-first transactional email; React components for templates with dynamic assessment data
- **@vimeo/player 2:** Video — official SDK for playback control, completion tracking, domain-restriction enforcement
- **Vercel Blob:** File storage — zero-config for cert uploads; no HIPAA requirement makes S3 unnecessary
- **Meta Pixel (manual Script) + CAPI:** Tracking — no npm package; Next.js Script component + server-side Conversions API Route Handler

See `.planning/research/STACK.md` for full dependency list, installation commands, and alternatives considered.

### Expected Features

The product has a rich feature surface but a clear MVP boundary. The single most important design decision from feature research: the level assignment state must persist through the Stripe checkout redirect boundary — this is a documented failure point in quiz-to-checkout funnels and must be addressed architecturally, not as an afterthought.

**Must have — table stakes (users expect these at launch):**
- Landing page with clear value proposition, testimonials, and CTA — cold paid ad traffic needs immediate clarity
- Structured training plans organised by mesocycle with level differentiation (Beginner/Intermediate/Advanced)
- Video content per session/mesocycle via Vimeo embeds
- Mobile-responsive experience — most traffic arrives from Meta mobile ads
- Account management with Stripe customer portal for billing self-service
- Progress visibility through the annual plan
- Live coaching session scheduling and calendar access
- Community space (integrated third-party, not custom-built)
- Secure checkout with Stripe-branded UI

**Should have — differentiators (competitive advantage, drive conversion and reduce churn):**
- Pre-payment level assessment quiz (15+ questions) with intentional suspense delay and reveal — the core funnel innovation
- Early email capture before quiz begins — lead captured before any commitment
- 1-month free trial scoped to mesocycle 1 only — shows depth, not just width
- Medical certificate gate marketed as a quality/safety signal
- Three-channel remarketing: Meta Pixel events, ESP automated drip, back-office manual outreach queue
- Sequential mesocycle unlock (prevents overwhelm, maintains anticipation)
- Nutrition sessions with professionals

**Defer to v2+:**
- Wearable/GPS integrations (Garmin, Strava) — only if churn data shows tracking disconnection is a driver
- Per-user progress analytics dashboard — validate demand before data model investment
- Referral/affiliate program — needs a member base first
- AI chatbot — undermines human coaching value proposition

See `.planning/research/FEATURES.md` for full feature dependency graph, MVP definition, and competitor matrix.

### Architecture Approach

The architecture follows a clear zone separation: public unauthenticated zone (landing, assessment funnel, Stripe Checkout), application layer with middleware-first route guarding, member app, and admin panel. The key architectural principle is webhook-driven subscription state sync — the app reads from its own PostgreSQL `subscriptions` table; Stripe webhooks keep it in sync. The app never queries Stripe at render time. Content gating is defence-in-depth: middleware handles routing (fast, JWT-claim-based) and Server Components handle resource-level access verification (accurate, DB-sourced). Neither layer trusts the other as the sole authority.

**Major components:**
1. **Assessment Funnel** — multi-step quiz, email capture → DB lead persist → level computation → Stripe Checkout handoff
2. **Stripe Webhook Handler** (`/api/webhooks/stripe`) — single source of subscription state truth; idempotent event processing; activates/updates/cancels subscriptions
3. **Middleware** (`middleware.ts`, Edge runtime) — reads JWT claims for auth + subscription status + cert approval; redirects unauthorized requests before any page renders
4. **Content Gate** (Server Component layer) — re-validates subscription, mesocycle unlock, and cert status from DB before returning any content
5. **Medical Cert Gate** — upload UI → Vercel Blob → admin approval queue → cert status update → JWT refresh
6. **Admin Panel** (`/admin/*`) — certificate approval queue, lead management with manual outreach trigger, user management, basic analytics
7. **Meta Pixel + CAPI** — dual-fire all funnel events; shared `event_id` for deduplication; server-side CAPI via Route Handler hides access token

See `.planning/research/ARCHITECTURE.md` for full system diagram, data flow maps, and recommended project structure.

### Critical Pitfalls

Nine pitfalls were identified; five are genuinely dangerous (HIGH severity). All are preventable if addressed in the correct phase.

1. **Granting access on Stripe checkout redirect instead of webhook** — Access must gate on `subscription.status === 'trialing'` or `'active'` from the webhook payload, NOT from the redirect URL. The redirect fires even on pending/failed payments. Never use the success page as the access trigger.

2. **Next.js middleware as sole security boundary (CVE-2025-29927, CVSS 9.1)** — A crafted `x-middleware-subrequest` header bypasses middleware entirely. Pin Next.js to >= 15.2.3. Add server-side subscription and entitlement checks in every Route Handler and Server Action independent of middleware.

3. **Meta Pixel + CAPI events without shared `event_id`** — Without deduplication, Meta counts conversions twice. Inflated ROAS corrupts ad spend optimisation. Generate `event_id` server-side; pass to both browser Pixel and server CAPI call. Implement this before any events are wired — retrofitting is error-prone.

4. **Medical cert gate as a silent churn machine** — Users who pay and hit an invisible gate with no feedback cancel silently. Disclose cert requirement pre-checkout. Build a meaningful pending state (show upcoming content, community access). Notify immediately on approval or rejection with rejection reason. Admin queue must have SLA alerts for unreviewed certs.

5. **Assessment abandonment from front-loading all questions** — Showing a 15-step progress bar from step 1 triggers ~80% abandonment. Group into 3-4 sections. Show section-level progress only. Capture email BEFORE the assessment starts so abandoners enter the remarketing pipeline.

Secondary pitfalls to watch: webhook idempotency (missing `stripe_events` table), Vimeo domain privacy misconfiguration (leaving videos on "Unlisted" makes them publicly accessible), and content gating enforced only in UI (API routes must re-validate level and subscription from DB, never trust client-passed values).

See `.planning/research/PITFALLS.md` for full pitfall descriptions, warning signs, recovery strategies, and verification checklist.

---

## Implications for Roadmap

Based on the dependency chains identified across all four research files, the build order is not negotiable. The Stripe happy path (checkout → webhook → user created → redirect) must exist before the member app can be tested at all. Auth and middleware must exist before any protected route. The cert gate requires both file storage and the admin cert queue to be live simultaneously. Architecture research explicitly documents this as the primary failure mode when phases are sequenced incorrectly.

### Phase 1: Foundation
**Rationale:** Nothing else works without auth, database schema, and routing infrastructure. Middleware must be wired (even with stub checks) before any protected route is built. CVE-2025-29927 patch must be pinned from the first commit.
**Delivers:** Project scaffold, database schema (users, leads, subscriptions, content, certificates), Clerk auth layer, middleware route matcher with JWT claim reading, Drizzle migrations.
**Addresses:** Auth/session table stakes; sets up the data model that all other phases depend on.
**Avoids:** CVE-2025-29927 (pin Next.js >= 15.2.3 at project creation); single-layer access control anti-pattern (design defence-in-depth from the start).
**Research flag:** Standard patterns — well-documented Next.js + Clerk + Drizzle + Neon setup; skip phase research.

### Phase 2: Conversion Funnel
**Rationale:** The funnel is the revenue entry point and has no dependency on the member app. Build it second so it can be tested independently. Email capture must come before assessment, and lead persistence must happen at email capture — not at checkout — or the remarketing pipeline is broken from launch.
**Delivers:** Landing page with Meta Pixel init, email capture form, multi-step assessment quiz (Zustand state, React Hook Form + Zod per step), level computation, suspense delay + result reveal, lead persistence to DB (`/api/assessment/submit`), ESP drip sequence trigger, CTA to Stripe Checkout.
**Uses:** Zustand for wizard state, React Hook Form + Zod for per-step validation, Resend + React Email for drip trigger, TanStack Query for any async data.
**Avoids:** Assessment abandonment pitfall (section-grouped progress, email captured before quiz); lead persistence anti-pattern (partial save to DB at email capture, not after checkout).
**Research flag:** Meta Pixel health/wellness restrictions need validation before event wiring — run `/gsd:research-phase` on Meta Pixel tracking to confirm compliant event names for this category.

### Phase 3: Stripe Integration
**Rationale:** The Stripe happy path is the single most critical unblocking dependency in the entire project. Until checkout → webhook → user created works end-to-end (in test mode), no downstream phase can be tested. Level assignment state persistence through the Stripe redirect must be solved here — not in a later "cleanup" phase.
**Delivers:** Stripe Checkout session creation (monthly + annual prices, 1-month free trial with `payment_method_collection: 'always'`), webhook handler (`/api/webhooks/stripe`) with full subscription state machine, idempotent event processing (`stripe_events` table), post-checkout user account creation + auth session, redirect to cert upload. Meta CAPI dual-fire for Purchase and InitiateCheckout events with shared `event_id`.
**Avoids:** Access-on-redirect pitfall (webhook is the gate, not the redirect page); non-idempotent webhook processing; trial-to-paid conversion friction (collect payment method at trial signup); Meta deduplication failure (event_id shared from this phase forward).
**Research flag:** Standard patterns — Stripe Checkout + webhooks in Next.js App Router are extremely well-documented; skip phase research. Stripe API version must be pinned in code (`2025-06-30.basil` or current stable).

### Phase 4: Onboarding Gate
**Rationale:** The cert gate blocks content access and must be complete before the member app is useful. The admin cert queue must go live simultaneously with the upload UI — an upload UI with no admin queue means users are permanently blocked. This phase delivers the first human-to-user interaction moment in the product.
**Delivers:** Medical cert upload UI with mobile camera support (Vercel Blob client-upload flow), cert status tracking in DB (`pending | approved | rejected`), admin cert approval queue with timestamps + SLA alerts, cert approved/rejected email notifications to user (Resend), cert status sync to Clerk `publicMetadata`, middleware cert check wired (not stubbed).
**Avoids:** Medical cert silent churn pitfall — pending state UI showing upcoming content, community access during wait, email notifications for both approval and rejection with rejection reason.
**Research flag:** Standard patterns — Vercel Blob upload flow is well-documented; skip phase research.

### Phase 5: Member App (Gated Content)
**Rationale:** The product users are paying for. Can only be built after Phases 1-4 are complete. Vimeo domain privacy must be configured on every video before any content is accessible — not after.
**Delivers:** Training dashboard, mesocycle content pages per level (Beginner/Intermediate/Advanced), Vimeo player wrapper (`@vimeo/player`, domain-restricted), mesocycle unlock logic (trial = mesocycle 1 only; paid = sequential unlock), live coaching session page with Zoom/Meet links, community space integration (Discord or Circle.so embed), account page with Stripe customer portal redirect.
**Avoids:** Vimeo public access pitfall (set domain-level privacy on all videos before launch; verify with incognito test); content gating enforced only in UI (every Server Component and API route re-validates level + subscription from DB, never trusts client-passed values).
**Research flag:** Vimeo domain-privacy behaviour with `@vimeo/player` oEmbed needs early integration testing — consider a research spike if first integration attempt surfaces issues.

### Phase 6: Admin Panel
**Rationale:** Back office can be partially stubbed in Phase 4 (cert queue) and completed here. It does not block member UX. Build it last among core phases to ensure the admin team can operate without blind spots before the first paid campaign.
**Delivers:** User management, lead management view (assessment completers who did not convert, with level result), manual outreach trigger, content management (mesocycle/video administration), basic analytics + funnel visibility.
**Avoids:** Admin operating blind during the first campaign; lead data being available but inaccessible.
**Research flag:** Standard patterns — internal admin UI with Drizzle + shadcn/ui table components; skip phase research.

### Phase 7: Remarketing
**Rationale:** The Meta Pixel is initialised in Phase 2, but full audience segmentation and email automation are configured and validated here. This phase completes the three-channel remarketing system required for paid acquisition.
**Delivers:** Full Meta Pixel event coverage validation (Events Manager deduplication confirmation), Meta custom audiences from funnel events, ESP automated drip sequences (drop-off nurture, trial-end sequence at Day 21 + Day 28 + Day 30), back-office manual outreach UI improvements.
**Avoids:** Meta double-counting (verify deduplication column before first live campaign); trial-to-paid friction (Day 21/28 email sequence live and tested before first trial expires).
**Research flag:** Meta health/wellness ad category restrictions require dedicated validation — confirm which events are permissible for this category in Events Manager before spending on campaigns.

---

### Phase Ordering Rationale

- Foundation must precede everything — database schema, auth, and routing are the substrate all other phases run on.
- Funnel precedes Stripe — the assessment and email capture can be built and tested without payment infrastructure; this lets content/copy be validated before payment logic is introduced.
- Stripe is the single most blocking dependency — nothing downstream (onboarding, member app, admin) can be end-to-end tested until the Stripe happy path works.
- Cert gate and admin cert queue are developed together in Phase 4 — deploying one without the other creates a dead-end for users.
- Member app comes after the gate infrastructure is proven — prevents rebuilding content access logic after gate logic changes.
- Admin panel and remarketing are last because they do not block the user experience; they support operations and acquisition optimisation once the product is functional.

### Research Flags

Phases likely needing deeper research during planning:
- **Phase 2 (Funnel):** Meta Pixel health/wellness event restrictions — confirm compliant event names and tracking approach for fitness subscription products before wiring any events. This is flagged LOW confidence in FEATURES.md and is a known 2025 policy change.
- **Phase 5 (Member App):** Vimeo oEmbed + domain-privacy interaction with `@vimeo/player` SDK — the integration has MEDIUM confidence in ARCHITECTURE.md; test early or research the specific oEmbed header requirements for domain-private videos.
- **Phase 7 (Remarketing):** Meta custom audience creation for health/wellness category — policy restrictions may limit retargeting event types; validate before campaign spend.

Phases with standard patterns (skip research-phase):
- **Phase 1 (Foundation):** Next.js + Clerk + Drizzle + Neon is the canonical stack with official documentation and reference implementations.
- **Phase 3 (Stripe):** Stripe Checkout + subscriptions + webhooks in Next.js App Router is extremely well-documented with official guides and reference implementations.
- **Phase 4 (Onboarding Gate):** Vercel Blob upload flow is first-party documented; cert state machine is straightforward.
- **Phase 6 (Admin Panel):** Internal CRUD admin with shadcn/ui components follows standard patterns.

---

## Confidence Assessment

| Area | Confidence | Notes |
|------|------------|-------|
| Stack | HIGH | Core stack (Next.js, Clerk, Drizzle, Stripe, Neon) confirmed by official Next.js SaaS starter and Vercel first-party recommendations. Auth.js instability confirmed by multiple sources. Community and integrations are MEDIUM. |
| Features | HIGH (core), MEDIUM (competitive landscape), LOW (Meta health restrictions) | Table-stakes and MVP definition are solid. Meta Pixel health/wellness restrictions are confirmed as a real policy change but specific compliant event names are LOW confidence — needs validation in Events Manager. |
| Architecture | HIGH (core patterns), MEDIUM (specific integrations) | Middleware-first gating, webhook state sync, and dual-fire Meta tracking are well-established patterns. Vimeo oEmbed domain-privacy interaction is MEDIUM — test early. |
| Pitfalls | HIGH | Most pitfalls verified against official Stripe docs, official Next.js security guidance, and published CVE data (CVE-2025-29927). UX pitfall statistics are MEDIUM. |

**Overall confidence:** HIGH

### Gaps to Address

- **Meta health/wellness event restrictions:** Exactly which conversion events (Purchase, InitiateCheckout) are blocked for this category in Meta Ads Manager is LOW confidence. Run a validation check in Meta Events Manager before any campaign spend. Design the event taxonomy to use compliant names from the start.
- **Level assignment state at Stripe redirect boundary:** The technical mechanism for persisting the level result through the Stripe hosted Checkout redirect is not specified in research. Options include: pre-creating a DB user record before redirecting to Checkout (attaching level to the pending record), or using Stripe Checkout's `metadata` field to carry the level through the session. Validate the chosen approach with a Stripe test-mode integration spike early in Phase 3.
- **Vimeo oEmbed domain-privacy header behaviour:** The Vimeo docs confirm that oEmbed requests for domain-private videos require the `Referer` header, but how `@vimeo/player` handles this server-side is not verified. Test this integration before committing to the video architecture in Phase 5.
- **Content readiness timeline:** The gated training content (3 levels × annual mesocycle plan) is a non-technical dependency. FEATURES.md recommends shipping mesocycles 1–3 first and populating the full year before trial conversions reach mesocycle 2. This is a production timeline risk, not a build risk — flag it for project planning.

---

## Sources

### Primary (HIGH confidence)
- [github.com/nextjs/saas-starter](https://github.com/nextjs/saas-starter) — Canonical Next.js SaaS reference stack: Drizzle + Neon + shadcn/ui
- [Stripe webhooks docs](https://docs.stripe.com/billing/subscriptions/webhooks) — Webhook event handling, subscription lifecycle
- [Stripe free trial docs](https://docs.stripe.com/billing/subscriptions/trials/free-trials) — Trial configuration, payment method collection
- [CVE-2025-29927 — ProjectDiscovery](https://projectdiscovery.io/blog/nextjs-middleware-authorization-bypass) — Middleware bypass vulnerability, patched versions
- [Next.js security blog](https://nextjs.org/blog/security-nextjs-server-components-actions) — Official Next.js security guidance
- [Vimeo domain-level privacy](https://help.vimeo.com/hc/en-us/articles/30030693052305-How-do-I-set-up-domain-level-privacy) — Domain restriction configuration
- [Next.js Middleware docs](https://nextjs.org/docs/app/building-your-application/routing/middleware) — Route guard patterns

### Secondary (MEDIUM confidence)
- [makerkit.dev/blog: Drizzle vs Prisma](https://makerkit.dev/blog/tutorials/drizzle-vs-prisma) — Serverless bundle size comparison
- [Stripe Next.js 15 complete guide](https://www.pedroalonso.net/blog/stripe-nextjs-complete-guide-2025/) — Server Actions for checkout, Route Handlers for webhooks
- [Meta Pixel + CAPI guide](https://blog.funnelfox.com/meta-pixel-and-conversions-api/) — Dual-fire architecture, deduplication
- [Polar Analytics: Meta health/wellness restrictions 2025](https://www.polaranalytics.com/post/2025-metas-tracking-restrictions-for-health-wellness-are-here----heres-how-to-fix-it) — Event-level restrictions for health/wellness category
- [RevenueCat: State of Subscription Apps 2025](https://www.revenuecat.com/state-of-subscription-apps-2025/) — Trial conversion benchmarks, churn analysis
- [Reform: Multi-step form drop-off rates](https://www.reform.app/blog/multi-step-form-drop-off-rates-how-to-reduce-them) — Assessment abandonment statistics
- [Vercel Next.js subscription payments (reference)](https://github.com/vercel/nextjs-subscription-payments) — Reference implementation for subscription patterns

### Tertiary (LOW confidence)
- [Clerk pricing 2025 analysis](https://www.getmonetizely.com/articles/clerk-pricing-in-2025-how-the-free-tier-really-compares-to-paid-plans) — Third-party pricing analysis; validate directly at clerk.com/pricing before committing
- [Meta Pixel Next.js App Router guide](https://instincthub.com/blog/how-to-add-meta-pixel-facebook-pixel-to-nextjs-app-router-full-step-by-step-tutorial) — Script component pattern confirmed but health/wellness compliance not addressed
- [Auth.js merged into Better Auth](https://news.ycombinator.com/item?id=45389293) — Confirms Auth.js instability; basis for Clerk recommendation

---

*Research completed: 2026-04-02*
*Ready for roadmap: yes*
