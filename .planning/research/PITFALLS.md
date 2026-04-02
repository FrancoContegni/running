# Pitfalls Research

**Domain:** Subscription funnel + gated content web app (running club)
**Researched:** 2026-04-02
**Confidence:** HIGH (most pitfalls verified via official docs + multiple independent sources)

---

## Critical Pitfalls

### Pitfall 1: Granting Access Based on Checkout Completion Instead of Payment Confirmation

**What goes wrong:**
Access to trial or subscription content is enabled when the Stripe Checkout session completes (the redirect lands) rather than when Stripe confirms an invoice is actually paid. The checkout-complete redirect can fire even when a payment is still processing, declined asynchronously, or when a free trial has no payment method attached yet. Users may get in; payment never materialises.

**Why it happens:**
The redirect URL fires immediately after the user clicks "Pay" — it feels like success. Developers wire access logic to `checkout.session.completed` without validating the subscription `status` field inside that event, or without also listening to `invoice.payment_succeeded`.

**How to avoid:**
- Grant access only after verifying `subscription.status === 'trialing'` (for free trials) or `subscription.status === 'active'` (for paid subscriptions) from the webhook payload — not from the redirect.
- Listen to `invoice.payment_succeeded` as the authoritative "money collected" event for paid activations.
- After the free trial, access must be driven by `customer.subscription.updated` and `invoice.payment_succeeded`, not by a flag set at trial start.
- Never use the Stripe Checkout success redirect as the sole access trigger.

**Warning signs:**
- Access logic lives only in the redirect handler (`/success` page) rather than in webhook handlers.
- No webhook handler exists for `customer.subscription.updated` or `invoice.payment_failed`.
- Test mode shows users getting in with a card that should decline.

**Phase to address:**
Stripe + subscription integration phase (wherever Checkout and trial logic are built).

---

### Pitfall 2: Webhook Events Not Processed Idempotently

**What goes wrong:**
Stripe retries webhook delivery for up to 3 days when your endpoint returns anything other than a 2xx response. If the handler isn't idempotent, each retry can double-grant access, send duplicate welcome emails, create duplicate database records, or double-charge credits.

**Why it happens:**
Developers process the event immediately on receipt without checking if it has already been handled. Network hiccups during a handler make Stripe retry, triggering duplicate side effects.

**How to avoid:**
- Store processed Stripe event IDs in the database immediately after handling.
- Before processing any event, check: "have I already handled this `event.id`?" If yes, return 200 and stop.
- Wrap the check and the processing in a database transaction to prevent race conditions.
- Always validate the webhook signature using `stripe.webhooks.constructEvent()` — reject anything that fails.

**Warning signs:**
- No `stripe_events` table or equivalent idempotency store in the database schema.
- Webhook handler has no signature verification step.
- Duplicate emails reported by QA during load testing.

**Phase to address:**
Stripe + subscription integration phase.

---

### Pitfall 3: Next.js Middleware Treated as the Sole Security Boundary for Gated Content

**What goes wrong:**
All content gating is implemented exclusively in `middleware.ts`, which runs at the edge and inspects cookies/JWTs. This was exploited by CVE-2025-29927 (CVSS 9.1, patched in Next.js 14.2.25 / 15.2.3): an attacker could send a crafted `x-middleware-subrequest` header to bypass middleware entirely and access protected routes without credentials. Even without that specific CVE, middleware is not a security boundary — it is a routing layer.

**Why it happens:**
Middleware is the most visible and convenient gating hook in Next.js. Developers centralise all auth logic there and assume it is sufficient. The Next.js docs themselves warn against this but the warning is subtle.

**How to avoid:**
- Pin Next.js to a patched version (14.2.25+ or 15.2.3+) from day one.
- Apply defence-in-depth: middleware for routing/redirects, PLUS server-side validation in every Route Handler, Server Action, and Data Access Layer function.
- Never return gated content from a Server Component or API route without re-checking subscription status server-side, regardless of what middleware did.
- Store session tokens in `httpOnly` cookies only — never in `localStorage` (XSS accessible).
- Check subscription status from the database on every protected data fetch, not just from the JWT claim (stale claims are a known attack vector).

**Warning signs:**
- The only auth check is a cookie inspection in `middleware.ts`.
- API routes and Server Actions don't re-validate the user's subscription status.
- JWT expiry is set longer than 24 hours without a short-circuit revocation mechanism.

**Phase to address:**
Auth + access control foundation phase (before any gated content is built).

---

### Pitfall 4: Assessment Funnel Drop-Off Due to Front-Loading All Questions

**What goes wrong:**
The 15+ question running assessment is presented as a single long form (or even a multi-step form that shows its full length upfront). Over 80% of users who start multi-step forms abandon them; 27% explicitly cite forms being "too long or complicated" as the reason. A 15-question assessment shown as a 15-step progress bar from the start triggers this abandonment immediately.

**Why it happens:**
The assessment form is designed from a data-collection perspective (we need all this information) rather than a UX momentum perspective (keep the user moving forward). Progress indicators that show 15 steps remaining create psychological resistance.

**How to avoid:**
- Group questions into logical sections (3–4 sections of ~4 questions each) rather than revealing all 15 steps.
- Show a section-level progress bar ("Step 2 of 4: Your Running History") rather than a question-level one.
- Front-load easy, emotionally engaging questions (goals, current level) before asking for precise metrics (weekly km, injury history).
- The email capture must happen before the assessment begins — not at the end — so that even if the user abandons, their contact is captured for remarketing.
- Save partial assessment state (server-side, linked to the captured email) so users who abandon can resume without starting over.

**Warning signs:**
- Assessment is a single form with all fields visible.
- Email capture is after the assessment.
- No partial save/resume mechanism.
- Analytics show a steep drop-off at question 5–8.

**Phase to address:**
Landing page + funnel phase (email capture and assessment design).

---

### Pitfall 5: Medical Certificate Gate Becoming a Silent Churn Machine

**What goes wrong:**
The medical certificate requirement is a hard gate: no cert approved = no content access. If the gate isn't communicated before or during signup, users who pay (or start a trial) and then hit an invisible wall with no clear next step will churn silently. Admin approval is asynchronous — users may wait days with zero feedback, assume the product is broken, and cancel.

**Why it happens:**
The cert gate is a business/legal requirement added as a technical check, without designing the UX around the wait state. The assumption is "users will understand." They won't.

**How to avoid:**
- Disclose the cert requirement on the landing page and at the checkout confirmation step — before money changes hands.
- Immediately after trial activation, redirect to a dedicated "Upload your medical certificate" page with clear instructions, file format requirements, and expected approval time.
- Send an automated email: "Your account is active — one last step before accessing your training plan."
- While the cert is pending, show a meaningful pending state in the app (not a blank screen or 403). Show what they'll unlock, coaching session info, community access (if available during pending).
- Notify the user immediately (email + in-app) when the cert is approved or rejected (with rejection reason).
- Build the admin approval queue as a first-class back office feature — unreviewed certs = blocked users = churn.
- Set an SLA target for cert approval (e.g., within 24 hours) and alert admins when certs go unreviewed past that threshold.

**Warning signs:**
- No pending state UI designed for the cert gate.
- No email notification flow for cert approval/rejection.
- Admin back office has no cert review queue with timestamps.
- Cert requirement is not mentioned until after checkout.

**Phase to address:**
Onboarding + medical cert phase (after Stripe integration, before content phase).

---

### Pitfall 6: Vimeo Privacy Misconfigured — Content Accessible Outside the App

**What goes wrong:**
Vimeo videos are embedded using default privacy settings, meaning anyone who extracts the video URL from the embed code or the Vimeo platform can watch the content without a subscription. The app's content gate only protects the page that renders the embed — it does not protect the video itself.

**Why it happens:**
Developers implement access control at the page level (user must be logged in to see `/training/mesocycle-1`) but forget that the `<iframe>` src is a publicly accessible Vimeo URL. Anyone who inspects network requests or shares the embed URL bypasses the gate entirely.

**How to avoid:**
- Set Vimeo domain-level privacy on every training video: only allow embedding from the production domain (e.g., `yourdomain.com`) and the staging domain. Videos will refuse to play when embedded on any other domain.
- Do NOT use "Unlisted" as the privacy model for paid content — unlisted videos can be watched directly on Vimeo if the URL is shared.
- Set videos to "Only on sites I choose" (domain-level privacy) in Vimeo settings.
- For oEmbed requests to domain-private videos, include the referring domain in the request header.
- Audit all uploaded videos before launch to confirm domain restriction is active.

**Warning signs:**
- Vimeo videos play when the embed URL is opened in an incognito window not logged into the app.
- Privacy settings on Vimeo are "Unlisted" or "Public."
- No domain allowlist configured in Vimeo account settings.

**Phase to address:**
Gated content + video integration phase.

---

### Pitfall 7: Meta Pixel Event Deduplication Not Implemented — Double-Counted Conversions

**What goes wrong:**
The funnel requires both client-side Pixel events (for browser-level tracking) and server-side Conversions API (CAPI) events (to capture ad-blocked browsers and improve signal quality). When both fire for the same user action without a shared `event_id`, Meta counts the conversion twice. This inflates reported conversions by up to 2x, corrupts ROAS data, and causes Meta's algorithm to mis-optimise ad spend.

**Why it happens:**
Pixel is wired first (the visible, easy step). CAPI is added later as a "bonus." The `event_id` linking mechanism is an extra step that is often skipped or incorrectly implemented (IDs generated independently on client and server rather than shared).

**How to avoid:**
- Generate a single `event_id` (UUID) for each funnel event on the server.
- Send this ID to the browser so the client-side Pixel event includes it.
- Send the same ID in the corresponding CAPI event from the server.
- Meta deduplicates within a 48-hour window when `event_name` + `event_id` match.
- Prioritise CAPI + deduplication from day one — do not retrofit it after Pixel is live.
- In Next.js, use Server Actions or Route Handlers to both set the `event_id` in a cookie/response and fire the CAPI event simultaneously.
- Verify in Meta Events Manager that the "Deduplication" column shows matches (not zero).

**Warning signs:**
- Meta Events Manager shows "No deduplication matches" for any event.
- Client Pixel events and CAPI events are wired independently with separately generated IDs.
- Conversion counts in Meta Ads Manager are 1.5–2x higher than Stripe payment records.

**Phase to address:**
Meta Pixel + tracking phase (must be architected before any event wiring, not retrofitted).

---

### Pitfall 8: Trial-to-Paid Conversion Killed by Friction at End-of-Trial

**What goes wrong:**
The 1-month free trial ends. Stripe sends `customer.subscription.updated` with status change from `trialing` to `active` (or `past_due` if no payment method). If no payment method was collected at trial start, the user hits a confusing Stripe payment form cold, with no warm-up. Many will churn here rather than convert.

**Why it happens:**
Free trial design focuses on the trial experience but neglects the conversion moment. Requiring a credit card at trial start is avoided (perceived as reducing signups) without designing a robust pre-trial-end capture flow as a replacement.

**How to avoid:**
- Collect a payment method at the Stripe Checkout trial signup step — Stripe supports `payment_method_collection: 'always'` even for $0 trials. This is the most reliable approach.
- If card-at-signup is ruled out: send a pre-trial-end email sequence at Day 21 and Day 28 (with Stripe's hosted payment update link). Set up `customer.subscription.trial_will_end` webhook (fires 3 days before trial ends) as an in-app reminder trigger.
- Never let the trial silently expire with no user communication.
- The trial end reminder email must include: what they'll lose, what the price is, and a single CTA to add payment.

**Warning signs:**
- No `customer.subscription.trial_will_end` webhook handler.
- No pre-trial-end email sequence in the ESP.
- Trial starts without a payment method on the Stripe customer.
- Conversion rate from trial to paid is below 20% (industry average for fitness is 25–40%).

**Phase to address:**
Stripe + subscription integration phase (trial configuration), and email automation phase.

---

### Pitfall 9: Content Gating by Level/Mesocycle Enforced Only in the UI

**What goes wrong:**
The app shows the correct mesocycle content to each user level (Beginner/Intermediate/Advanced) by filtering what's rendered client-side. But the API routes or Server Actions that return training content don't validate whether the requesting user's level and subscription status actually permit that content. A Beginner who intercepts a network request can fetch Advanced mesocycle data directly.

**Why it happens:**
The content structure is enforced in the component tree (don't render this if user.level !== 'advanced') which works visually but not as a security boundary. This is the same category of mistake as Pitfall 3, applied to content tiers.

**How to avoid:**
- Every API route or Server Action that returns training content must accept `userId`, look up the user's `level` and `subscription_status` from the database, and return only content the user is entitled to.
- Never trust `level` or `status` values passed from the client.
- The data access layer (DAL) should have a single `getTrainingContent(userId, mesocycleId)` function that enforces all entitlement checks internally before returning any data.

**Warning signs:**
- API routes accept `level` as a query parameter from the client.
- Content components filter by user level passed as a prop with no server-side equivalent.
- Fetching `/api/training?level=advanced` with a Beginner JWT returns Advanced content.

**Phase to address:**
Gated content + training plan phase.

---

## Technical Debt Patterns

| Shortcut | Immediate Benefit | Long-term Cost | When Acceptable |
|----------|-------------------|----------------|-----------------|
| Storing subscription status in JWT and not re-checking DB | Fewer DB calls, faster responses | Stale JWT grants access after subscription cancels; revocation latency up to JWT TTL | Never — always re-verify on protected data access |
| Skipping CAPI, using Pixel only | Simpler setup | ~20% events lost to ad blockers; Meta algorithm starved of signal; wasted ad spend | Never for a paid-ads-dependent business |
| Using Vimeo "Unlisted" instead of domain privacy | Videos playable anywhere for testing convenience | Paid content accessible without subscription | Never for paid content — only for public previews |
| Granting access on Stripe redirect (not webhook) | Instant user feedback on success page | Silent access grants on failed/pending payments | Never |
| Hardcoding assessment questions in JSX | Fast to build | Cannot A/B test questions; changes require deploys | MVP only, plan a CMS migration |
| Single email for cert approved/rejected | Simple | Users don't know cert was rejected; support load increases | Never — always send status notification |
| No partial save on assessment | Simpler form state | 80%+ drop-off rate for 15-question forms; leads lost forever | Never for a 10+ question assessment |

---

## Integration Gotchas

| Integration | Common Mistake | Correct Approach |
|-------------|----------------|------------------|
| Stripe Webhooks | Not verifying the webhook signature — processing raw POST body | Always use `stripe.webhooks.constructEvent(rawBody, sig, secret)` before processing anything |
| Stripe Webhooks | Using `checkout.session.completed` as the payment confirmation | Use `invoice.payment_succeeded` for paid access; `subscription.status === 'trialing'` for trial access |
| Stripe Trials | Allowing trial start with no payment method on file | Set `payment_method_collection: 'always'` in Checkout, or build a robust pre-end capture flow |
| Meta Pixel + CAPI | Firing both without shared `event_id` | Generate `event_id` server-side; pass to client Pixel AND include in CAPI call |
| Meta Pixel in Next.js | Pixel not re-firing on client-side navigation (SPA route changes) | Use `usePathname()` effect or `next/router` events to re-fire `PageView` on route change |
| Vimeo embeds | Using public/unlisted privacy for paid content | Set domain-level privacy: embedding only from approved domains |
| Vimeo oEmbed API | oEmbed requests failing for domain-private videos | Include the `referer` header with the allowed domain in all oEmbed requests |
| Email ESP | Sending lead nurture emails from the same domain/IP as transactional emails | Separate transactional and marketing sending paths to protect deliverability |
| Next.js Middleware | Trusting middleware as the only auth gate (CVE-2025-29927) | Pin to patched version; add server-side checks in Route Handlers and Server Actions |

---

## Performance Traps

| Trap | Symptoms | Prevention | When It Breaks |
|------|----------|------------|----------------|
| Checking subscription status on every page render with a DB call | Slow page loads, DB CPU spikes | Cache subscription status in a short-TTL server-side cache (Redis or edge cache, 30–60s) | ~500 concurrent active users |
| Loading all mesocycle content for all levels on training page mount | Slow initial load for content-heavy plans | Fetch only the user's level + current mesocycle; lazy-load future mesocycles | Day 1 if plans have 12+ mesocycles |
| Vimeo oEmbed requests made server-side on every page load | Slow SSR, oEmbed rate limits | Cache oEmbed responses at build time or with a long TTL (videos don't change) | ~100 concurrent requests |
| Webhook handler doing synchronous expensive operations (emails, DB writes) in the HTTP response path | Stripe retries because handler times out | Acknowledge webhook with 200 immediately; queue side effects (email, entitlement update) asynchronously | Under any real load |
| Meta Pixel firing server-side CAPI calls synchronously during checkout | Checkout latency increases | Fire CAPI events in background (after response sent) using `waitUntil` on Vercel Edge | Every Stripe checkout |

---

## Security Mistakes

| Mistake | Risk | Prevention |
|---------|------|------------|
| Relying solely on Next.js middleware for content gating (CVE-2025-29927) | Complete auth bypass — attackers access all gated content without credentials | Pin Next.js to patched version; add server-side entitlement checks in every data handler |
| Storing Stripe customer ID in a client-readable cookie | Attacker changes cookie to another user's Stripe ID, gains their subscription status | Always look up Stripe customer ID from the database using the authenticated user's server-session ID |
| Accepting medical cert approval status from client-side state | User can fake cert approval in local storage/cookie and access all content | Cert approval status must come from the database on every protected content request — never trust client |
| Not scoping Stripe webhook endpoint to Stripe IPs only | Fake webhook events can be crafted to grant access | Validate webhook signature on every request; also consider IP allowlisting at the infrastructure level |
| Vimeo video URLs exposed in API responses | Scrapers harvest all content URLs and bypass the app | Never expose raw Vimeo URLs in API responses; serve only the embed code or oEmbed response; enforce domain privacy |
| JWT claims contain `subscriptionStatus` or `certApproved` fields | Stale tokens grant access after status changes | Do not put business-logic entitlement fields in JWT; look them up from DB on protected requests |

---

## UX Pitfalls

| Pitfall | User Impact | Better Approach |
|---------|-------------|-----------------|
| Medical cert requirement revealed only after payment | Anger, distrust, immediate churn request | Disclose cert requirement on the landing page and on the checkout confirmation screen |
| Post-cert-upload: blank screen or generic "pending" state | Users assume the product is broken; contact support or cancel | Dedicated "Cert under review" state showing what they'll unlock, with ETA and support contact |
| Assessment shows a 15-step progress bar from step 1 | Psychological resistance; users abandon before finishing | Show section-level progress (3–4 groups); reveal question count only within each section |
| Suspense delay before showing assessment results with no feedback | Users think the page is broken after 5 seconds | Animated "analysing your profile" screen with meaningful copy explaining what's being calculated |
| Annual vs monthly plan choice presented before user sees their level result | Decision fatigue before emotional investment is built | Show level result first (the "aha" moment), then present plan options tuned to that level |
| Trial end notification only on the day of expiry | No time to add payment method; user churns passively | Email sequence: Day 21 warning, Day 28 final reminder, Day 30 expiry, Day 31 win-back |
| Content locked by mesocycle progression with no explanation of why | Users frustrated they can't skip ahead | Explain the mesocycle model upfront: "Your plan unlocks progressively to match your fitness development" |

---

## "Looks Done But Isn't" Checklist

- [ ] **Stripe integration:** Webhook handler exists AND handles `invoice.payment_succeeded`, `customer.subscription.updated`, `customer.subscription.deleted`, `invoice.payment_failed`, and `customer.subscription.trial_will_end` — not just `checkout.session.completed`.
- [ ] **Content gating:** Every API route and Server Action that returns training content re-validates subscription status and level from the database — middleware is not the only gate.
- [ ] **Vimeo privacy:** All training videos have domain-level privacy set to the production domain only — test by opening the embed URL in an incognito window outside the app.
- [ ] **Meta Pixel:** Deduplication column in Meta Events Manager shows matches (not zero) for Pixel + CAPI events — not just "events received."
- [ ] **Medical cert flow:** Approved and rejected states both trigger email notifications to the user AND the admin queue shows review timestamp SLA alerts.
- [ ] **Assessment partial save:** Abandoning mid-assessment (closing browser) and returning to the funnel URL resumes at the correct step — email-linked state persists.
- [ ] **Trial end:** A user who starts a trial without a payment method receives pre-trial-end emails at Day 21 and Day 28, not just on expiry day.
- [ ] **Webhook idempotency:** Replaying the same Stripe event twice does not create two entitlements, two emails, or two database records.
- [ ] **CVE-2025-29927 patch:** `next` dependency is >= 14.2.25 (for v14) or >= 15.2.3 (for v15) in `package.json`.
- [ ] **Email capture before assessment:** A user who abandons at question 3 has their email in the leads table and receives the drop-off nurture sequence.

---

## Recovery Strategies

| Pitfall | Recovery Cost | Recovery Steps |
|---------|---------------|----------------|
| Access granted via redirect instead of webhook | HIGH | Audit all users who accessed content during the window; cross-reference with Stripe invoice status; revoke access for unpaid; send communication to affected users |
| Duplicate Stripe webhook processing | MEDIUM | Identify affected event IDs via logs; reverse duplicate entitlements or charges; implement idempotency key check retroactively; notify affected users |
| Meta double-counted conversions (no dedup) | MEDIUM | Implement `event_id` deduplication; reset the ad account's conversion window data if possible; recalibrate ROAS benchmarks; accept historical data is corrupted |
| Vimeo videos publicly accessible | MEDIUM | Immediately set domain privacy on all affected videos; rotate Vimeo video IDs if practical; audit if URLs were shared externally |
| Medical cert gate causing silent churn | LOW | Deploy pending state UI and email notifications immediately; reach out to users stuck in pending via back office manual outreach feature |
| CVE-2025-29927 middleware bypass in production | HIGH | Immediately patch Next.js version; audit server logs for requests with `x-middleware-subrequest` header; check if any gated content was accessed without valid sessions; force re-auth for all active sessions |

---

## Pitfall-to-Phase Mapping

| Pitfall | Prevention Phase | Verification |
|---------|------------------|--------------|
| Stripe access on redirect, not webhook | Stripe + subscription integration | Replay `checkout.session.completed` with a failed invoice; confirm access is NOT granted |
| Non-idempotent webhook processing | Stripe + subscription integration | Send the same webhook event twice; confirm no duplicate side effects |
| Middleware as sole auth boundary (CVE-2025-29927) | Auth + access control foundation | Send request with `x-middleware-subrequest` header; confirm gated API routes still return 401 |
| Assessment drop-off from long form | Landing page + funnel | A/B test with session recording; measure drop-off per question |
| Medical cert silent churn | Onboarding + cert gate phase | Run through full cert flow; verify pending state, approval email, rejection email all fire |
| Vimeo content accessible outside app | Gated content + video phase | Open embed URL outside app domain in incognito; confirm video refuses to play |
| Meta Pixel deduplication missing | Meta Pixel + tracking phase | Check Events Manager deduplication column; confirm match rate > 0% |
| Trial-to-paid conversion friction | Stripe + subscription + email phase | Let a test trial expire with no payment method; verify Day 21, Day 28, Day 30 emails fire |
| Content gating enforced only in UI | Gated content + training plan phase | Send authenticated API request for content above user's level; confirm 403 |
| Level/cert status trusted from client | Auth + access control foundation | Modify JWT claim locally; confirm server-side re-check catches the tampered claim |

---

## Sources

- [Stripe: Using webhooks with subscriptions](https://docs.stripe.com/billing/subscriptions/webhooks) — official, HIGH confidence
- [Stripe: Use free trial periods on subscriptions](https://docs.stripe.com/billing/subscriptions/trials/free-trials) — official, HIGH confidence
- [Stripe: Configure trial offers on subscriptions](https://docs.stripe.com/billing/subscriptions/trials) — official, HIGH confidence
- [Stripe: Entitlements](https://docs.stripe.com/billing/entitlements) — official, HIGH confidence
- [Stripe subscriptions: mistakes that leak revenue](https://appmaster.io/blog/stripe-subscriptions-without-code-mistakes-revenue-leakage) — MEDIUM confidence
- [Handling Payment Webhooks Reliably (Idempotency, Retries, Validation)](https://medium.com/@sohail_saifii/handling-payment-webhooks-reliably-idempotency-retries-validation-69b762720bf5) — MEDIUM confidence
- [Best practices for Stripe webhook integration](https://www.stigg.io/blog-posts/best-practices-i-wish-we-knew-when-integrating-stripe-webhooks) — MEDIUM confidence
- [CVE-2025-29927: Next.js Middleware Authorization Bypass — ProjectDiscovery](https://projectdiscovery.io/blog/nextjs-middleware-authorization-bypass) — HIGH confidence (CVE published)
- [CVE-2025-29927 — Snyk](https://snyk.io/blog/cve-2025-29927-authorization-bypass-in-next-js-middleware/) — HIGH confidence
- [Next.js Security Best Practices — Authgear](https://www.authgear.com/post/nextjs-security-best-practices) — MEDIUM confidence
- [How to Think About Security in Next.js — official Next.js blog](https://nextjs.org/blog/security-nextjs-server-components-actions) — official, HIGH confidence
- [Vimeo: Domain-level privacy](https://help.vimeo.com/hc/en-us/articles/30030693052305-How-do-I-set-up-domain-level-privacy) — official, HIGH confidence
- [Vimeo: oEmbed with private videos](https://help.vimeo.com/hc/en-us/articles/12427906892689-Use-oEmbed-with-private-videos) — official, HIGH confidence
- [Top 5 Meta Pixel Mistakes](https://www.conversios.io/blog/top-meta-pixel-mistakes-fix/) — MEDIUM confidence
- [Meta Pixel CAPI Deduplication with event_id](https://analyzify.com/hub/event-deduplication-for-meta-conversions) — MEDIUM confidence
- [Meta Conversions API: Complete Guide 2025](https://www.budindia.com/blog/meta-conversion-api-complete-guide-for-2025.php) — MEDIUM confidence
- [Multi-Step Form Drop-Off Rates](https://www.reform.app/blog/multi-step-form-drop-off-rates-how-to-reduce-them) — MEDIUM confidence
- [Funnel drop-off rate statistics 2025](https://www.amraandelma.com/funnel-drop-off-rate-statistics/) — MEDIUM confidence
- [Churn in subscription apps: top 5 cancellation reasons — RevenueCat](https://www.revenuecat.com/blog/growth/subscription-app-churn-reasons-how-to-fix/) — MEDIUM confidence
- [Fitness app retention — Digital Yield Group](https://digitalyieldgroup.com/blog/health-fitness-apps-the-resolutioner-churn-problem/) — MEDIUM confidence
- [Role-Based Access Control in Next.js 15 — Clerk](https://clerk.com/blog/nextjs-role-based-access-control) — MEDIUM confidence

---

*Pitfalls research for: subscription funnel + gated content web app (online running club)*
*Researched: 2026-04-02*
