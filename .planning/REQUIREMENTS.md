# Requirements: Running Club Funnel & Web App

**Defined:** 2026-04-02
**Core Value:** Users can discover their running level before paying, then seamlessly purchase and access a structured annual training program with coaching, community, and education — all in one platform.

## v1 Requirements

Requirements for initial release. Each maps to roadmap phases.

### Landing & Funnel

- [ ] **FUNL-01**: User sees a polished landing page with clear value proposition, benefits breakdown, and social proof (testimonials)
- [ ] **FUNL-02**: User can click a primary CTA ("Discover your level") that initiates the assessment flow
- [ ] **FUNL-03**: User submits their email address before starting the assessment (lead capture)
- [ ] **FUNL-04**: User completes a detailed level assessment (15+ questions: running history, goals, availability, injuries, metrics)
- [ ] **FUNL-05**: User experiences an intentional suspense delay before seeing their level result (perceived value)
- [ ] **FUNL-06**: User sees their assigned level (Beginner/Intermediate/Advanced) with a clear explanation and CTA to subscribe
- [ ] **FUNL-07**: User can choose between monthly or annual subscription plans at checkout
- [ ] **FUNL-08**: User can start a 1-month free trial (scoped to first mesocycle content only)
- [ ] **FUNL-09**: Landing page and full funnel are mobile-responsive (majority traffic from Meta mobile ads)

### Training Content

- [ ] **CONT-01**: Paid user can access a structured annual training plan organized by mesocycles for their assigned level
- [ ] **CONT-02**: User can view weekly session details within each mesocycle (distances, paces, session types, progression)
- [ ] **CONT-03**: User can read explanatory content about the purpose and goals of each training phase/mesocycle
- [ ] **CONT-04**: Content is gated by mesocycle progression — trial users access only mesocycle 1, paid users unlock sequentially
- [ ] **CONT-05**: User can see their progress through the annual program (current mesocycle, completed blocks, locked future content)

### Coaching & Community

- [ ] **COCH-01**: User can view and access scheduled live coaching sessions via Zoom/Meet links
- [ ] **COCH-02**: User can view and access scheduled nutrition sessions with professionals
- [ ] **COCH-03**: User can access a community space (integrated platform — Discord/Circle) to interact with coaches and other athletes
- [ ] **COCH-04**: Community space is accessible during free trial and while waiting for certificate approval (not gated by cert)

### Access Control & Onboarding

- [x] **ACCS-01**: User can create an account and manage their profile
- [ ] **ACCS-02**: User can view their subscription status and manage billing (update card, view invoices)
- [ ] **ACCS-03**: User can cancel their subscription through Rebill customer portal
- [ ] **ACCS-04**: User must upload a medical certificate after purchasing before accessing training content
- [ ] **ACCS-05**: Training content is fully blocked until medical certificate is uploaded and approved by admin
- [ ] **ACCS-06**: User receives email notification when their medical certificate is approved
- [x] **ACCS-07**: Level assignment (from assessment) persists correctly through Rebill checkout and into the user's account

### Tracking & Remarketing

- [ ] **TRCK-01**: Meta Pixel fires events at every funnel step (page view, email capture, assessment start/complete, checkout initiate, purchase)
- [ ] **TRCK-02**: Server-side Conversions API sends events alongside browser pixel with shared event_id for deduplication
- [ ] **TRCK-03**: Automated email sequence triggers for leads who completed assessment but didn't purchase
- [ ] **TRCK-04**: Meta custom audiences can be built from pixel events for ad retargeting campaigns
- [ ] **TRCK-05**: Back office supports manual outreach for high-value dropped leads

### Admin / Back Office

- [ ] **ADMN-01**: Admin can view all leads with funnel stage (email captured, assessment completed, checkout started, purchased, trial, active)
- [ ] **ADMN-02**: Admin can view and manage all users (subscription status, level, cert status, content access)
- [ ] **ADMN-03**: Admin can review and approve/reject medical certificates from an approval queue
- [ ] **ADMN-04**: Admin can control content access (lock/unlock mesocycles, manage level assignments)
- [ ] **ADMN-05**: Admin can view basic funnel analytics (conversion rates per step, lead counts, subscription metrics)

## v2 Requirements

Deferred to future release. Tracked but not in current roadmap.

### Content Enhancement

- **CONT-V2-01**: Vimeo video embeds per mesocycle (technique, guidance, education)
- **CONT-V2-02**: Per-user progress analytics dashboard (completion rates, pacing trends)

### Integrations

- **INTG-V2-01**: Wearable/GPS data import (Garmin, Apple Watch, Strava)
- **INTG-V2-02**: Referral/affiliate program

### Admin Enhancement

- **ADMN-V2-01**: Multiple coach profiles / multi-level admin roles
- **ADMN-V2-02**: Advanced remarketing audience segmentation refinement

## Out of Scope

| Feature | Reason |
|---------|--------|
| Native mobile app (iOS/Android) | Web-first, responsive design. Disproportionate dev surface and maintenance for v1. |
| Custom video hosting platform | Vimeo hosts content. Building hosting = CDN costs, transcoding, player dev. |
| Custom chat/forum from scratch | Integrate Circle/Discord. Custom build = moderation tools, search, notifications, spam filtering. |
| Custom email marketing platform | Integrate established ESP. Deliverability, compliance, list management are solved problems. |
| AI chatbot for training questions | Undermines coaching value proposition. Human coaches are the differentiator. |
| Automated adaptive plan generation | Pre-built plans per level are the product. Adaptive generation requires ML + ongoing maintenance. |
| Real-time DM / private messaging | High moderation burden. Community group interaction covers the need. |
| Gamification (points, leaderboards) | Adds complexity, can feel childish in premium coaching context. |

## Traceability

Which phases cover which requirements. Updated during roadmap creation.

| Requirement | Phase | Status |
|-------------|-------|--------|
| ACCS-01 | Phase 1 | Complete |
| ACCS-07 | Phase 1 | Complete |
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

**Coverage:**
- v1 requirements: 35 total
- Mapped to phases: 35
- Unmapped: 0 ✓

---
*Requirements defined: 2026-04-02*
*Last updated: 2026-04-02 after roadmap creation — traceability populated*
