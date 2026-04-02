# Phase 1: Foundation - Discussion Log

> **Audit trail only.** Do not use as input to planning, research, or execution agents.
> Decisions are captured in CONTEXT.md — this log preserves the alternatives considered.

**Date:** 2026-04-02
**Phase:** 01-foundation
**Areas discussed:** Lead-to-user flow, Schema scope, Route structure, Deployment setup, Resend integration, Supabase RLS strategy, Rebill integration prep, i18n / Language

---

## Lead-to-User Flow

| Option | Description | Selected |
|--------|-------------|----------|
| Lead record only | Email stored in leads table. Auth account created only after payment. | ✓ (via "You decide") |
| Immediate auth user | Supabase Auth account at email capture. | |

**User's choice:** "You decide" — Claude selected lead record only approach for clean funnel/auth separation.

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, full tracking | Lead stores email + assessment answers + assigned level | ✓ |
| Email + level only | Lead stores email and final level only | |

**User's choice:** Full tracking — back office sees everything for remarketing.

| Option | Description | Selected |
|--------|-------------|----------|
| OTP code via email | 6-digit code via Resend | ✓ |
| Magic link via email | Click link in email | |
| Both available | OTP primary, magic link fallback | |

**User's choice:** OTP code via email
**Notes:** User explicitly requested no passwords — SSO + OTP only. Resend already paid.

| Option | Description | Selected |
|--------|-------------|----------|
| Google | Most common SSO | ✓ |
| Apple | iOS users | |
| Facebook | Aligns with Meta ads | ✓ |

**User's choice:** Google + Facebook SSO

---

## Schema Scope

| Option | Description | Selected |
|--------|-------------|----------|
| Full schema upfront | All tables in one migration | |
| Progressive migrations | Phase 1 core tables, each phase adds its own | ✓ |

**User's choice:** Progressive migrations

| Option | Description | Selected |
|--------|-------------|----------|
| Database records | All content in DB | |
| CMS / MDX files | Content as markdown in repo | |
| Hybrid | Structure in DB, content as files, videos on Vimeo | ✓ |

**User's choice:** Hybrid
**Notes:** User emphasized videos are hosted on Vimeo.

---

## Route Structure

| Option | Description | Selected |
|--------|-------------|----------|
| Separate domains | Landing at root, app at subdomain | |
| Single domain, route groups | Everything on one domain with layout groups | |
| You decide | Claude picks | ✓ |

| Option | Description | Selected |
|--------|-------------|----------|
| Same app, /admin routes | Admin as route group in same project | |
| Separate project | Admin as its own app | |
| You decide | Claude picks | ✓ |

**User's choice:** Claude's discretion for both.

---

## Deployment Setup

| Option | Description | Selected |
|--------|-------------|----------|
| Have both | Vercel + Supabase exist | |
| Have Vercel only | Need to set up Supabase | ✓ |
| Starting fresh | Need both | |

| Option | Description | Selected |
|--------|-------------|----------|
| Dev + Prod only | Two environments | ✓ |
| Dev + Staging + Prod | Three environments | |

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, have domain | Domain ready | |
| Not yet | Will get later | ✓ |

---

## Resend Integration

| Option | Description | Selected |
|--------|-------------|----------|
| Yes, verified domain | Domain DNS set up | |
| No, need to set up | Have account but no domain verified | ✓ |

**Email sender strategy:** Claude's discretion

---

## Supabase RLS Strategy

| Option | Description | Selected |
|--------|-------------|----------|
| Role column on users | Users table has role field | |
| Separate admin table | Dedicated admin_users table | |
| You decide | Claude picks | ✓ |

---

## Rebill Integration Prep

| Option | Description | Selected |
|--------|-------------|----------|
| Have account | Rebill account with API keys | ✓ |
| Need to create | No account yet | |

**Payment methods:** Not sure yet — defer to Phase 3.

---

## i18n / Language

Initial answer: "Spanish first" (corrected from earlier "Spanish + English" selection)

**Clarification:** User wants i18n from day one — not for language translation, but for **regional Spanish variants** (modismos). A user from Mexico should see Mexican expressions, Argentina sees rioplatense, etc.

| Option | Description | Selected |
|--------|-------------|----------|
| es-AR (Argentina) | Argentine Spanish | ✓ |
| es-MX (Mexico) | Mexican Spanish | ✓ |
| es (Generic) | Neutral Spanish fallback | ✓ |

| Option | Description | Selected |
|--------|-------------|----------|
| Auto by country | IP geolocation / browser locale with override | ✓ |
| User selects | Manual selector | |

---

## Claude's Discretion

- Route structure (single domain route groups vs separate domains)
- Admin approach (same app vs separate project)
- Lead-to-user conversion data model (link vs merge)
- Email sender strategy (single vs multiple addresses)
- RLS admin access pattern (role column vs separate table)

## Deferred Ideas

None — discussion stayed within phase scope
