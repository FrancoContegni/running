# Phase 1: Foundation - Research

**Researched:** 2026-04-02
**Domain:** Next.js 16 scaffold, Supabase Auth + Postgres + RLS, i18n with next-intl, middleware/proxy route infrastructure
**Confidence:** HIGH (core stack verified via npm registry + official docs)

---

<user_constraints>
## User Constraints (from CONTEXT.md)

### Locked Decisions

- **D-01:** Email capture in the funnel creates a **lead record** in a `leads` table — NOT a Supabase Auth account. Auth account is created only after successful payment via Rebill.
- **D-02:** Lead records store **full assessment data**: email, all assessment answers, assigned level, funnel stage, timestamps.
- **D-03:** Auth method is **passwordless OTP via email** using Resend as custom SMTP. No passwords anywhere in the system.
- **D-04:** Social login via **Google** and **Facebook** SSO through Supabase Auth.
- **D-05:** Post-payment first login: user receives OTP email to authenticate for the first time. Seamless — no password setup step.
- **D-06:** **Progressive migrations** — Phase 1 builds only core tables (leads, users/profiles). Each subsequent phase adds its own tables via new migrations.
- **D-07:** Training content is **hybrid**: structure in DB tables; content descriptions as MDX or static files; videos hosted on Vimeo.
- **D-08:** Vercel account exists. Supabase project needs to be created.
- **D-09:** **Dev + Prod only** — two environments. Vercel preview deploys for testing branches.
- **D-10:** No custom domain yet — use Vercel default URL initially.
- **D-11:** Resend account exists (paid). Sending domain **not yet verified** — needs DNS setup.
- **D-12:** Supabase Auth configured with Resend as custom SMTP for OTP delivery.
- **D-13:** Rebill account exists with API keys available.
- **D-14:** Phase 1 should stub webhook endpoint and set up env vars for Rebill. Actual checkout integration is Phase 3.
- **D-15:** Payment methods TBD — will be decided during Phase 3.
- **D-16:** i18n framework wired from day one. **Three locales**: `es-AR`, `es-MX`, `es` (generic Spanish fallback).
- **D-17:** The purpose is **regional Spanish variants** — modismos and phrasing differences, not just translation.
- **D-18:** Locale detection via **IP geolocation / browser locale**, with user override option.
- **D-19:** Spanish only at launch — no English. But i18n infrastructure supports adding languages later.

### Claude's Discretion

- App Router layout groups structure (public vs authenticated vs admin split)
- Whether admin is same Next.js app (/admin routes) or separate project
- URL-level organization
- Email sender strategy (single vs multiple sender addresses)
- Admin access pattern (role column vs separate table)
- RLS policy granularity per table

### Deferred Ideas (OUT OF SCOPE)

None — discussion stayed within phase scope
</user_constraints>

---

<phase_requirements>
## Phase Requirements

| ID | Description | Research Support |
|----|-------------|------------------|
| ACCS-01 | User can create an account and manage their profile | Supabase Auth OTP + social login + profiles table pattern documented below |
| ACCS-07 | Level assignment (from assessment) persists correctly through Rebill checkout and into the user's account | Lead record stores level; Rebill webhook (Phase 3) links lead to created user — stub structure established in Phase 1 schema |
</phase_requirements>

---

## Summary

This phase establishes the complete project infrastructure: Next.js 16 scaffold, Supabase project (Postgres + Auth), core database schema (leads and profiles tables with RLS), Supabase-aware route protection via `proxy.ts`, and the next-intl i18n framework for three Spanish regional locales.

The most significant discovery affecting planning is that **Next.js 16 is now the stable release** (npm `latest` tag = 16.2.2, published October 21 2025). `middleware.ts` is deprecated in Next.js 16 in favor of `proxy.ts`. All middleware patterns must use `proxy.ts`. Supabase documentation already targets Next.js 16 with the `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` environment variable name and `getClaims()` server-side validation.

The second key architectural point is that **Supabase Auth + `@supabase/ssr` replaces Clerk** as the auth provider (per CONTEXT.md decisions). This means JWT metadata claims work differently — session claims are managed via Supabase JWTs, not Clerk's `publicMetadata`. The middleware checks `supabase.auth.getClaims()` to verify session state, and user metadata (level, cert_status, role) must be stored in Supabase's `user_metadata` or the application's `profiles` table.

**Primary recommendation:** Scaffold with `npx create-next-app -e with-supabase` (official Supabase template), then layer in next-intl and the custom schema. This gets the proxy/client pattern correct from the start.

---

## Standard Stack

### Core

| Library | Version | Purpose | Why Standard |
|---------|---------|---------|--------------|
| Next.js | 16.2.2 | Full-stack React framework | Stable `latest` tag. App Router, Server Components, Server Actions. `proxy.ts` replaces `middleware.ts`. |
| React | 19.2.4 | UI runtime | Ships with Next.js 16. Required for concurrent features and Server Components. |
| TypeScript | 5.x | Type safety | Default in create-next-app. Mandatory for project conventions (CLAUDE.md). |
| Tailwind CSS | 4.x | Utility-first styling | Default in create-next-app. Required per CLAUDE.md. |
| shadcn/ui | latest (CLI-managed) | Component library | Required per CLAUDE.md. Add after scaffold. |
| `@supabase/supabase-js` | 2.101.1 | Supabase JS client | Official Supabase client for all DB and Auth operations. |
| `@supabase/ssr` | 0.10.0 | Supabase SSR cookie helpers | Provides `createServerClient` and `createBrowserClient` for App Router SSR cookie-based auth. Required. |
| next-intl | 4.9.0 | i18n routing + translations | De-facto standard for App Router i18n. `defineRouting` + `[locale]` segment + `createMiddleware` pattern. |

### Supporting

| Library | Version | Purpose | When to Use |
|---------|---------|---------|-------------|
| drizzle-orm | 0.45.2 | Type-safe DB queries | Used alongside Supabase Postgres (connect via Supabase connection string). For Phase 1: leads and profiles queries. |
| drizzle-kit | latest | Migrations + Drizzle Studio | Schema definition and migration generation. Run alongside Supabase migrations. |
| react-hook-form | 7.x | Form state management | Used in Phase 2+ for assessment. Stub imports may be set up in Phase 1 form scaffolding. |
| zod | 3.x | Schema validation | Shared client + server validation. Needed from Phase 1 for env var validation pattern. |
| `@hookform/resolvers` | 3.x | RHF + Zod bridge | Needed alongside react-hook-form. |
| resend | latest | Transactional email (direct API, not SMTP) | Used for app-triggered emails (Phase 2+). SMTP credentials used separately by Supabase Auth. |

### Alternatives Considered

| Instead of | Could Use | Tradeoff |
|------------|-----------|----------|
| next-intl | `next-i18n-router` | next-intl has better App Router integration, typed messages, and built-in middleware. next-i18n-router is lighter but lower-level. |
| Supabase Auth OTP | Magic Link | Same underlying mechanism — OTP shows a code, Magic Link shows a clickable URL. OTP is better UX for mobile. |
| `proxy.ts` | `middleware.ts` | `middleware.ts` still works in Next.js 16 but is deprecated. Use `proxy.ts` for all new projects. |

**Installation:**
```bash
# Scaffold with Supabase template (gets proxy.ts pattern right from day one)
npx create-next-app -e with-supabase

# Additional Phase 1 dependencies
npm install next-intl drizzle-orm drizzle-kit @hookform/resolvers react-hook-form zod resend

# shadcn/ui setup (after core install)
npx shadcn@latest init
```

**Version verification (confirmed 2026-04-02):**

```
@supabase/supabase-js  2.101.1   npm latest
@supabase/ssr          0.10.0    npm latest
next                   16.2.2    npm latest
next-intl              4.9.0     npm latest
react                  19.2.4    npm latest
drizzle-orm            0.45.2    npm latest
create-next-app        16.2.2    npm latest
```

---

## Architecture Patterns

### Recommended Project Structure

```
src/
├── app/
│   ├── [locale]/                     # next-intl locale segment (all app routes nested here)
│   │   ├── layout.tsx                # Root layout with NextIntlClientProvider
│   │   ├── (public)/                 # Unauthenticated routes
│   │   │   └── page.tsx              # Landing page (Phase 2)
│   │   ├── (auth)/                   # Login / OTP flows
│   │   │   ├── login/page.tsx
│   │   │   └── auth/
│   │   │       └── confirm/route.ts  # OTP token exchange endpoint
│   │   ├── (app)/                    # Gated member area
│   │   │   ├── layout.tsx
│   │   │   └── dashboard/page.tsx
│   │   └── admin/                    # Admin routes (role=admin)
│   │       └── layout.tsx
│   └── api/
│       ├── webhooks/
│       │   └── rebill/route.ts       # Stubbed in Phase 1 (D-14)
│       └── auth/
│           └── callback/route.ts     # Supabase OAuth callback
├── i18n/
│   ├── routing.ts                    # defineRouting({locales, defaultLocale})
│   ├── request.ts                    # Request config (locale + messages loader)
│   └── navigation.ts                 # Typed Link, redirect, useRouter wrappers
├── lib/
│   ├── supabase/
│   │   ├── server.ts                 # createServerClient (Server Components + Route Handlers)
│   │   ├── client.ts                 # createBrowserClient (Client Components)
│   │   └── proxy.ts                  # updateSession helper called from proxy.ts
│   └── db/
│       ├── client.ts                 # Drizzle client via Supabase Postgres connection string
│       ├── schema.ts                 # Drizzle schema definitions
│       ├── leads.ts                  # leads table queries
│       └── profiles.ts               # profiles table queries
├── messages/
│   ├── es.json                       # Generic Spanish fallback
│   ├── es-AR.json                    # Argentine Spanish overrides
│   └── es-MX.json                    # Mexican Spanish overrides
├── middleware.ts                     # DEPRECATED — do not use in Next.js 16
└── proxy.ts                          # Next.js 16 proxy (replaces middleware.ts)
```

### Pattern 1: Supabase Auth in Next.js 16 (proxy.ts)

**What:** `proxy.ts` at project root refreshes Supabase Auth tokens on every request and distributes updated session cookies to both Server Components and the browser. Server Components then call `getClaims()` for route protection.

**When to use:** Every request to the Next.js app. The proxy handles token refresh silently.

**Critical:** Use `getClaims()` (JWT signature validation), never `getSession()` (no server-side revalidation).

```typescript
// lib/supabase/proxy.ts
import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          )
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  // CRITICAL: Do NOT add code between createServerClient and getClaims()
  const { data: { claims }, error } = await supabase.auth.getClaims()

  return { supabaseResponse, claims }
}
```

```typescript
// proxy.ts (project root — replaces middleware.ts in Next.js 16)
import { createMiddleware } from 'next-intl/middleware'
import { routing } from './i18n/routing'
import { updateSession } from './lib/supabase/proxy'
import { type NextRequest } from 'next/server'

const handleI18nRouting = createMiddleware(routing)

export default async function proxy(request: NextRequest) {
  // 1. Refresh Supabase session
  const { supabaseResponse, claims } = await updateSession(request)

  // 2. Apply i18n routing (locale detection + redirect)
  const i18nResponse = handleI18nRouting(request)

  // 3. Copy Supabase auth cookies onto i18n response
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    i18nResponse.cookies.set(cookie.name, cookie.value, cookie)
  })

  // 4. Protected route check — redirect unauthenticated users
  const pathname = request.nextUrl.pathname
  const isProtectedRoute = pathname.includes('/dashboard') ||
    pathname.includes('/training') ||
    pathname.includes('/account')

  if (isProtectedRoute && !claims) {
    const loginUrl = new URL(`/${request.nextUrl.locale || 'es'}/login`, request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return Response.redirect(loginUrl)
  }

  return i18nResponse
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
```

**Source:** Supabase Next.js 16 SSR docs + Next.js 16 proxy.ts announcement. MEDIUM-HIGH confidence (pattern assembled from official docs components).

### Pattern 2: Server Component Route Protection

**What:** Every gated Server Component calls `getClaims()` directly — defense-in-depth, not trusting proxy alone.

**When to use:** All `(app)/` route pages and layouts.

```typescript
// app/[locale]/(app)/layout.tsx
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { claims } } = await supabase.auth.getClaims()

  if (!claims) {
    redirect('/login')
  }

  return <>{children}</>
}
```

### Pattern 3: next-intl Routing Setup

**What:** Three Spanish locales with `[locale]` segment. IP-based detection reads Vercel's `request.geo.country` header in proxy.ts for LATAM detection.

```typescript
// i18n/routing.ts
import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['es', 'es-AR', 'es-MX'],
  defaultLocale: 'es',
  // Locale prefix: always include in URL (e.g., /es-AR/about)
  localePrefix: 'always',
})
```

```typescript
// i18n/request.ts
import { getRequestConfig } from 'next-intl/server'
import { routing } from './routing'

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale

  // Validate against supported locales
  if (!locale || !routing.locales.includes(locale as any)) {
    locale = routing.defaultLocale
  }

  // Load base Spanish + regional overrides via shallow merge
  const baseMessages = (await import(`../messages/es.json`)).default
  const regionalMessages = locale !== 'es'
    ? (await import(`../messages/${locale}.json`)).default
    : {}

  return {
    locale,
    messages: { ...baseMessages, ...regionalMessages },
  }
})
```

**Geo-detection in proxy.ts** (Vercel provides `request.geo`):
```typescript
// Inside proxy.ts, before handleI18nRouting:
function detectLocaleFromGeo(request: NextRequest): string {
  const country = (request as any).geo?.country
  if (country === 'AR') return 'es-AR'
  if (country === 'MX') return 'es-MX'
  // Fallback to accept-language header (next-intl handles this automatically)
  return 'es'
}
```

**Source:** next-intl official docs (next-intl.dev). HIGH confidence.

### Pattern 4: Supabase Schema (Phase 1 tables only)

**What:** Phase 1 creates only `leads` and `profiles`. Each subsequent phase adds tables via new migration files (D-06).

```sql
-- Migration 0001_initial.sql

-- Profiles table (extends auth.users)
create table public.profiles (
  id          uuid primary key references auth.users(id) on delete cascade,
  email       text,
  full_name   text,
  level       text check (level in ('beginner', 'intermediate', 'advanced')),
  role        text not null default 'member' check (role in ('member', 'admin')),
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Users can only read/update their own profile
create policy "profiles: users read own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: users update own"
  on public.profiles for update
  using (auth.uid() = id);

-- Auto-create profile on user signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    new.raw_user_meta_data ->> 'full_name'
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Leads table (no auth.users link — pre-payment)
create table public.leads (
  id              uuid primary key default gen_random_uuid(),
  email           text not null,
  funnel_stage    text not null default 'email_captured'
                    check (funnel_stage in (
                      'email_captured',
                      'assessment_started',
                      'assessment_completed',
                      'checkout_started',
                      'converted'
                    )),
  assessment_data jsonb,           -- full answers blob
  assigned_level  text check (assigned_level in ('beginner', 'intermediate', 'advanced')),
  locale          text,            -- es | es-AR | es-MX
  converted_user_id uuid references public.profiles(id),  -- set when lead → user
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

alter table public.leads enable row level security;

-- Leads are write-only from public (anonymous inserts via service role in Server Actions)
-- No SELECT for authenticated users — admin reads via service_role key
-- Anon/public can insert (lead capture):
create policy "leads: anon insert"
  on public.leads for insert
  to anon
  with check (true);

-- Admins can read all leads (checked via profiles.role)
create policy "leads: admin read"
  on public.leads for select
  using (
    exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    )
  );
```

### Anti-Patterns to Avoid

- **`getSession()` in server code:** Never use it — doesn't revalidate JWT. Use `getClaims()` exclusively in `proxy.ts` and Server Components.
- **`middleware.ts` in Next.js 16:** Deprecated — rename to `proxy.ts` immediately. The exported function must be named `proxy`, not `middleware`.
- **Clerk patterns from STACK.md / STATE.md:** Those files reference Clerk, Neon, and Stripe. The locked decisions in CONTEXT.md override them. Use Supabase Auth and Supabase Postgres.
- **Separate `getAll`/`setAll` calls:** Use only `getAll()` and `setAll()` in the `@supabase/ssr` cookie adapter — single-cookie get/set methods are deprecated and break session handling.
- **Locale in a cookie alone:** next-intl detects locale from URL prefix first, then cookie, then Accept-Language. Always include locale in the URL path.

---

## Don't Hand-Roll

| Problem | Don't Build | Use Instead | Why |
|---------|-------------|-------------|-----|
| Cookie-based session management for SSR | Custom cookie parsing and JWT verification | `@supabase/ssr` `createServerClient` | Token refresh, cookie sync between request/response, and JWT validation are handled. Getting this wrong causes random session expiry. |
| OTP email delivery | Custom SMTP integration | Supabase Auth OTP + Resend SMTP config | Supabase handles rate limiting (1 OTP/60s), expiry, verification codes, and the email template. Just configure Resend as the SMTP backend. |
| Locale routing and detection | Custom URL rewriting and `Accept-Language` parsing | next-intl `createMiddleware(routing)` | The `@formatjs/intl-localematcher` "best fit" algorithm handles regional variants correctly. Custom implementations get the matching wrong for `es-AR` vs `es-MX`. |
| Translation merging (base + regional overrides) | Custom deep-merge utility | next-intl's message loading in `i18n/request.ts` | Shallow merge of `es.json` + `es-AR.json` covers 95% of cases without a complex utility. |
| Social login (Google/Facebook) | Custom OAuth flows | Supabase Auth social providers | OAuth PKCE, state parameter, token exchange, and user upsert are handled. Configure in Supabase Dashboard → Authentication → Providers. |

**Key insight:** Supabase Auth is a full Auth-as-a-Service. The cookie/session plumbing is the only novel integration point. Everything else (OTP delivery, social login, JWT management) is configured, not built.

---

## Common Pitfalls

### Pitfall 1: `middleware.ts` vs `proxy.ts` in Next.js 16

**What goes wrong:** Developer creates `middleware.ts` per Next.js 15 documentation. It works (backward-compatible in Next.js 16), but TypeScript types warn, and this creates tech debt. The exported function name also matters — Next.js 16 expects a default export named `proxy`.

**Why it happens:** Most online tutorials still use the Next.js 15 `middleware.ts` pattern. The rename was announced with Next.js 16 (Oct 2025).

**How to avoid:** Use `proxy.ts` from day one. Export `default function proxy(...)`. The `middleware.ts` file is still supported for Edge-specific use cases but deprecated for the general App Router pattern.

**Warning signs:** TypeScript deprecation warnings on import of `middleware`-related types.

### Pitfall 2: Combining next-intl and Supabase Middleware Without Cookie Propagation

**What goes wrong:** `createMiddleware(routing)` from next-intl returns a Response. If you call it first and return it, the Supabase auth cookies set by `updateSession()` are lost. Result: users are perpetually logged out after the first request.

**Why it happens:** Two middleware pipelines (i18n routing + Supabase session refresh) each produce their own Response object. Naively chaining them discards one set of Set-Cookie headers.

**How to avoid:** Run Supabase's `updateSession()` first, collect the cookies it sets, then run next-intl's `createMiddleware`, and copy Supabase's cookies onto the i18n response before returning it. See Pattern 1 above.

**Warning signs:** Users being logged out immediately after sign-in on any route with locale prefix. Auth state appears correct in Server Components on first load, then resets.

### Pitfall 3: Using `auth.uid()` in RLS for Public Lead Inserts

**What goes wrong:** The `leads` table RLS policy for inserts uses `auth.uid() = ...`, but lead creation happens before the user has an Auth account. Anonymous visitors cannot satisfy this check and inserts fail silently.

**Why it happens:** RLS `USING` clauses that reference `auth.uid()` return null for anon requests. If the policy evaluates to false, the insert is rejected without error in some client contexts.

**How to avoid:** For anon-insertable tables (`leads`), use `to anon with check (true)` — allow insert from anon role. Server Actions that create leads must use the Supabase service-role client (not the anon client) OR explicitly grant the `anon` role INSERT access as shown in the schema above.

**Warning signs:** Lead records not appearing in the database after form submission. No error thrown on the client.

### Pitfall 4: Resend Domain Not Verified Before OTP Tests

**What goes wrong:** Supabase Auth is configured with Resend SMTP, but Resend's sending domain DNS records are not yet verified. OTP emails fail to deliver. Users cannot log in. In development, this is hidden by Supabase's built-in email service (used when custom SMTP is not configured), so the bug only appears after SMTP is enabled.

**Why it happens:** D-11 explicitly states the Resend domain is not yet verified. SMTP configuration in Supabase Dashboard takes effect immediately, bypassing the built-in email fallback.

**How to avoid:** Verify the Resend sending domain DNS records (SPF, DKIM) before enabling Resend SMTP in Supabase Dashboard. Until verified, use Supabase's built-in email service (limited to 3 emails/hour in dev). For local development, use the Supabase local dev email capture (Inbucket on port 54324).

**Warning signs:** OTP emails not arriving after Resend SMTP configuration. Supabase Auth logs show SMTP delivery errors.

### Pitfall 5: i18n Messages File Missing Regional Key Causes Runtime Error

**What goes wrong:** A translation key exists in `es.json` but not in `es-AR.json`. If the shallow merge fallback is not implemented correctly, next-intl throws a "missing message" error in production.

**Why it happens:** next-intl does not automatically fall back from `es-AR` to `es` — you must implement the fallback in `i18n/request.ts` manually via message merging (`{...baseMessages, ...regionalMessages}`).

**How to avoid:** Always load `es.json` as the base and overlay `es-AR.json` / `es-MX.json` on top. This means regional files only contain the overrides (modismos), not a full copy of all strings.

**Warning signs:** `MISSING_MESSAGE` errors in logs when users select the `es-AR` locale.

### Pitfall 6: CVE-2025-29927 — Next.js Middleware Bypass

**What goes wrong:** An attacker sends a request with `x-middleware-subrequest` header to bypass `proxy.ts` entirely and access protected routes without credentials.

**Why it happens:** This CVE was patched in Next.js 14.2.25 / 15.2.3. Next.js 16.x is patched by default.

**How to avoid:** Pin `next` to 16.x (already patched). Apply defense-in-depth: proxy handles routing, Server Components re-validate with `getClaims()`. Never trust proxy as the sole gate.

**Warning signs:** Gated routes accessible without a valid session by sending `x-middleware-subrequest: pages-edge-get-session` header.

---

## Code Examples

Verified patterns from official sources:

### Supabase Server Client (Server Components + Route Handlers)

```typescript
// lib/supabase/server.ts
// Source: Supabase Next.js SSR official docs (supabase.com/docs/guides/auth/server-side/creating-a-client)
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'

export async function createClient() {
  const cookieStore = await cookies()

  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {
            // Called from Server Component — cookies() is read-only.
            // Proxy handles the write path. Safe to ignore.
          }
        },
      },
    }
  )
}
```

### Supabase Browser Client (Client Components)

```typescript
// lib/supabase/client.ts
// Source: Supabase Next.js SSR official docs
import { createBrowserClient } from '@supabase/ssr'

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!
  )
}
```

### OTP Sign-In Flow (Client Component)

```typescript
// app/[locale]/(auth)/login/page.tsx  (simplified)
'use client'
import { createClient } from '@/lib/supabase/client'

export default function LoginPage() {
  const supabase = createClient()

  async function sendOTP(email: string) {
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false,  // D-01: user created only after payment
        emailRedirectTo: `${location.origin}/auth/callback`,
      },
    })
    if (error) throw error
    // Show OTP input field
  }

  async function verifyOTP(email: string, token: string) {
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type: 'email',
    })
    if (error) throw error
    // Redirect to dashboard
  }
  // ...
}
```

### OTP Token Exchange Endpoint

```typescript
// app/[locale]/(auth)/auth/confirm/route.ts
// Source: Supabase passwordless docs pattern
import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { type EmailOtpType } from '@supabase/supabase-js'

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null
  const next = searchParams.get('next') ?? '/dashboard'

  if (token_hash && type) {
    const cookieStore = await cookies()
    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        cookies: {
          getAll() { return cookieStore.getAll() },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          },
        },
      }
    )

    const { error } = await supabase.auth.verifyOtp({ type, token_hash })
    if (!error) {
      return NextResponse.redirect(new URL(next, request.url))
    }
  }

  return NextResponse.redirect(new URL('/login?error=invalid_token', request.url))
}
```

### Resend SMTP Configuration (Supabase Dashboard)

```
Supabase Dashboard → Authentication → Email Settings → Custom SMTP:
  Host:     smtp.resend.com
  Port:     465
  Username: resend
  Password: [Resend API key]
  Sender:   noreply@[your-verified-domain]
```

Source: resend.com/docs/send-with-supabase-smtp. HIGH confidence (official Resend docs).

### next-intl Routing Definition

```typescript
// i18n/routing.ts
// Source: next-intl.dev/docs/routing/setup
import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['es', 'es-AR', 'es-MX'],
  defaultLocale: 'es',
  localePrefix: 'always',
})
```

---

## State of the Art

| Old Approach | Current Approach | When Changed | Impact |
|--------------|------------------|--------------|--------|
| `middleware.ts` (Next.js 14/15) | `proxy.ts` (Next.js 16) | Oct 2025 (Next.js 16.0) | Must rename file; exported function name changes to `proxy`. `middleware.ts` still works but deprecated. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | 2025 (Supabase SSR 0.9+) | New env var name in Supabase SSR package. Old anon key still works but new template uses publishable key. |
| `supabase.auth.getSession()` server-side | `supabase.auth.getClaims()` | 2024-2025 | `getClaims()` validates JWT signature on every call. `getSession()` trusts cookies without re-validation. |
| `auth-helpers-nextjs` package | `@supabase/ssr` | 2023-2024 | Old package is fully deprecated. New package uses `createServerClient`/`createBrowserClient`. |
| Clerk for auth (STACK.md) | Supabase Auth | Phase 1 decision (D-03/D-04) | CONTEXT.md overrides STACK.md/STATE.md. All auth is Supabase. No Clerk dependency. |
| Neon PostgreSQL (STACK.md) | Supabase Postgres | Phase 1 decision | Supabase Postgres is used. Connect via Supabase connection pooler URL. |
| Stripe (STACK.md) | Rebill | Phase 1 decision | Rebill is the non-negotiable payment processor (LATAM focus). Stripe patterns in STACK.md do NOT apply. |

**Deprecated/outdated:**

- `auth-helpers-nextjs`: Do not install. Replaced by `@supabase/ssr`.
- `middleware.ts`: Deprecated in Next.js 16. Use `proxy.ts`.
- `supabase.auth.getSession()` in server code: Security risk. Use `getClaims()`.
- Clerk (`@clerk/nextjs`): Not used in this project. CONTEXT.md overrides prior research.

---

## Open Questions

1. **Rebill webhook payload format**
   - What we know: D-14 says to stub the endpoint. Rebill account exists with API keys.
   - What's unclear: Rebill is LATAM-specific and documentation is less comprehensive than Stripe. The webhook payload structure (subscription created, payment succeeded) must be understood to correctly associate the `leads.assigned_level` with the created Auth user in Phase 3.
   - Recommendation: In Phase 1, stub `app/api/webhooks/rebill/route.ts` returning 200. Phase 3 research must specifically cover Rebill webhook documentation before planning.

2. **Drizzle + Supabase Postgres connection string**
   - What we know: Supabase provides a Postgres connection string (pooled and direct). Drizzle works with both.
   - What's unclear: For Vercel serverless, the recommended Supabase connection mode is the connection pooler (Transaction mode, port 6543) for short-lived requests. Direct connection (port 5432) is needed for migrations (`drizzle-kit migrate`).
   - Recommendation: Use `DATABASE_URL` (pooler URL) for runtime queries; `DATABASE_URL_UNPOOLED` (direct URL) for migrations. Document both in `.env.local.example`.

3. **Supabase project tier for dev environment**
   - What we know: D-08 says Supabase project needs to be created. D-09 says dev + prod only.
   - What's unclear: Supabase Free tier pauses projects after 1 week of inactivity. This can disrupt development.
   - Recommendation: Use Supabase local development (Supabase CLI + Docker) for local dev, and create a single Supabase cloud project for prod/preview. This avoids pause issues and reduces cost.

4. **next-intl URL structure with locale prefix and auth routes**
   - What we know: `localePrefix: 'always'` means all routes are prefixed (e.g., `/es-AR/login`). OTP callback and OAuth callback URLs must include the locale.
   - What's unclear: Supabase Auth callback URLs (Google, Facebook, OTP token exchange) must be registered in Supabase Dashboard. With locale-prefixed routes, the callback URL may be `/es-AR/auth/callback` or locale-neutral `/auth/callback`.
   - Recommendation: Place auth callback endpoints outside the `[locale]` segment (i.e., at `app/api/auth/callback/route.ts`) to use a single, locale-neutral redirect URL registered in Supabase Dashboard. After callback, redirect to the correct locale path.

---

## Environment Availability

| Dependency | Required By | Available | Version | Fallback |
|------------|------------|-----------|---------|----------|
| Node.js | Build + runtime | Yes | 22.16.0 | — |
| npm | Package management | Yes | 10.9.2 | — |
| Git | Version control | Yes | 2.53.0 | — |
| Supabase project | Auth + DB | Not yet (D-08) | — | Supabase local CLI for dev |
| Vercel project | Deployment | Exists (D-08) | — | — |
| Resend SMTP domain | OTP email delivery | Domain unverified (D-11) | — | Supabase built-in email (3/hr dev limit) |
| Rebill API keys | Webhook stub | Exists (D-13) | — | Stub returns 200 |

**Missing dependencies with no fallback:**

- Supabase project must be created before schema migration can run. Plan must include this as Wave 0.

**Missing dependencies with fallback:**

- Resend SMTP domain unverified: Use Supabase built-in email for development OTP. Verify Resend domain before staging/prod deployment.

---

## Validation Architecture

### Test Framework

| Property | Value |
|----------|-------|
| Framework | None detected — greenfield project |
| Config file | None — see Wave 0 |
| Quick run command | `npx vitest run --reporter=verbose` |
| Full suite command | `npx vitest run` |

Recommended: Vitest for unit tests (compatible with Next.js 16 + TypeScript). Playwright for E2E auth flows.

### Phase Requirements → Test Map

| Req ID | Behavior | Test Type | Automated Command | File Exists? |
|--------|----------|-----------|-------------------|-------------|
| ACCS-01 | User signs up via OTP, session created | E2E (Playwright) | `npx playwright test auth` | Wave 0 |
| ACCS-01 | User signs in with Google SSO, profile row created | E2E (manual + smoke) | Manual in dev | Wave 0 |
| ACCS-01 | Profile row auto-created via trigger on auth.users insert | Integration (Supabase CLI) | `npx supabase test db` | Wave 0 |
| ACCS-07 | Lead record stores assigned_level, converted_user_id linkable | Unit (schema validation) | `npx vitest run tests/schema` | Wave 0 |
| General | proxy.ts session refresh works — authenticated user stays logged in across requests | E2E (Playwright) | `npx playwright test session` | Wave 0 |
| General | RLS: anon can insert to leads, cannot SELECT | Integration | `npx supabase test db` | Wave 0 |
| General | RLS: authenticated user can read/update own profile only | Integration | `npx supabase test db` | Wave 0 |
| General | i18n: /es-AR/ returns Argentine messages; /es-MX/ returns Mexican messages | Unit (next-intl) | `npx vitest run tests/i18n` | Wave 0 |

### Sampling Rate

- **Per task commit:** `npx vitest run` (unit tests only, < 30s)
- **Per wave merge:** `npx playwright test` (E2E suite)
- **Phase gate:** Full suite green before `/gsd:verify-work`

### Wave 0 Gaps

- [ ] `tests/schema.test.ts` — validates leads/profiles schema types via Drizzle
- [ ] `tests/i18n.test.ts` — validates locale message loading and fallback
- [ ] `tests/e2e/auth.spec.ts` — Playwright: OTP sign-in happy path
- [ ] `tests/e2e/session.spec.ts` — Playwright: session persistence across proxy.ts refresh
- [ ] `supabase/tests/rls.test.sql` — pgTap RLS policy tests via `supabase test db`
- [ ] Install test tooling: `npm install -D vitest @vitejs/plugin-react @playwright/test`
- [ ] `playwright.config.ts` — base URL config for dev server

---

## Project Constraints (from CLAUDE.md)

Directives the planner MUST enforce:

| Directive | Enforcement |
|-----------|-------------|
| Next.js on Vercel — non-negotiable | All deployment config targets Vercel. |
| Supabase (Postgres + Auth + Storage) — single platform | No Neon, no Clerk. Supabase Auth replaces Clerk. Supabase Postgres replaces Neon. |
| Rebill — LATAM payment processor | No Stripe. Phase 1 stubs Rebill webhook endpoint only. |
| Vimeo — video hosting | Not relevant to Phase 1. |
| Meta Pixel — full funnel events | Not relevant to Phase 1. |
| App Router exclusively — no Pages Router | All routes under `app/`. No `pages/` directory. |
| No `next-auth` v4 / Auth.js | Not used. Supabase Auth is the auth layer. |
| No Prisma on Vercel free tier | Drizzle ORM used. |
| No CSS-in-JS | Tailwind CSS only. |
| shadcn/ui as component foundation | Add via `npx shadcn@latest init` after scaffold. |
| GSD workflow enforcement | All file changes via GSD workflow commands. |
| CVE-2025-29927 patch | Pin `next >= 16.2.2` from first commit. |
| Defense-in-depth gating | `proxy.ts` + Server Component `getClaims()` — neither layer trusts the other. |

---

## Sources

### Primary (HIGH confidence)

- `npm view next dist-tags` — confirmed `latest` = 16.2.2 (Next.js 16 stable)
- `npm view @supabase/ssr version` — confirmed 0.10.0
- `npm view next-intl version` — confirmed 4.9.0
- [supabase.com/docs/guides/auth/server-side/nextjs](https://supabase.com/docs/guides/auth/server-side/nextjs) — SSR auth patterns, getClaims() vs getSession()
- [supabase.com/docs/guides/auth/server-side/creating-a-client](https://supabase.com/docs/guides/auth/server-side/creating-a-client) — createServerClient / createBrowserClient patterns
- [supabase.com/docs/guides/auth/auth-email-passwordless](https://supabase.com/docs/guides/auth/auth-email-passwordless) — OTP email flow
- [resend.com/docs/send-with-supabase-smtp](https://resend.com/docs/send-with-supabase-smtp) — Resend SMTP config (host, port, username)
- [nextjs.org/blog/next-16](https://nextjs.org/blog/next-16) — proxy.ts, breaking changes, deprecations
- [next-intl.dev/docs/routing/setup](https://next-intl.dev/docs/routing/setup) — defineRouting, [locale] segment
- [next-intl.dev/docs/routing/middleware](https://next-intl.dev/docs/routing/middleware) — createMiddleware, combining with other middleware
- [supabase.com/docs/guides/auth/managing-user-data](https://supabase.com/docs/guides/auth/managing-user-data) — profiles table + trigger pattern
- [supabase.com/docs/guides/database/postgres/row-level-security](https://supabase.com/docs/guides/database/postgres/row-level-security) — RLS setup patterns

### Secondary (MEDIUM confidence)

- [supabase.com/docs/guides/auth/social-login/auth-google](https://supabase.com/docs/guides/auth/social-login/auth-google) — Google OAuth setup
- [supabase.com/docs/guides/auth/social-login/auth-facebook](https://supabase.com/docs/guides/auth/social-login/auth-facebook) — Facebook OAuth setup
- [github.com/supabase/supabase/.../nextjs-supabase-auth.md](https://github.com/supabase/supabase/blob/master/examples/prompts/nextjs-supabase-auth.md) — Official AI prompt for Next.js 16 + Supabase Auth setup

### Tertiary (LOW confidence)

- Medium: Next.js + Supabase proxy.ts migration guide — unverified third-party; pattern consistent with official docs

---

## Metadata

**Confidence breakdown:**

- Standard stack: HIGH — all versions verified via npm registry on 2026-04-02
- Architecture (Supabase SSR patterns): HIGH — verified via official Supabase docs and Next.js 16 blog post
- i18n setup: HIGH — verified via next-intl official docs
- Pitfalls: HIGH — verified via official Next.js 16 changelogs (middleware→proxy rename), Supabase docs (getClaims vs getSession), and project CONTEXT.md (DNS not verified warning)
- Rebill integration (stub): LOW — Rebill is intentionally deferred to Phase 3. No deep research done on Rebill API.

**Research date:** 2026-04-02
**Valid until:** 2026-05-02 (stable libraries; next-intl and @supabase/ssr ship frequently but APIs are stable)
