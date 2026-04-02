# Architecture Research

**Domain:** Subscription funnel + gated content platform (online fitness/coaching)
**Researched:** 2026-04-02
**Confidence:** HIGH (core patterns well-established; specific integrations MEDIUM)

---

## Standard Architecture

### System Overview

```
┌──────────────────────────────────────────────────────────────────────────┐
│                        PUBLIC ZONE (unauthenticated)                      │
│  ┌──────────────┐  ┌──────────────────────────────┐  ┌────────────────┐  │
│  │ Landing Page │  │  Assessment Funnel (multi-    │  │  Stripe        │  │
│  │  + Meta Px   │  │  step: email capture → quiz   │  │  Checkout      │  │
│  │              │  │  → result reveal → CTA)       │  │  (hosted)      │  │
│  └──────┬───────┘  └──────────────┬───────────────┘  └───────┬────────┘  │
│         │                         │                           │           │
│         │        [Lead captured]  │          [Payment success]│           │
└─────────┼─────────────────────────┼───────────────────────────┼───────────┘
          │                         │                           │
          ▼                         ▼                           ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                        APPLICATION LAYER (Next.js on Vercel)             │
│                                                                          │
│  ┌────────────────────────────────────────────────────────────────────┐  │
│  │                     middleware.ts (Edge)                            │  │
│  │  Route guard: auth check → subscription status → cert approval     │  │
│  └──────────────────────────────┬─────────────────────────────────────┘  │
│                                 │                                        │
│         ┌───────────────────────┼────────────────────────┐              │
│         ▼                       ▼                         ▼              │
│  ┌─────────────┐  ┌─────────────────────────┐  ┌──────────────────┐    │
│  │  Auth Layer  │  │     Member Web App      │  │   Admin Panel    │    │
│  │  (sessions) │  │  Dashboard + Training   │  │  /admin/*        │    │
│  │  /auth/*    │  │  Content + Community    │  │  (role=admin)    │    │
│  └──────┬──────┘  └────────────┬────────────┘  └────────┬─────────┘    │
│         │                      │                         │              │
└─────────┼──────────────────────┼─────────────────────────┼──────────────┘
          │                      │                         │
          ▼                      ▼                         ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                        DATA + SERVICES LAYER                              │
│                                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌─────────────┐  │
│  │  PostgreSQL  │  │    Stripe    │  │    Vimeo     │  │ Meta CAPI   │  │
│  │  (Vercel PG  │  │  (payments + │  │  (video      │  │ (server-    │  │
│  │  or Supabase)│  │   webhooks)  │  │   hosting)   │  │  side px)   │  │
│  └──────────────┘  └──────────────┘  └──────────────┘  └─────────────┘  │
│                                                                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐                   │
│  │     ESP      │  │  File Store  │  │ Zoom / Meet  │                   │
│  │  (email      │  │  (Vercel     │  │  (live       │                   │
│  │   sequences) │  │   Blob /S3)  │  │   sessions)  │                   │
│  └──────────────┘  └──────────────┘  └──────────────┘                   │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## Component Responsibilities

| Component | Responsibility | Communicates With |
|-----------|----------------|-------------------|
| Landing Page | Value proposition, testimonials, CTA, Meta Pixel init | Assessment Funnel, Meta Pixel |
| Assessment Funnel | Multi-step quiz, email capture, level computation, result reveal | DB (lead save), ESP (drip start), Stripe Checkout |
| Stripe Checkout | Payment collection, trial setup | Stripe (hosted), webhook back to app |
| Webhook Handler (`/api/webhooks/stripe`) | Sync Stripe subscription events to DB; single source of state truth | Stripe → DB |
| Auth Layer | Session management, login/logout, post-payment account creation | DB (users table), middleware |
| Middleware (`middleware.ts`) | Pre-render route guard: is user authed? subscription active? cert approved? | Session cookie, DB subscription row |
| Member App | Training dashboard, mesocycle content, video playback, session links, community | DB (content + progress), Vimeo embed, Zoom/Meet links |
| Content Gate | Checks: subscription tier, mesocycle unlock, cert approval status, trial limits | DB (subscription + cert status) |
| Medical Cert Gate | Cert upload UI, pending state, blocks all content until admin approves | File Store (upload), DB (cert_status), Admin Panel |
| Admin Panel | Lead management, user management, cert approval, content config, manual outreach | DB (full read/write), ESP (trigger manual sequences) |
| Meta Pixel + CAPI | Dual-fire events: browser pixel + server-side Conversions API for funnel events | Meta Conversions API endpoint, browser pixel |
| ESP Integration | Drip sequences for abandoned leads, triggered by assessment without purchase | ESP (Resend / Postmark / Mailchimp) |

---

## Recommended Project Structure

```
src/
├── app/
│   ├── (public)/                   # Unauthenticated routes — no session required
│   │   ├── page.tsx                # Landing page
│   │   ├── assessment/
│   │   │   └── page.tsx            # Multi-step assessment funnel
│   │   └── checkout/
│   │       ├── success/page.tsx    # Post-payment redirect handler
│   │       └── cancel/page.tsx
│   │
│   ├── (auth)/                     # Login / signup / password reset
│   │   └── login/page.tsx
│   │
│   ├── (app)/                      # Gated member area — middleware enforces auth + sub + cert
│   │   ├── layout.tsx              # Cert gate check, subscription check
│   │   ├── dashboard/page.tsx      # Training overview
│   │   ├── training/
│   │   │   ├── [level]/            # beginner | intermediate | advanced
│   │   │   │   └── [mesocycle]/
│   │   │   │       └── page.tsx    # Mesocycle content + videos
│   │   ├── sessions/page.tsx       # Live coaching + nutrition session links
│   │   ├── community/page.tsx      # Community integration (embed)
│   │   ├── onboarding/
│   │   │   └── cert-upload/page.tsx  # Medical cert upload (required after signup)
│   │   └── account/page.tsx        # Billing portal redirect, profile
│   │
│   ├── admin/                      # Back office — role=admin only
│   │   ├── layout.tsx              # Admin RBAC check
│   │   ├── page.tsx                # Dashboard / analytics overview
│   │   ├── leads/page.tsx          # Assessment leads, drop-off, manual outreach
│   │   ├── users/page.tsx          # Member management
│   │   ├── certificates/page.tsx   # Cert approval queue
│   │   └── content/page.tsx        # Content management (mesocycles, videos)
│   │
│   └── api/
│       ├── webhooks/
│       │   └── stripe/route.ts     # Stripe webhook (MUST be API route, not Server Action)
│       ├── pixel/
│       │   └── event/route.ts      # Server-side Meta Conversions API proxy
│       └── assessment/
│           └── submit/route.ts     # Save lead, trigger ESP, compute level
│
├── components/
│   ├── ui/                         # Shadcn/Radix primitives
│   ├── funnel/                     # Assessment steps, result reveal, email capture
│   ├── training/                   # Mesocycle cards, Vimeo player wrapper, progress
│   └── admin/                      # Cert approval cards, lead table, user table
│
├── lib/
│   ├── stripe.ts                   # Stripe client, checkout session factory
│   ├── vimeo.ts                    # Vimeo embed helper, domain-restriction config
│   ├── auth.ts                     # Session helpers (Auth.js / Lucia)
│   ├── db/                         # Database client + query functions
│   │   ├── client.ts
│   │   ├── users.ts
│   │   ├── subscriptions.ts
│   │   ├── leads.ts
│   │   └── content.ts
│   ├── meta-pixel.ts               # Browser pixel event helper
│   └── meta-capi.ts                # Server-side Conversions API sender
│
└── middleware.ts                   # Route protection (Edge runtime)
```

### Structure Rationale

- `(public)/` vs `(app)/`: Route groups isolate auth requirements. Public routes never check session; app routes always do, enforced by a single middleware matcher.
- `admin/` outside route groups: Separate layout enforces `role=admin` check independently from member auth.
- `api/webhooks/stripe/`: Stripe webhooks MUST be API Route Handlers (not Server Actions) — Stripe calls them asynchronously from outside Next.js.
- `lib/db/`: Query functions co-located by domain entity, not by page. Keeps data access testable and reusable across Server Components and Route Handlers.
- `components/funnel/`, `components/training/`: Feature-scoped components prevent bleed between zones.

---

## Architectural Patterns

### Pattern 1: Middleware-First Route Guard

**What:** A single `middleware.ts` at project root intercepts every request before any page renders. It reads the session cookie and the user's subscription/cert row (or a cached JWT claim) and redirects unauthorized requests.

**When to use:** Any route requiring auth, subscription status, or cert approval. This is the canonical Next.js pattern for gated SaaS apps (confirmed in Next.js docs and Auth.js docs).

**Trade-offs:** Edge runtime has no direct DB access — store minimal required claims (subscription_status, cert_approved, role) in the session token/JWT so middleware can check without a DB round-trip.

```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const session = getSessionFromCookie(request)

  // Not logged in → redirect to login
  if (!session) return redirectToLogin(request)

  // Cert not approved → redirect to cert upload (except for cert upload route itself)
  if (session.cert_status !== 'approved' && isAppRoute(request)) {
    return redirectToCertUpload(request)
  }

  // Subscription inactive → redirect to checkout
  if (!isSubscriptionActive(session) && isAppRoute(request)) {
    return redirectToCheckout(request)
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/dashboard/:path*', '/training/:path*', '/sessions/:path*', '/community/:path*', '/account/:path*']
}
```

### Pattern 2: Webhook-Driven Subscription State Sync

**What:** Your database is the source of truth your app reads from. Stripe is the source of truth Stripe reads from. Webhooks keep them synchronized. The app never queries Stripe at render time — it reads the local `subscriptions` table.

**When to use:** Every Stripe event that changes access (subscription created, renewed, cancelled, payment failed, plan changed).

**Trade-offs:** Webhooks can be delayed or delivered out of order. Implement idempotency using `event.id` — check if already processed before writing. Handle `past_due` with a grace period (3-5 days) rather than immediate lockout.

```typescript
// app/api/webhooks/stripe/route.ts
export async function POST(req: Request) {
  const sig = req.headers.get('stripe-signature')!
  const body = await req.text()  // raw body required for signature verification

  let event: Stripe.Event
  try {
    event = stripe.webhooks.constructEvent(body, sig, process.env.STRIPE_WEBHOOK_SECRET!)
  } catch { return new Response('Signature invalid', { status: 400 }) }

  // Idempotency: skip if already processed
  if (await isEventProcessed(event.id)) return new Response('OK')

  switch (event.type) {
    case 'checkout.session.completed':   await activateSubscription(event.data.object); break
    case 'invoice.paid':                 await renewSubscription(event.data.object); break
    case 'invoice.payment_failed':       await markPaymentFailed(event.data.object); break
    case 'customer.subscription.deleted': await cancelSubscription(event.data.object); break
    case 'customer.subscription.updated': await updateSubscription(event.data.object); break
  }

  await markEventProcessed(event.id)
  return new Response('OK')
}
```

### Pattern 3: Dual-Fire Meta Tracking (Pixel + CAPI)

**What:** Fire every conversion event twice — once in the browser via the Meta Pixel script, and once server-side via the Meta Conversions API. Meta deduplicates using a shared `event_id`. This combination improves signal accuracy by ~13% vs Pixel alone and survives iOS privacy restrictions and ad blockers.

**When to use:** All funnel events: PageView, Lead (email capture), InitiateCheckout, Purchase, and custom events (AssessmentCompleted, LevelRevealed).

**Trade-offs:** Doubles tracking implementation surface. Server-side requires hashing PII (email, phone) with SHA-256 before sending.

```typescript
// Server-side CAPI call from assessment submit handler
async function fireServerEvent(eventName: string, userData: UserData, eventId: string) {
  await fetch('https://graph.facebook.com/v19.0/{PIXEL_ID}/events', {
    method: 'POST',
    body: JSON.stringify({
      data: [{
        event_name: eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId,           // matches client-side event_id for dedup
        user_data: {
          em: hashSHA256(userData.email),
          ph: hashSHA256(userData.phone),
          client_ip_address: userData.ip,
          client_user_agent: userData.userAgent,
        },
        action_source: 'website',
      }],
      access_token: process.env.META_ACCESS_TOKEN
    })
  })
}
```

### Pattern 4: Content Gate — Server-Side Rendering with Access Check

**What:** Every gated page (training content, session links) checks access conditions server-side in the Server Component before rendering any content. No client-side conditional rendering of sensitive data — the HTML never contains gated content for unauthorized users.

**When to use:** All mesocycle pages, video embed pages. Pair with middleware for defense in depth (middleware blocks the route; Server Component validates the specific resource).

**Trade-offs:** Slightly more DB queries per render, but eliminates risk of client-side content leakage.

```typescript
// app/(app)/training/[level]/[mesocycle]/page.tsx
export default async function MesocyclePage({ params }) {
  const session = await getSession()
  const user = await getUserWithSubscription(session.userId)

  // Check mesocycle unlock (trial = only mesocycle 1)
  if (!isMesocycleUnlocked(user.subscription, params.mesocycle)) {
    redirect('/dashboard?locked=true')
  }

  // Fetch content only after access confirmed
  const content = await getMesocycleContent(params.level, params.mesocycle)
  return <MesocycleView content={content} />
}
```

---

## Data Flow

### Funnel Conversion Flow

```
User visits landing page
    ↓
Meta Pixel fires: PageView
    ↓
User clicks CTA → Assessment starts
    ↓
Step 1: Email capture form submitted
    → POST /api/assessment/submit (save Lead to DB)
    → ESP triggered: start lead drip sequence
    → Meta Pixel + CAPI: Lead event (shared event_id)
    ↓
Steps 2–N: Assessment questions (client-side state, no DB writes)
    ↓
"Computing result..." delay (intentional 3-5s UX)
    ↓
Level result revealed (Beginner / Intermediate / Advanced)
    → DB: update Lead row with level + answers
    → Meta Pixel + CAPI: AssessmentCompleted event
    ↓
User clicks "Join Now" → Stripe Checkout (hosted)
    → Meta Pixel: InitiateCheckout
    ↓
Stripe processes payment
    ↓
Stripe fires webhook → POST /api/webhooks/stripe
    → DB: create User + Subscription row (status=active, level=X, trial=true)
    → ESP: drip cancelled (user converted)
    ↓
Stripe redirects to /checkout/success
    → Auth session created for new user
    → Meta Pixel + CAPI: Purchase event
    ↓
Redirect to /onboarding/cert-upload (medical cert required)
```

### Gated Content Access Flow

```
User requests /training/beginner/mesocycle-2
    ↓
middleware.ts (Edge):
    → Read session JWT claims
    → cert_status !== 'approved' → redirect /onboarding/cert-upload
    → subscription_status not in ['active','trialing'] → redirect /account
    → pass
    ↓
Server Component renders:
    → getSession() → getUserWithSubscription()
    → isMesocycleUnlocked(subscription, 'mesocycle-2')
        - trial users: only mesocycle-1 unlocked
        - active paid: all mesocycles unlocked in sequence
    → if locked: redirect /dashboard?locked=true
    ↓
Content fetched server-side (no sensitive data in initial HTML for locked users)
    ↓
Vimeo Player rendered via @vimeo/player (domain-restricted embed)
    → Video privacy set to "specific domains only" in Vimeo settings
    → Referer header matches whitelisted domain → embed works
```

### Medical Certificate Approval Flow

```
User completes checkout → arrives at /onboarding/cert-upload
    ↓
Uploads PDF/image → POST to file storage (Vercel Blob / S3)
    → DB: set cert_status = 'pending', cert_url = [storage URL]
    ↓
Admin sees pending cert in /admin/certificates queue
    → Views document
    → Clicks Approve or Reject
    → DB: set cert_status = 'approved' | 'rejected'
    → Session JWT invalidated → next request reissues JWT with updated cert_status claim
    ↓
User next request: middleware reads cert_status = 'approved' → allows access
```

### Stripe Subscription State Machine

```
[no subscription]
    → checkout.session.completed → [trialing | active]
    
[trialing]
    → invoice.paid → [active]
    → trial_end without payment → [canceled]
    
[active]
    → invoice.payment_failed → [past_due]  (grace period: 3-5 days full access)
    → customer.subscription.deleted → [canceled]
    → customer.subscription.updated → [active | past_due | canceled]
    
[past_due]
    → invoice.paid → [active]
    → grace period expires → access revoked (app logic, not Stripe)
    
[canceled]
    → user must re-subscribe via checkout
```

---

## Suggested Build Order

The system has hard dependency chains. Build in this sequence to avoid rework:

```
Phase 1 — Foundation (nothing works without this)
  1. Database schema: users, leads, subscriptions, content, certificates
  2. Auth layer: session management, login/logout
  3. Middleware: route matcher + JWT claim reading (stub checks initially)

Phase 2 — Funnel (public, no auth needed)
  4. Landing page + Meta Pixel init
  5. Assessment form: multi-step, email capture, level computation
  6. Lead persistence (/api/assessment/submit) + ESP drip trigger
  7. Stripe Checkout: create session, success/cancel redirects
  8. Stripe webhook handler: subscription activation → DB sync
  9. Post-checkout: user account creation, auth session, redirect to cert upload
  10. Meta CAPI: dual-fire events throughout funnel

Phase 3 — Onboarding gate
  11. Medical cert upload UI + file storage
  12. Admin cert approval queue (/admin/certificates)
  13. Middleware: wire cert_status check

Phase 4 — Member App
  14. Training content DB schema: mesocycles, sessions, video refs
  15. Dashboard page
  16. Mesocycle content pages + Vimeo embed
  17. Mesocycle unlock logic (trial vs paid gating)
  18. Live session page (Zoom/Meet link display)
  19. Community integration (embed third-party solution)

Phase 5 — Admin Panel
  20. User management
  21. Lead management + manual outreach trigger
  22. Analytics overview

Phase 6 — Remarketing
  23. ESP automated drip sequences (configured in ESP, triggered from app)
  24. Meta custom audiences from Pixel events (configured in Meta Ads Manager)
```

**Why this order:**
- Auth + middleware must exist before ANY protected route
- Stripe webhook must work before user can land in the app (payment activates account)
- Cert gate depends on file storage + admin panel cert queue being live simultaneously
- Vimeo embed depends on content DB existing
- Admin panel can be partially stubbed and finished last — it does not block member UX

---

## Integration Points

### External Services

| Service | Integration Pattern | Confidence | Notes |
|---------|---------------------|------------|-------|
| Stripe | Hosted Checkout + webhooks. API route handler for webhook (`/api/webhooks/stripe`). Server Actions for checkout session creation. | HIGH | Webhooks cannot use Server Actions — require static Route Handler URL. Verify signature on every event. |
| Vimeo | iframe embed via `@vimeo/player` JS SDK. Set video privacy to "specific domains" in Vimeo dashboard. No signed URLs needed for domain-restricted embeds. | MEDIUM | Domain-level privacy requires Referer header match. oEmbed requests for private videos need Referer header. Test early. |
| Meta Pixel + CAPI | Browser pixel script in `<head>` via `next/script`. Server-side CAPI call from API routes for each funnel event. Share `event_id` for deduplication. Hash PII with SHA-256 before CAPI. | HIGH | iOS / ad blocker resilience requires CAPI. Dual-fire is Meta's recommended architecture. |
| ESP (email) | HTTP API calls from `/api/assessment/submit` and webhook handler. Triggered on: lead captured, purchase completed, subscription cancelled. | MEDIUM | Choice of ESP (Resend, Mailchimp, etc.) not yet decided. Abstraction layer in `lib/esp.ts` allows swap. |
| Zoom / Meet | Static or DB-stored links displayed server-side. No API integration needed initially — coach posts links, admin stores them, app displays per session schedule. | HIGH | No Zoom SDK needed for v1. Simple link display is sufficient. |
| File Storage (certs) | Vercel Blob (simplest for Vercel deployment) or S3. Upload via signed URL from client → store URL in DB. Admin reads from URL for review. | MEDIUM | Vercel Blob is easiest for Vercel-hosted apps. S3 if more control needed. |

### Internal Boundaries

| Boundary | Communication | Notes |
|----------|---------------|-------|
| Funnel → DB | Server Action / API Route → `lib/db/leads.ts` | Lead row created at email capture step |
| Stripe → DB | Async via webhook handler → `lib/db/subscriptions.ts` | Never trust client for subscription state |
| Middleware → Session | JWT cookie claims (no DB call at Edge) | Store `subscription_status`, `cert_status`, `role` in JWT |
| Server Components → DB | Direct `lib/db/` calls (no REST API needed) | Server Components run server-side; call DB directly |
| Admin Panel → DB | Server Actions → `lib/db/` (full read/write) | Admin role enforced in layout + middleware |
| App → Meta CAPI | Internal API route `/api/pixel/event` → Meta Graph API | Proxy through app server; hides access token from client |

---

## Scaling Considerations

| Scale | Architecture Adjustments |
|-------|--------------------------|
| 0–500 users | Current monolith on Vercel is fine. Vercel Postgres or Supabase. Single Vercel project. |
| 500–5k users | Watch Vercel function cold starts on webhook handler. Consider Upstash Redis for idempotency store. Vimeo domain-restricted embeds have no throughput limit concern (CDN-served). |
| 5k+ users | Add DB read replica if query load increases. Community feature may need dedicated capacity if self-hosted. Otherwise Vercel autoscales horizontally. |

### Scaling Priorities

1. **First bottleneck:** Stripe webhook handler under burst load (e.g., promo campaign). Fix: make handler return 200 immediately and offload DB writes to a background queue (Vercel Queue or Upstash QStash).
2. **Second bottleneck:** Assessment funnel DB writes during ad spike (all leads hitting `/api/assessment/submit` simultaneously). Fix: Vercel's serverless model handles this well; DB connection pooling (PgBouncer via Supabase or Neon) if using raw Postgres.

---

## Anti-Patterns

### Anti-Pattern 1: Client-Side Subscription Check

**What people do:** Fetch subscription status in a `useEffect`, conditionally render gated content in JSX (`{isSubscribed && <ContentBlock />}`).

**Why it's wrong:** The React tree — including gated content — is sent to the client in the JS bundle. A determined user can extract it before hydration. Also relies on client state being in sync, which it may not be after a webhook delay.

**Do this instead:** Check access in Server Components before fetching content. Middleware handles route-level rejection; Server Components handle resource-level rejection. Content never reaches the client unless access is confirmed server-side.

### Anti-Pattern 2: Polling Stripe for Subscription Status

**What people do:** Call `stripe.subscriptions.retrieve()` on every page load to get the "real" status.

**Why it's wrong:** Slow (adds 100-400ms latency), costly (API call quota), and unnecessary. Webhooks exist precisely to push state changes to your app.

**Do this instead:** Sync Stripe events to your DB via webhooks. Read your DB. It will be accurate within seconds of any Stripe event. If you need to force-sync (e.g., debugging), do it as a one-time admin action, not in the request path.

### Anti-Pattern 3: Storing Assessment State Only in Client

**What people do:** Keep all 15+ assessment answers in React state or localStorage. Only persist after checkout.

**Why it's wrong:** Browser close, refresh, or checkout redirect wipes state. The email captured at step 1 is lost, eliminating remarketing capability for dropoffs.

**Do this instead:** Persist the lead (email + partial answers) to the DB at email capture. Update the row as steps complete. The remarketing pipeline (ESP drip, Meta custom audience) starts at email capture — not at checkout.

### Anti-Pattern 4: Single-Layer Access Control

**What people do:** Put subscription checks only in middleware, or only in Server Components, trusting one layer is enough.

**Why it's wrong:** Middleware runs at Edge (no direct DB) and reads JWT claims — those claims can go stale between JWT refresh cycles. Server Component checks are skipped if you have a middleware hole.

**Do this instead:** Defense in depth. Middleware handles routing (fast, claim-based). Server Components verify resource access (accurate, DB-sourced). Both layers check independently.

### Anti-Pattern 5: Building Assessment Before Stripe Integration

**What people do:** Build the full funnel UI first, then integrate payments later as a "separate phase."

**Why it's wrong:** The checkout success redirect is the trigger for account creation and DB user setup. Without that end-to-end path working, you cannot test onboarding, cert gate, or the member app. Everything downstream is blocked.

**Do this instead:** Get the Stripe happy path working (checkout → webhook → user created → redirect) before building member app content. Use Stripe test mode. This unblocks all subsequent development.

---

## Sources

- Next.js Middleware docs: https://nextjs.org/docs/app/building-your-application/routing/middleware
- Stripe Subscription Lifecycle in Next.js (2026): https://dev.to/thekarlesi/stripe-subscription-lifecycle-in-nextjs-the-complete-developer-guide-2026-4l9d
- Makerkit — Complete Guide to Next.js + Stripe: https://makerkit.dev/blog/tutorials/guide-nextjs-stripe
- Makerkit — Next.js App Router Project Structure: https://makerkit.dev/blog/tutorials/nextjs-app-router-project-structure
- Vercel Next.js Subscription Payments (reference implementation): https://github.com/vercel/nextjs-subscription-payments
- Meta Pixel + Conversions API (2026): https://blog.funnelfox.com/meta-pixel-and-conversions-api/
- Meta CAPI vs Browser Events Guide: https://www.cometly.com/post/meta-pixel-browser-events-vs-server-events
- Vimeo Domain-Level Privacy: https://help.vimeo.com/hc/en-us/articles/30030693052305-How-do-I-set-up-domain-level-privacy
- Auth.js Route Protection: https://authjs.dev/getting-started/session-management/protecting
- Next.js RBAC with App Router: https://www.jigz.dev/blogs/how-to-use-middleware-for-role-based-access-control-in-next-js-15-app-router

---
*Architecture research for: Online running club subscription funnel + gated content platform*
*Researched: 2026-04-02*
