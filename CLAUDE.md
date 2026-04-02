<!-- GSD:project-start source:PROJECT.md -->
## Project

**Running Club Funnel & Web App**

A conversion-optimized landing page, assessment funnel, and gated web application for an online running club subscription. Replaces an existing broken funnel (poorly structured landing page, post-payment assessment, Moodle-based content delivery) with a modern lead capture → level assessment → checkout → training platform experience. Users arrive from paid ads and flow through a polished funnel into a full-year coached training program.

**Core Value:** Users can discover their running level before paying, then seamlessly purchase and access a structured annual training program with coaching, community, and education — all in one platform.

### Constraints

- **Tech stack**: Next.js on Vercel — non-negotiable
- **Backend/Auth/Storage**: Supabase (Postgres + Auth + Storage) — single platform for DB, auth, file storage
- **Payments**: Rebill — LATAM-focused payment processor, non-negotiable
- **Video hosting**: Vimeo — content already hosted there
- **Tracking**: Meta Pixel with full funnel events — critical for ad optimization
- **Live sessions**: Zoom/Meet — existing coach workflow, integrate don't replace
- **Scope**: Full funnel + web app must be live end-to-end before launching ads
<!-- GSD:project-end -->

<!-- GSD:stack-start source:research/STACK.md -->
## Technology Stack

## Recommended Stack
### Core Technologies
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Next.js | 15.x (15.2.4 current stable) | Full-stack React framework | Non-negotiable per project constraints. App Router is the standard for new projects — Server Components reduce client JS, Server Actions eliminate boilerplate API routes for checkout flows, middleware handles auth gating at the edge. Next.js 16 is releasing but 15.x is the production-stable choice today. |
| React | 19.x | UI runtime | Ships with Next.js 15. Required for React Server Components and use of concurrent features. No separate decision needed. |
| TypeScript | 5.x | Type safety | Standard for all Next.js SaaS projects in 2025+. Zod schemas + TypeScript gives end-to-end type safety from form to DB. |
| Tailwind CSS | 4.x | Utility-first styling | De-facto standard for Next.js projects. Compile-time purging, zero runtime CSS-in-JS overhead, and perfect integration with shadcn/ui components. |
| shadcn/ui | latest (CLI-managed) | Component library | The standard accessible component foundation in 2025 Next.js SaaS. Built on Radix UI primitives + Tailwind. You own the source — no version lock. Used by Next.js official SaaS starter. Assessment multi-step forms, modals, progress indicators all have solid primitives here. |
### Database & ORM
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Neon PostgreSQL | managed (serverless) | Primary database | Vercel's first-party recommended Postgres. Serverless with scale-to-zero — appropriate for this project's traffic profile (paid ad bursts, not always-on). Branch-per-preview-deployment is a major DX win. Acquired by Databricks in 2025 at ~$1B — well-funded and production-stable. |
| Drizzle ORM | 0.45.x | Type-safe DB queries | Preferred over Prisma for Vercel/serverless deployments: ~33KB bundle vs Prisma's ~800KB binary engine. No code generation step. SQL-first philosophy means you write what you mean. Faster cold starts on Vercel. The 2026 consensus has shifted to Drizzle for new serverless projects. |
### Authentication
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Clerk | latest | User authentication + management | Best choice for this project specifically. Pre-built UI components (sign-in, sign-up, user profile) eliminate weeks of auth work. First-class Next.js App Router support with middleware integration for content gating. Admin SDK for back-office user management is critical for certificate approval workflow. Free tier covers 10,000 MAUs — more than adequate for launch. $0.02/MAU after that. Auth.js v5 is still in beta and has joined Better Auth; avoid until stable. |
### Payments
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| stripe (Node SDK) | 21.x | Subscription management, webhooks | Non-negotiable per project constraints. Use Stripe Checkout for the payment page — fastest path, handles 3DS, fraud, and mobile. Monthly + annual pricing maps directly to Stripe's recurring price objects. Webhook handlers in Route Handlers (not Server Actions) for subscription lifecycle events. |
| @stripe/stripe-js | 9.x | Client-side Stripe.js loading | Required for Stripe Elements / Payment Element on client. Loads Stripe.js async with correct CSP headers. |
### Forms & Validation
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| React Hook Form | 7.x | Form state management | Standard for complex forms in 2025 React/Next.js. Ref-based (not state-based) — minimal re-renders critical for a 15+ question assessment. Integrates with Zod via `@hookform/resolvers`. shadcn/ui's Form component wraps this. |
| Zod | 3.x | Schema validation | TypeScript-first validation. Single schema definition shared between client validation (RHF resolver) and server validation (Server Actions). Generates TypeScript types automatically — no duplication. |
### Email
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Resend | latest | Transactional email delivery | Purpose-built for developers. Native Next.js/Server Actions integration. Generous free tier (3,000 emails/month). Direct competitor to SendGrid but far better DX. |
| React Email | 3.x | Email template rendering | Lets you build email templates as React components with hot reload. Integrates natively with Resend. One codebase for emails and UI — no separate templating language. Use for: post-assessment follow-ups, welcome series, lead re-engagement sequences. |
### Media
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| @vimeo/player | 2.x | Vimeo player SDK | Official Vimeo JS SDK. Use this over `react-player` or `@u-wave/react-vimeo` for fine-grained playback control: track watch percentage, trigger events on completion, enforce gating (pause if subscription lapses). Wrap in a `'use client'` component. |
### File Storage
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Vercel Blob | latest | Medical certificate uploads | First-party Vercel product. Zero configuration for Next.js — just import and call. Handles private/public access control, streaming, and direct client uploads. Medical certificate uploads are small files (< 10MB) so server-side upload path is fine. Avoid S3 unless you need compliance certifications (HIPAA) — this project doesn't require them. |
### Tracking
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Custom implementation (Script component) | N/A | Meta Pixel integration | No library needed. Use Next.js `<Script strategy="afterInteractive">` in the root layout with `'use client'`. Fire standard events (`PageView`, `Lead`, `InitiateCheckout`, `Purchase`, `CompleteRegistration`) via `fbq()` calls in client components at each funnel step. Server-side Conversions API via Route Handler provides deduplication and improves match rates — critical for iOS 14+ attribution. |
### State Management
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| TanStack Query (React Query) | 5.x | Server state / async data caching | Manages subscription status, content availability, and user data fetching on the client. Caches subscription gating checks to avoid hitting DB on every render. Pairs with Drizzle + Next.js Route Handlers or Server Actions. |
| Zustand | 5.x | Client UI state | Lightweight global state for: assessment wizard progress, multi-step form state across navigation, modal/sidebar open states. Does NOT fetch data — that's TanStack Query's job. |
### Community
| Technology | Version | Purpose | Why Recommended |
|------------|---------|---------|-----------------|
| Discord server (external) | N/A | Community space | Do not build a custom chat. Discord is free, familiar to fitness/sports communities, and supports moderation. Embed a Discord join link in the gated app. Coach can create channels per level (Beginner/Intermediate/Advanced) and per mesocycle. Zero maintenance cost. If Discord feels off-brand, Circle.so is the premium community-as-a-service alternative but adds $99+/month. |
## Supporting Libraries
| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| `@hookform/resolvers` | 3.x | Bridges React Hook Form + Zod | Every form in the project |
| `date-fns` | 3.x | Date manipulation | Mesocycle scheduling, subscription trial logic, date display |
| `clsx` + `tailwind-merge` | latest | Conditional class merging | All components — standard shadcn/ui pattern |
| `lucide-react` | latest | Icon set | shadcn/ui default icon set — consistent throughout |
| `next-themes` | latest | Dark/light mode | Optional but easy to add if brand requires it |
| `sharp` | latest | Image optimization | Required by Next.js `<Image>` for local image processing on Vercel |
| `@vercel/analytics` | latest | Vercel web analytics | Free, privacy-first page view analytics built into Vercel dashboard. Supplement (not replace) Meta Pixel |
| `@vercel/speed-insights` | latest | Core Web Vitals monitoring | Free on Vercel, critical for conversion optimization — slow LCP kills ad ROI |
## Development Tools
| Tool | Purpose | Notes |
|------|---------|-------|
| `drizzle-kit` | DB migrations + Drizzle Studio | Run `drizzle-kit generate` + `drizzle-kit migrate` for schema changes. Drizzle Studio is a browser-based DB browser |
| ESLint + `eslint-config-next` | Linting | Configured automatically by `create-next-app`. Note: `next lint` command is deprecated in 15.5+; use `eslint` directly |
| Prettier | Code formatting | Add `prettier-plugin-tailwindcss` to auto-sort Tailwind class names |
| `stripe-cli` | Local webhook testing | Required for local Stripe webhook development. Run `stripe listen --forward-to localhost:3000/api/webhooks/stripe` |
| Vercel CLI | Preview deployments | `vercel dev` for local environment parity. Critical for testing Vercel Blob and Neon integrations locally |
## Installation
# Create project
# Core runtime dependencies
# shadcn/ui setup (interactive CLI — do this after core install)
# Dev dependencies
# Stripe CLI (macOS with Homebrew)
## Alternatives Considered
| Recommended | Alternative | When to Use Alternative |
|-------------|-------------|-------------------------|
| Clerk | Auth.js v5 / NextAuth | Auth.js makes sense if you need zero vendor lock-in and have time to build user management UI from scratch. NOT recommended here — Clerk's admin SDK maps directly to the back-office user/certificate management requirement. |
| Clerk | Supabase Auth | Supabase Auth is compelling if you also choose Supabase for your database (RLS integration is tight). Since we're using Neon + Drizzle, Supabase Auth would be a partial dependency on Supabase — worse than either using all of Supabase or none of it. |
| Drizzle ORM | Prisma | Prisma is more beginner-friendly and has a better visual schema editor. Choose Prisma if the team has never used Drizzle and DX speed matters more than cold-start performance. Both work fine for this project's scale. |
| Neon PostgreSQL | Supabase | Supabase is a full BaaS (auth + DB + storage + realtime). If you were starting from zero with no constraints, Supabase is compelling. Since auth (Clerk) and storage (Vercel Blob) are already decided, Supabase's bundled features are redundant. |
| Neon PostgreSQL | PlanetScale / MySQL | PlanetScale dropped its free tier in 2024 and branching model has changed. PostgreSQL is the better fit for Drizzle and the ecosystem tooling. |
| Discord (community) | Circle.so | Choose Circle.so if community is a primary product differentiator and you need white-labeling, native mobile app, and paid courses. At $99+/month it's overkill for launch — prove community value first with Discord. |
| React Email + Resend | Loops.so | Loops is a better fit for pure marketing email sequences with a no-code editor. Use Loops if the team wants product managers to own email copy without code changes. Resend is preferred here because the email sequences require dynamic data (assessment results, level, trial status). |
## What NOT to Use
| Avoid | Why | Use Instead |
|-------|-----|-------------|
| Pages Router | Deprecated approach for new projects. Server Components and Server Actions don't work in Pages Router. This project needs both for gated content and Stripe checkout flows. | App Router exclusively |
| Next.js API Routes (Pages Router style) | The old `pages/api/` pattern. Still works but bypasses Server Actions benefits. | Route Handlers (`app/api/`) for webhooks; Server Actions for form submissions and mutations |
| `next-auth` v4 | The stable release is now 4.24.13 but is effectively abandoned — Auth.js merged with Better Auth and the path forward is unclear. v5 is still beta after 2+ years. | Clerk |
| Prisma in production on Vercel (free tier) | Prisma's binary query engine is ~800KB. On Vercel's free tier serverless functions, this causes cold start timeouts. Fine on paid plans with larger function memory. | Drizzle ORM |
| `react-facebook-pixel` npm package | Unmaintained (last release 2020). Wraps an outdated fbq pattern. Breaks with Next.js App Router hydration. | Manual `<Script>` implementation + fbq calls |
| `@u-wave/react-vimeo` | Community-maintained wrapper that abstracts away the official SDK. Limited event API surface. | `@vimeo/player` (official SDK) directly |
| Moodle / LMS platforms | Current state of the project. Custom content gating in Next.js via Drizzle + Clerk metadata is straightforward and gives full control over mesocycle unlock logic. | Custom gated content in Next.js |
| Redux / Redux Toolkit | Heavy for this project's state needs. No complex client-side state graphs exist here. | Zustand (UI state) + TanStack Query (server state) |
| CSS-in-JS (styled-components, Emotion) | Runtime overhead, incompatible with React Server Components (they require client boundary). | Tailwind CSS |
## Stack Patterns by Variant
- Use a Route Handler at `app/api/webhooks/stripe/route.ts`
- NOT a Server Action — webhooks come from Stripe, not the browser
- Use `await request.text()` (not `.json()`) to get raw body for signature verification
- Verify with `stripe.webhooks.constructEvent(body, sig, secret)` before processing
- Store subscription status and level in Clerk's user metadata (`publicMetadata`) on successful Stripe webhook
- Read from Clerk's `auth()` in Server Components — no DB query needed on every page
- Only query DB for granular mesocycle progression checks
- Use Zustand to persist wizard state across steps (survives route navigation)
- Use React Hook Form + Zod for per-step validation
- Submit the complete assessment payload as a single Server Action at the final step
- Fire Meta Pixel `Lead` event on email capture (step 1), `InitiateCheckout` on level reveal
- Client: `fbq('track', 'Purchase', {...})` on checkout success page
- Server: Duplicate the event via Meta Conversions API Route Handler for deduplication
- Pass `event_id` in both to allow Meta to deduplicate — critical for accurate ROAS reporting
- Upload to Vercel Blob from the client using client upload token flow
- Store blob URL in DB with status: `pending | approved | rejected`
- Back-office admin changes status — triggers Clerk `publicMetadata.certStatus` update
- Content gating checks `certStatus === 'approved'` via Clerk auth object
## Version Compatibility
| Package | Compatible With | Notes |
|---------|-----------------|-------|
| `next@15.x` | `react@19.x`, `react-dom@19.x` | Always upgrade React alongside Next.js |
| `@clerk/nextjs@latest` | `next@15.x` | Clerk releases keep pace with Next.js versions. Check Clerk changelog on Next.js version bumps. |
| `drizzle-orm@0.45.x` | `@neondatabase/serverless` | Use `neon()` function from `@neondatabase/serverless` as Drizzle's HTTP driver for Edge/serverless. Use `Pool` from `@neondatabase/serverless` for WebSocket connections. |
| `@tanstack/react-query@5.x` | `react@18.x+` | v5 requires React 18+ (concurrent features). Compatible with React 19. |
| `stripe@21.x` | Stripe API `2025-06-30.basil` | Pin your Stripe API version in `new Stripe(key, { apiVersion: '...' })`. Don't use latest default — Stripe API versions can break unexpectedly. |
## Sources
- [Next.js 15.5 official blog post](https://nextjs.org/blog/next-15-5) — Confirmed 15.5 is the latest stable, Next.js 16 releasing with Turbopack-default
- [github.com/nextjs/saas-starter](https://github.com/nextjs/saas-starter) — Official Next.js SaaS starter confirming Drizzle + Neon + shadcn/ui as the canonical reference stack
- [vercel.com/marketplace/neon](https://vercel.com/marketplace/neon) — Neon as Vercel's first-party Postgres integration, production-ready as of Oct 2025
- [drizzle-orm npm](https://www.npmjs.com/package/drizzle-orm) — Current version 0.45.2 confirmed
- [@stripe/stripe-js npm](https://www.npmjs.com/package/@stripe/stripe-js) — Current version 9.0.1 confirmed; stripe Node SDK 21.0.1
- [stripe Next.js 15 complete guide](https://www.pedroalonso.net/blog/stripe-nextjs-complete-guide-2025/) — Server Actions for checkout, Route Handlers for webhooks
- [Clerk auth pricing 2025](https://www.getmonetizely.com/articles/clerk-pricing-in-2025-how-the-free-tier-really-compares-to-paid-plans) — 10K MAU free, $0.02/MAU after (MEDIUM confidence — from third-party analysis)
- [Auth.js merged into Better Auth](https://news.ycombinator.com/item?id=45389293) — Confirms Auth.js instability; Clerk recommendation stands (MEDIUM confidence)
- [Drizzle vs Prisma 2026](https://makerkit.dev/blog/tutorials/drizzle-vs-prisma) — Drizzle recommended for serverless/Vercel (MEDIUM confidence — industry blog)
- [makerkit Drizzle vs Prisma](https://anotherwrapper.com/blog/drizzle-vs-prisma) — Confirms ~33KB vs ~800KB bundle size delta
- [Meta Pixel Next.js App Router guide](https://instincthub.com/blog/how-to-add-meta-pixel-facebook-pixel-to-nextjs-app-router-full-step-by-step-tutorial) — Script component pattern confirmed (MEDIUM confidence)
- [React Email + Resend Vercel template](https://vercel.com/templates/next.js/react-email-resend) — Official Vercel template confirming this pairing
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->
## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->
## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:workflow-start source:GSD defaults -->
## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd:quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd:debug` for investigation and bug fixing
- `/gsd:execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->



<!-- GSD:profile-start -->
## Developer Profile

> Profile not yet configured. Run `/gsd:profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
