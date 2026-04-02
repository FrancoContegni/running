---
phase: 01-foundation
plan: "00"
subsystem: test-infrastructure
tags: [vitest, test-stubs, schema, i18n, webhooks, wave-0]
dependency_graph:
  requires: []
  provides:
    - tests/schema/leads.test.ts
    - tests/schema/profiles.test.ts
    - tests/i18n/routing.test.ts
    - tests/i18n/locale-fallback.test.ts
    - tests/api/webhooks-rebill.test.ts
  affects:
    - Plan 01-01 (uses routing.test.ts and locale-fallback.test.ts as verify targets)
    - Plan 01-02 (uses webhooks-rebill.test.ts as verify target)
tech_stack:
  added: []
  patterns:
    - Vitest test stubs with it.todo() as red-phase anchors for schema and query helper coverage
    - Dynamic imports in test files for route handler isolation (webhooks-rebill)
    - __dirname-relative paths for i18n message file existence assertions
key_files:
  created:
    - tests/schema/leads.test.ts
    - tests/schema/profiles.test.ts
    - tests/i18n/routing.test.ts
    - tests/i18n/locale-fallback.test.ts
    - tests/api/webhooks-rebill.test.ts
  modified: []
decisions:
  - "Test stubs use it.todo() for schema/query tests so they appear as pending (not failing) until implementation exists"
  - "i18n routing and locale-fallback tests contain real assertions that will fail until Plan 01-01 creates @/i18n/routing and src/messages/*.json"
  - "Webhook test uses dynamic import to isolate route handler — avoids module resolution errors before Next.js scaffold exists"
metrics:
  duration_minutes: 5
  completed_date: "2026-04-02"
  tasks_completed: 1
  files_created: 5
  files_modified: 0
---

# Phase 1 Plan 00: Wave 0 Test Stub Files Summary

**One-liner:** Vitest test stub files for leads schema (ACCS-07), profiles schema (ACCS-01), i18n locale routing, regional fallback merge, and Rebill webhook endpoint — serving as red-phase anchors for Plans 01 and 02.

---

## What Was Built

Five test stub files were created under the `tests/` directory. These files satisfy the Nyquist rule — every automated verify command in Plans 01-01 and 01-02 now has a real file to reference. Without these stubs, subsequent plans' verify commands would fail before any production code was checked.

### Files Created

| File | Coverage | Initial State |
|------|----------|---------------|
| `tests/schema/leads.test.ts` | leads table columns + query helpers (ACCS-07) | All `it.todo()` — pending until Plan 01-01 |
| `tests/schema/profiles.test.ts` | profiles table + query helpers (ACCS-01) | All `it.todo()` — pending until Plan 01-01 |
| `tests/i18n/routing.test.ts` | 3 Spanish locales, default locale, prefix strategy | Real assertions — will fail until `@/i18n/routing` exists |
| `tests/i18n/locale-fallback.test.ts` | es.json base file, es-AR/es-MX subset validation, merge | Real assertions — will fail until `src/messages/*.json` exists |
| `tests/api/webhooks-rebill.test.ts` | Rebill POST handler returns 200 + `{received: true}` | Real assertion — will fail until route handler exists |

---

## Task Commits

| Task | Name | Commit | Files |
|------|------|--------|-------|
| 1 | Create test stub files for schema, i18n, and API verification | ed156f0 | tests/schema/leads.test.ts, tests/schema/profiles.test.ts, tests/i18n/routing.test.ts, tests/i18n/locale-fallback.test.ts, tests/api/webhooks-rebill.test.ts |

---

## Deviations from Plan

None — plan executed exactly as written.

Note: The verify command (`npx vitest run`) could not be executed because no package.json or Next.js project scaffold exists yet. Vitest configuration is explicitly planned for Plan 01-01. The test file creation (the actual deliverable of this plan) was completed and verified via filesystem check.

---

## Decisions Made

1. **it.todo() for schema stubs** — Schema and query helper tests use `it.todo()` so Vitest reports them as "pending" rather than failing. This prevents false red state before Plan 01-01 creates the production schema.

2. **Real assertions in i18n and webhook tests** — These tests contain actual assertions that will fail until the production modules exist. This is intentional — they serve as the red phase for TDD cycles in Plans 01 and 02.

3. **Dynamic import in webhook test** — The Rebill webhook test uses `await import('@/app/api/webhooks/rebill/route')` to avoid module resolution errors at collection time. The test will fail gracefully until the route handler is created.

---

## Known Stubs

None — these files ARE the stubs. All stub behavior is intentional and documented in plan design.

---

## Self-Check: PASSED

Files verified:
- FOUND: tests/schema/leads.test.ts
- FOUND: tests/schema/profiles.test.ts
- FOUND: tests/i18n/routing.test.ts
- FOUND: tests/i18n/locale-fallback.test.ts
- FOUND: tests/api/webhooks-rebill.test.ts

Commits verified:
- FOUND: ed156f0 — feat(01-foundation-00): create test stub files
