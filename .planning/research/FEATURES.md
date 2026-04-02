# Feature Research

**Domain:** Online running club subscription — conversion funnel + gated training web app
**Researched:** 2026-04-02
**Confidence:** HIGH (core features), MEDIUM (competitive landscape), LOW (Meta Pixel health/wellness specifics)

---

## Feature Landscape

### Table Stakes (Users Expect These)

Features users assume exist. Missing these = product feels incomplete or untrustworthy.

| Feature | Why Expected | Complexity | Notes |
|---------|--------------|------------|-------|
| Clear value proposition on landing page | Users arrive from cold paid ads — they need immediate clarity on what they're buying before anything else | LOW | Hero section, benefits, social proof. No clarity = immediate bounce. |
| Testimonials / social proof | Subscription fitness purchases carry perceived risk; users validate via others | LOW | Real runners, ideally with photos and results. Video testimonials outperform static. |
| Structured training plan with weekly sessions | Core product promise — users expect a professional training structure, not ad-hoc advice | MEDIUM | Organized by mesocycle blocks, each with weekly session details and progression logic. |
| Level-appropriate content (Beginner/Intermediate/Advanced) | Runners know their level; generic one-size-fits-all plans feel amateur | MEDIUM | Three distinct annual plans. Wrong level assignment = early churn. |
| Explanation of each workout and training phase | Top competitors (Runna) differentiate on this — users now expect "why am I doing this?" alongside "what to do" | LOW | Per-session description, per-mesocycle purpose. Vimeo videos satisfy this. |
| Video content supporting training | Visual learning for technique; users expect multimedia, not text-only | MEDIUM | Vimeo embed per session/mesocycle. Already hosted — integration work only. |
| Email confirmation and onboarding sequence | Users expect confirmation after signup and a "what's next" guide | LOW | Triggered post-registration. Covered by ESP integration. |
| Account management (profile, subscription status, billing) | Users expect to self-serve — view plan, update card, cancel | MEDIUM | Stripe customer portal handles billing. App handles profile + plan. |
| Mobile-responsive web experience | Most traffic arrives from Meta mobile ads; desktop-only = broken funnel | MEDIUM | Responsive design. Next.js default. Not a native app — but must feel native on mobile. |
| Secure checkout with trusted brand | Credit card entry requires trust signals (SSL, Stripe badge, recognizable payment UI) | LOW | Stripe Checkout handles UI trust. Ensure HTTPS, domain credibility. |
| Subscription cancellation access | Users need to know they can leave; hiding cancel = churn trigger and chargebacks | LOW | Stripe customer portal covers this. Do not obscure it. |
| Progress visibility through the plan | Users need to know where they are in the annual program at a glance | MEDIUM | Mesocycle progress indicator, current week, locked future blocks visible but gated. |
| Live session scheduling / access | Coaching access is a core product differentiator being sold — users expect it to work | MEDIUM | Zoom/Meet links per session. Calendar view. Cannot be ad-hoc email links. |
| Community space | Subscription fitness products without community have higher churn; users expect peer support | MEDIUM | Forum or group chat. Integrate existing solution (e.g., Circle, Discord). Do not build from scratch. |
| Responsive support / contact channel | Users hitting problems (cert gate, billing, login) need a resolution path | LOW | Simple contact form or email. Not real-time chat. |

---

### Differentiators (Competitive Advantage)

Features that set this product apart. Not universally expected but create strong purchase conviction and reduce churn.

| Feature | Value Proposition | Complexity | Notes |
|---------|-------------------|------------|-------|
| Pre-payment level assessment quiz | Inverts the broken existing flow. Users discover their level before paying — builds trust, reduces post-purchase dissonance, and improves conversion. Personalization at checkout lifts conversion 28% (industry data). | MEDIUM | 15+ questions: running history, goals, availability, injuries, metrics. This is the core funnel innovation. |
| Intentional suspense delay before result reveal | Creates perceived value and anticipation around assessment result — makes the recommendation feel earned and credible, not instant and trivial | LOW | Pure frontend animation/delay. No technical complexity. High psychological impact. |
| Early email capture before quiz begins | Captures lead before any commitment. Enables remarketing even if user never reaches checkout. | LOW | Single email field, framed as "save your results." Feeds automated nurture sequence. |
| 1-month free trial scoped to first mesocycle | Demonstrates full product value (training + coaching + community) with natural progression gate. Better than generic free trials — shows depth without giving away the year. | MEDIUM | Stripe trial_period_days. Content gate by mesocycle index in app. Future blocks locked. |
| Medical certificate gate with admin approval | Creates a safety credibility signal. When marketed correctly ("we only accept athletes who meet our health standard") it frames the gate as a quality barrier, not bureaucracy. | MEDIUM | File upload post-registration. Admin approval queue in back office. Content fully blocked until approved. |
| Nutrition sessions with professionals | Expands perceived value beyond running — addresses a dimension Runna/TrainingPeaks don't cover for club members | LOW-MEDIUM | Same scheduling mechanism as coaching. Add nutrition specialist calendar. |
| Three-pronged remarketing system | Converts leads that drop anywhere in the funnel, not just checkout abandoners. Most platforms only target checkout exits. | HIGH | Requires: (1) Meta Pixel with full event coverage, (2) ESP automated sequences, (3) back office manual outreach queue for high-value drops. |
| Lead management in back office (manual outreach) | Coaches or sales staff can see exactly where leads dropped and reach out personally — a high-touch differentiator for a coaching product | MEDIUM | Back office shows assessment completers who didn't convert, with their level result. |
| Content unlocked sequentially (mesocycle progression) | Prevents overwhelm and increases perceived freshness of content over the year — users always have "something new coming" | MEDIUM | Gate each mesocycle block behind prior completion or time. Builds anticipation. |
| Certificate approval as trust-building touchpoint | Admin-to-user interaction during onboarding creates an early human connection moment, increasing attachment before content begins | LOW | Email notification on approval. Simple but impactful. |

---

### Anti-Features (Commonly Requested, Often Problematic)

Features that seem like good ideas but create disproportionate cost, complexity, or user confusion.

| Feature | Why Requested | Why Problematic | Alternative |
|---------|---------------|-----------------|-------------|
| Native mobile app (iOS/Android) | "Users are on mobile" | 2x development surface, app store delays, native push notification complexity, maintenance overhead. Web-first is already decided and valid. | Responsive PWA-quality web app. Ensure the web experience feels native on mobile — smooth transitions, bottom-nav patterns for mobile. |
| Real-time DM / private messaging between users | Community engagement | High moderation burden, privacy requirements, significant build complexity. Most value comes from group community, not 1:1 DMs. | Community space (group forum/channel). Coach communication via scheduled sessions. |
| Automated adaptive training plan generation | Feels cutting-edge | Pre-built plans per level are the product. Adaptive generation requires feedback loops, ML, ongoing maintenance, and introduces variability that the coaching team can't guarantee. | Static annual plans per level. Coach sessions are the "adaptation" layer. |
| Custom video hosting platform | Control over playback | Vimeo already hosts content. Building video hosting introduces CDN costs, transcoding, player development, and security at scale. | Vimeo embeds. Simple. Already decided. |
| Custom email marketing platform | One less integration | Deliverability, unsubscribe compliance (GDPR/CAN-SPAM), list management, and campaign tooling are solved problems. Build time is wasted on infrastructure. | Integrate established ESP (Brevo, Mailchimp, ConvertKit). Webhook-triggered from app events. |
| Custom chat/forum from scratch | Brand consistency | Moderation tools, search, notifications, mobile UX, and spam filtering are significant engineering effort. | Embed Circle.so, Discord, or Slack community. White-label or iframe options available. |
| Wearable / GPS watch data import (Garmin, Apple Watch, Strava) | "Serious runners track data" | Requires OAuth integrations with multiple platforms, data normalization, and ongoing API maintenance as platforms change. Not core to value prop. | Out of scope for v1. Consider for v2 if retention data shows it's a churn driver. |
| AI chatbot for training questions | Feels premium | Undermines the coaching value proposition. Users paying for human coaching who get AI responses feel cheated. Creates liability for training advice. | Human coaches in community and live sessions. That's the differentiator. |
| Gamification (points, leaderboards, badges) | Strava proved it works for retention | Adds UI complexity, requires a points economy design, and can feel childish in a premium coaching context. Strava's success is because it's social-first. | Community challenges and group accountability within coaching sessions and community space. |
| Automated cancellation win-back flows | Reduce churn | Cancellation win-backs require complex subscription state management and can frustrate users trying to cancel cleanly. | Strong pre-churn retention: coaching access, community value, and timely manual outreach from back office when engagement drops. |

---

## Feature Dependencies

```
[Email Capture]
    └──enables──> [Automated Email Nurture Sequence]
    └──enables──> [Manual Outreach from Back Office]

[Level Assessment Quiz]
    └──requires──> [Email Capture] (capture before quiz result)
    └──produces──> [Level Assignment]
                       └──requires──> [Stripe Checkout]
                                          └──produces──> [Active Subscription]
                                                             └──requires──> [Medical Certificate Upload]
                                                                                └──requires──> [Admin Certificate Approval]
                                                                                                   └──unlocks──> [Training Content Access]

[Training Content Access]
    └──requires──> [Mesocycle Gate Logic] (subscription status + level + mesocycle index)
    └──includes──> [Vimeo Video Embeds]
    └──includes──> [Weekly Session Detail Pages]

[Live Coaching Sessions]
    └──requires──> [Active Subscription]
    └──requires──> [Session Scheduling UI]

[Community Space]
    └──requires──> [Active Subscription] (or Trial)
    └──independent of──> [Medical Certificate Gate] (available during trial before cert approved)

[Meta Pixel Remarketing]
    └──requires──> [Pixel Events on all funnel steps]
    └──enhances──> [Email Nurture Sequence] (same audiences, different channel)
    └──requires──> [Checkout Page] (Purchase/InitiateCheckout events)

[Back Office Admin]
    └──requires──> [User Management]
    └──requires──> [Certificate Approval Queue]
    └──requires──> [Lead Management View] (assessment completers who didn't convert)
    └──requires──> [Content Access Control]
    └──requires──> [Analytics / Funnel Visibility]

[Free Trial]
    └──requires──> [Stripe Trial Period Configuration]
    └──requires──> [Mesocycle Content Gate] (trial = only mesocycle 1 accessible)
    └──converts-to──> [Paid Subscription]
```

### Dependency Notes

- **Medical certificate gate requires active subscription first:** Users only reach the certificate gate after completing Stripe checkout. The gate is post-payment, not pre-payment — this is intentional (do not block checkout with cert requirement).
- **Community space is independent of certificate gate:** Trial users and users awaiting cert approval should still access the community — it demonstrates value and reduces early churn during the gate window.
- **Meta Pixel events depend on funnel page structure:** Pixel tracking must be planned before page development begins — retrofitting event tracking is error-prone and risks missing attribution data from day one.
- **Level assignment must persist through checkout:** The level result from the quiz must survive the Stripe checkout redirect and be correctly applied to the user's account. State management across this boundary is a known failure point.
- **Back office certificate approval triggers content unlock:** This is a manual human step in an otherwise automated flow — the notification system (email to user on approval) must be reliable.

---

## MVP Definition

### Launch With (v1)

Minimum needed to run paid ads and convert real users.

- [x] Landing page with strong value proposition, testimonials, and CTA — without this, no funnel entry
- [x] Email capture before quiz begins — the cheapest lead, must not be skipped
- [x] Level assessment quiz (15+ questions) with suspense delay and result reveal — the core conversion mechanism
- [x] Stripe checkout: monthly + annual plans, 1-month free trial — revenue cannot exist without this
- [x] Post-checkout medical certificate upload gate — non-negotiable business requirement
- [x] Back office certificate approval with email notification to user — manual but must work reliably
- [x] Gated training content: 3 levels, annual plan organized by mesocycles, Vimeo embeds — the product users are paying for
- [x] Mesocycle progression gate (free trial = mesocycle 1 only; paid = all) — enforces trial boundary
- [x] Live coaching session scheduling/access (Zoom/Meet calendar) — sold as part of the subscription
- [x] Community space (integrated, not custom-built) — reduces early churn; available to trial + paid
- [x] Meta Pixel with full funnel event coverage — required for ad optimization from first campaign
- [x] Automated email sequence for funnel drop-offs — highest ROI remarketing channel
- [x] Back office: user management, lead list (non-converters), content access control, basic analytics — admin cannot operate blind

### Add After Validation (v1.x)

Add once the funnel is live and generating data.

- [ ] Nutrition session scheduling — adds value proposition breadth; add once coaching scheduling is proven
- [ ] Manual outreach UI improvements in back office — start with basic list; improve UX after team uses it
- [ ] Meta retargeting custom audiences refinement — initial pixel setup ships at launch; audience segmentation improves over first 60 days of data
- [ ] Annual plan content for mesocycles 2–12 per level — launch can ship mesocycles 1–3 to validate; full year content must follow before trial conversions hit mesocycle 2

### Future Consideration (v2+)

Defer until product-market fit is confirmed.

- [ ] Wearable/GPS data import (Garmin, Strava) — only if churn analysis shows tracking disconnection is a retention driver
- [ ] Progress analytics per user (dashboard with completion rates, pacing trends) — high user value but requires data model investment; validate demand first
- [ ] Referral / affiliate program — proven retention lever but requires member base first
- [ ] Multiple coach profiles / multi-level admin roles — only needed if team scales beyond 1–2 coaches

---

## Feature Prioritization Matrix

| Feature | User Value | Implementation Cost | Priority |
|---------|------------|---------------------|----------|
| Landing page + value prop | HIGH | LOW | P1 |
| Email capture pre-quiz | HIGH | LOW | P1 |
| Level assessment quiz | HIGH | MEDIUM | P1 |
| Result suspense + reveal | HIGH | LOW | P1 |
| Stripe checkout (monthly/annual + trial) | HIGH | MEDIUM | P1 |
| Medical certificate gate | MEDIUM | MEDIUM | P1 |
| Admin certificate approval | MEDIUM | LOW | P1 |
| Gated training content (3 levels, mesocycles) | HIGH | HIGH | P1 |
| Vimeo video embeds per session | HIGH | LOW | P1 |
| Live coaching session access | HIGH | MEDIUM | P1 |
| Community space (integrated) | MEDIUM | LOW-MEDIUM | P1 |
| Meta Pixel full funnel events | HIGH | MEDIUM | P1 |
| Automated email nurture sequence | HIGH | MEDIUM | P1 |
| Back office (user + lead + cert + content + analytics) | HIGH | HIGH | P1 |
| Nutrition sessions scheduling | MEDIUM | LOW | P2 |
| Manual outreach UI in back office | MEDIUM | LOW | P2 |
| Meta custom audiences refinement | MEDIUM | LOW | P2 |
| Progress dashboard per user | MEDIUM | MEDIUM | P3 |
| Wearable integrations | LOW | HIGH | P3 |
| Referral / affiliate program | MEDIUM | MEDIUM | P3 |

**Priority key:**
- P1: Must have for launch — funnel cannot run without it
- P2: Should have — add in first weeks after launch validation
- P3: Nice to have — only after product-market fit is confirmed

---

## Competitor Feature Analysis

| Feature | Runna | TrainingPeaks | Our Approach |
|---------|-------|---------------|--------------|
| Pre-payment level assessment | Detailed onboarding quiz | Basic goal-setting form | Full 15+ question quiz with suspense reveal — deeper than Runna |
| Training plan structure | Weekly adaptive plans per goal | Coach-assigned plans; heavy analytics | Static annual plan per level, organized in mesocycles with progressive unlock |
| Video content per session | Minimal | None in base | Vimeo per mesocycle — technique and educational |
| Live coaching | None (AI coach via chat) | Coach marketplace (third-party) | First-party coaching via Zoom/Meet — human differentiator |
| Community | In-app community | None | Integrated community space (Circle/Discord) |
| Nutrition | None | None | Nutrition sessions with professionals |
| Free trial | 7-day free trial | 30-day free trial | 1 month, scoped to first mesocycle — shows depth not just width |
| Medical gate | None | None | Admin-approved certificate gate — safety credibility signal |
| Remarketing / back office | No | No | Full three-channel remarketing + lead management back office |
| Pricing | $17.99/month or $119.99/year | $19.99/month or $119.99/year | Monthly + annual (exact pricing TBD) |

---

## Key Risks to Surface for Roadmap

1. **Meta Pixel health & wellness restrictions (2025):** Meta blocked lower-funnel conversion events (Purchase, Add to Cart) for health and wellness brands starting January 2025. The funnel relies on Meta for acquisition — this directly impacts ad optimization. Mitigation: Use Conversions API (server-side) alongside browser pixel, use compliant event names, and validate event visibility in Events Manager before spending. **This needs a dedicated research flag for the tracking phase.**

2. **Level assignment state persistence through Stripe redirect:** Quiz result → checkout → post-payment account creation is a critical state boundary. The level must survive the Stripe checkout redirect cleanly. This is a known failure mode in quiz-to-checkout funnels. Must be handled via server-side session or pre-created user record before checkout begins.

3. **Medical certificate gate creates conversion friction:** Users who complete checkout but can't access content immediately may churn before cert approval. Mitigation: (a) Set expectation on checkout confirmation page, (b) make cert upload frictionless with mobile camera support, (c) process approvals within 24h with SLA, (d) give access to community space immediately so users feel engaged during the wait.

4. **Content readiness dependency:** The gated training content (3 levels × annual mesocycle plan) must be populated before launch. If content is incomplete, the trial experience will fail to convert. Phased content population (mesocycles 1–3 first) is a pragmatic approach.

---

## Sources

- [Runna App Review 2025 — TechScoopNow](https://techscoopnow.com/runna-app-review-2025/)
- [Runna vs Strava — Runna Official](https://www.runna.com/runna-vs-strava)
- [Beyond Strava: 8 Training Platforms That Go the Distance (2025)](https://centenary.day/blog/article/beyond-strava-8-training-platforms-go-distance-2025)
- [State of Subscription Apps 2025 — RevenueCat](https://www.revenuecat.com/state-of-subscription-apps-2025/)
- [Fitness App Development in 2026 — Attract Group](https://attractgroup.com/blog/fitness-app-development-in-2026-key-features-monetization-models-and-cost-estimates/)
- [Health & Fitness App Benchmarks 2026 — Business of Apps](https://www.businessofapps.com/data/health-fitness-app-benchmarks/)
- [What Studio Owners Get Wrong About Free Trials — Vibefam](https://vibefam.com/what-studio-owners-get-wrong-about-free-trials-and-what-converts-better/)
- [Gym Member Retention Strategies 2026 — Trainerize](https://www.trainerize.com/blog/gym-member-retention-strategies/)
- [Why Athlete Engagement Drives Gym Member Retention — SugarWOD](https://www.sugarwod.com/2026/03/why-athlete-engagement-is-the-key-to-gym-member-retention/)
- [Meta Pixel and Conversions API Setup Guide 2026 — FunnelFox](https://blog.funnelfox.com/meta-pixel-and-conversions-api/)
- [2025 Meta's Tracking Restrictions For Health & Wellness Brands — Polar Analytics](https://www.polaranalytics.com/post/2025-metas-tracking-restrictions-for-health-wellness-are-here----heres-how-to-fix-it)
- [Sensitive Ad Categories: Meta's 2025 Rule Changes — Foxwell Digital](https://www.foxwelldigital.com/blog/sensitive-ad-categories-changes-coming-to-meta-in-2025)
- [Configure Free Trials — Stripe Documentation](https://docs.stripe.com/payments/checkout/free-trials)
- [20 Top Online Coaching Platforms 2026 — Whop](https://whop.com/blog/online-coaching-platforms/)
- [Mesocycles in Training — CoachRx](https://www.coachrx.app/articles/mesocycles-in-training-the-key-to-program-design-efficiency)
- [7 Strategies for Fitness Apps to Double Free Trial Conversion — Medium](https://medium.com/@nathaliabailey/7-strategies-for-fitness-apps-and-software-to-double-free-trial-to-purchase-conversion-rates-4d82c4a82cd4)

---
*Feature research for: Online running club subscription funnel + gated training web app*
*Researched: 2026-04-02*
