---
phase: 1
slug: foundation
status: draft
nyquist_compliant: true
wave_0_complete: false
created: 2026-04-02
updated: 2026-04-02
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (unit/integration) + Playwright (E2E) |
| **Config file** | vitest.config.ts (created by Plan 01), playwright.config.ts (created by Plan 01) |
| **Quick run command** | `npx vitest run --reporter=verbose` |
| **Full suite command** | `npx vitest run && npx playwright test` |
| **Estimated runtime** | ~30 seconds (unit), ~60 seconds (E2E) |

---

## Sampling Rate

- **After every task commit:** Run `npx vitest run --reporter=verbose`
- **After every plan wave:** Run `npx vitest run && npx playwright test`
- **Before `/gsd:verify-work`:** Full suite must be green
- **Max feedback latency:** 30 seconds

---

## Per-Task Verification Map

| Task ID | Plan | Wave | Requirement | Test Type | Automated Command | File Exists | Status |
|---------|------|------|-------------|-----------|-------------------|-------------|--------|
| W0-T1 | 01-00 | 0 | ACCS-07 | Unit (schema stubs) | `npx vitest run tests/schema` | Created by 01-00 | ⬜ pending |
| W0-T1 | 01-00 | 0 | General | Unit (i18n stubs) | `npx vitest run tests/i18n` | Created by 01-00 | ⬜ pending |
| W0-T1 | 01-00 | 0 | ACCS-01 | Unit (webhook stub) | `npx vitest run tests/api` | Created by 01-00 | ⬜ pending |
| P01-T1 | 01-01 | 1 | General | Unit (i18n routing) | `npx vitest run tests/i18n/routing.test.ts` | Created by 01-00 | ⬜ pending |
| P01-T1 | 01-01 | 1 | General | Unit (locale fallback) | `npx vitest run tests/i18n/locale-fallback.test.ts` | Created by 01-00 | ⬜ pending |
| P02-T2 | 01-02 | 2 | ACCS-01 | Unit (webhook) | `npx vitest run tests/api/webhooks-rebill.test.ts` | Created by 01-00 | ⬜ pending |
| TBD | TBD | TBD | ACCS-01 | E2E (Playwright) | `npx playwright test auth` | ❌ Future | ⬜ pending |
| TBD | TBD | TBD | General | E2E (session) | `npx playwright test session` | ❌ Future | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [x] Plan 01-00 creates test stub files (tests/schema/, tests/i18n/, tests/api/)
- [ ] Vitest installed and configured (`vitest.config.ts`) — by Plan 01-01
- [ ] Playwright installed and configured (`playwright.config.ts`) — by Plan 01-01

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Google SSO sign-in creates profile | ACCS-01 | OAuth flow requires browser interaction | 1. Click Google sign-in, 2. Complete OAuth, 3. Verify profile row in Supabase dashboard |
| Facebook SSO sign-in creates profile | ACCS-01 | OAuth flow requires browser interaction | 1. Click Facebook sign-in, 2. Complete OAuth, 3. Verify profile row in Supabase dashboard |

---

## Validation Sign-Off

- [x] All tasks have `<automated>` verify or Wave 0 dependencies
- [x] Sampling continuity: no 3 consecutive tasks without automated verify
- [x] Wave 0 covers all MISSING references
- [x] No watch-mode flags
- [x] Feedback latency < 30s
- [x] `nyquist_compliant: true` set in frontmatter

**Approval:** pending execution
