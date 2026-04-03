# Roadmap: Running Club Funnel & Web App

**Milestone:** v1 — Full funnel + gated training platform
**Granularity:** Standard
**Total phases:** 7
**Requirement coverage:** 35/35 ✓

---

## Phases

- [x] **Phase 1: Foundation** — Project scaffold, Supabase schema (DB + Auth + Storage), and middleware routing infrastructure (completed 2026-04-03)
- [ ] **Phase 2: Conversion Funnel** — Landing page, email capture, level assessment quiz, result reveal, and lead pipeline
- [ ] **Phase 3: Rebill Integration** — Checkout, subscription plans, free trial, webhook state machine, and post-payment account creation
- [ ] **Phase 4: Onboarding Gate** — Medical certificate upload to Supabase Storage, admin approval queue, and cert-gated content access
- [ ] **Phase 5: Member App** — Gated training content, mesocycle progression, coaching sessions, and community access
- [ ] **Phase 6: Admin Panel** — Lead management, user management, content control, and funnel analytics
- [ ] **Phase 7: Remarketing** — Meta custom audiences, ESP drip sequences, and back-office outreach tooling

---

## Phase Details

### Phase 1: Foundation
**Goal**: The project infrastructure is in place so every subsequent phase can build, deploy, and be tested end-to-end
**Depends on**: Nothing
**Requirements**: ACCS-01, ACCS-07
**Success Criteria** (what must be TRUE):
  1. A new user can sign up and sign in using Supabase Auth on a deployed Vercel preview URL
  2. The Supabase database schema (users, leads, subscriptions, certificates, content tables) is migrated and queryable, with Row Level Security policies in place
  3. Middleware reads Supabase session JWT claims and redirects unauthenticated requests away from protected routes
  4. Level assignment data survives the Rebill checkout redirect boundary and is correctly associated with the created user account
**Plans:** 3/3 plans complete
Plans:
- [x] 01-00-PLAN.md — Wave 0: Test stub files for schema, i18n, and API verification
- [x] 01-01-PLAN.md — Project scaffold, i18n framework, Drizzle ORM schema, and test tooling
- [x] 01-02-PLAN.md — Auth flows (OTP + OAuth), proxy.ts routing, protected routes, and Rebill webhook stub

### Phase 2: Conversion Funnel
**Goal**: A visitor arriving from a paid ad can discover their running level, have their email captured, and reach a Rebill checkout CTA — with full Meta Pixel event coverage from page load onward
**Depends on**: Phase 1
**Requirements**: FUNL-01, FUNL-02, FUNL-03, FUNL-04, FUNL-05, FUNL-06, FUNL-09, TRCK-01, TRCK-03
**Success Criteria** (what must be TRUE):
  1. A visitor on mobile sees the landing page with value proposition, testimonials, and a primary CTA — with no layout breakage at 375px
  2. Clicking the CTA presents an email capture form before the assessment begins; the lead is persisted to the Supabase database at this step
  3. The user completes a multi-step level assessment (15+ questions, grouped into sections) and experiences an intentional suspense delay before seeing their assigned level
  4. The result page shows the user's level (Beginner/Intermediate/Advanced) with an explanation and a subscribe CTA pointing to Rebill checkout
  5. Meta Pixel fires correctly on page view, email capture, assessment start, assessment complete, and checkout CTA click; abandoned leads who completed the assessment receive an automated email drip sequence
**Plans**: TBD
**UI hint**: yes

### Phase 3: Rebill Integration
**Goal**: A user with an assigned level can complete checkout via Rebill, have their subscription recorded via webhook, and land in the app ready for onboarding — without any payment state being derived from the redirect URL
**Depends on**: Phase 2
**Requirements**: FUNL-07, FUNL-08, ACCS-02, ACCS-03, TRCK-02
**Success Criteria** (what must be TRUE):
  1. A user can select monthly or annual plan at checkout and complete payment via Rebill-hosted checkout in test mode
  2. A user can start a 1-month free trial with payment method collected upfront via Rebill
  3. Subscription status in the Supabase database is set exclusively by the Rebill webhook handler — not by the redirect page
  4. A subscribed user can view their subscription status, update billing details, and cancel via the Rebill customer portal or equivalent self-service flow
  5. Server-side Conversions API fires alongside the browser Pixel for InitiateCheckout and Purchase events with a shared event_id for deduplication
**Plans**: TBD

### Phase 4: Onboarding Gate
**Goal**: Every new subscriber is guided through medical certificate upload and cannot access training content until admin approval — without silently churning during the wait
**Depends on**: Phase 3
**Requirements**: ACCS-04, ACCS-05, ACCS-06, ADMN-03
**Success Criteria** (what must be TRUE):
  1. After checkout, a user is directed to a certificate upload screen with a clear explanation of the requirement and what happens next
  2. A user who has not uploaded or whose certificate is pending sees a meaningful waiting state (upcoming content preview, community access available)
  3. Training content routes return a gate screen — not an error — for users without an approved certificate; this gate is enforced by Supabase RLS at the data layer
  4. An admin can view a certificate approval queue, review uploads from Supabase Storage, and approve or reject with a reason
  5. A user receives an email notification immediately when their certificate is approved or rejected (with rejection reason)
**Plans**: TBD

### Phase 5: Member App
**Goal**: An approved subscriber can access their full annual training plan, live coaching sessions, and community space — with content correctly gated by subscription type, level, and mesocycle progression
**Depends on**: Phase 4
**Requirements**: CONT-01, CONT-02, CONT-03, CONT-04, CONT-05, COCH-01, COCH-02, COCH-03, COCH-04
**Success Criteria** (what must be TRUE):
  1. An approved subscriber sees a training dashboard showing their assigned level's annual plan organised by mesocycles, with their current position and locked future blocks clearly indicated
  2. A user can open a mesocycle and view weekly session details (distances, paces, session types, progression) and explanatory phase content
  3. Trial users can only access mesocycle 1 content; paid users unlock mesocycles sequentially — this gate is enforced at the server level via Supabase RLS, not just in the UI
  4. A user can view the schedule of live coaching sessions and nutrition sessions and access them via Zoom/Meet links on the session page
  5. A user can access the integrated community space (Discord or Circle) from within the app, and this access is available even before certificate approval
**Plans**: TBD
**UI hint**: yes

### Phase 6: Admin Panel
**Goal**: An admin can see the full state of every lead and user, take action on content and access, and have visibility into funnel conversion performance before the first paid campaign launches
**Depends on**: Phase 4
**Requirements**: ADMN-01, ADMN-02, ADMN-04, ADMN-05, TRCK-05
**Success Criteria** (what must be TRUE):
  1. Admin can view a lead table showing every captured email with their current funnel stage (email captured, assessment complete, checkout started, purchased, trial, active)
  2. Admin can view and manage all users — seeing subscription status, assigned level, certificate status, and current content access
  3. Admin can manually lock or unlock mesocycles and change a user's level assignment
  4. Admin can view funnel conversion rates per step and subscription metrics on an analytics dashboard
  5. Admin can flag a dropped lead for manual outreach and initiate contact from the back office
**Plans**: TBD
**UI hint**: yes

### Phase 7: Remarketing
**Goal**: The three-channel remarketing system is fully active — Meta custom audiences are built from pixel events, email drip sequences are live and tested, and manual outreach tooling is complete — before the first campaign spend
**Depends on**: Phase 6
**Requirements**: TRCK-04
**Success Criteria** (what must be TRUE):
  1. Meta Events Manager shows deduplication column confirmation — browser Pixel and CAPI events are not double-counted
  2. Custom audiences in Meta Ads Manager are built from funnel-stage pixel events and are ready to use in campaigns
  3. The ESP drip sequence for assessment completers who did not purchase is live, sequenced correctly, and triggers reliably on the abandon event
**Plans**: TBD

---

## Progress Table

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Foundation | 3/3 | Complete   | 2026-04-03 |
| 2. Conversion Funnel | 0/? | Not started | - |
| 3. Rebill Integration | 0/? | Not started | - |
| 4. Onboarding Gate | 0/? | Not started | - |
| 5. Member App | 0/? | Not started | - |
| 6. Admin Panel | 0/? | Not started | - |
| 7. Remarketing | 0/? | Not started | - |

---

## Requirement Coverage

| Requirement | Phase | Status |
|-------------|-------|--------|
| ACCS-01 | Phase 1 | Pending |
| ACCS-07 | Phase 1 | Pending |
| FUNL-01 | Phase 2 | Pending |
| FUNL-02 | Phase 2 | Pending |
| FUNL-03 | Phase 2 | Pending |
| FUNL-04 | Phase 2 | Pending |
| FUNL-05 | Phase 2 | Pending |
| FUNL-06 | Phase 2 | Pending |
| FUNL-09 | Phase 2 | Pending |
| TRCK-01 | Phase 2 | Pending |
| TRCK-03 | Phase 2 | Pending |
| FUNL-07 | Phase 3 | Pending |
| FUNL-08 | Phase 3 | Pending |
| ACCS-02 | Phase 3 | Pending |
| ACCS-03 | Phase 3 | Pending |
| TRCK-02 | Phase 3 | Pending |
| ACCS-04 | Phase 4 | Pending |
| ACCS-05 | Phase 4 | Pending |
| ACCS-06 | Phase 4 | Pending |
| ADMN-03 | Phase 4 | Pending |
| CONT-01 | Phase 5 | Pending |
| CONT-02 | Phase 5 | Pending |
| CONT-03 | Phase 5 | Pending |
| CONT-04 | Phase 5 | Pending |
| CONT-05 | Phase 5 | Pending |
| COCH-01 | Phase 5 | Pending |
| COCH-02 | Phase 5 | Pending |
| COCH-03 | Phase 5 | Pending |
| COCH-04 | Phase 5 | Pending |
| ADMN-01 | Phase 6 | Pending |
| ADMN-02 | Phase 6 | Pending |
| ADMN-04 | Phase 6 | Pending |
| ADMN-05 | Phase 6 | Pending |
| TRCK-05 | Phase 6 | Pending |
| TRCK-04 | Phase 7 | Pending |

**Coverage: 35/35 ✓**

---

*Roadmap created: 2026-04-02*
*Last updated: 2026-04-02 — Phase 1 plans revised (3 plans, 3 waves, Wave 0 added for test stubs)*
