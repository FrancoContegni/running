---
phase: 1
slug: foundation
status: draft
nyquist_compliant: false
wave_0_complete: false
created: 2026-04-02
---

# Phase 1 — Validation Strategy

> Per-phase validation contract for feedback sampling during execution.

---

## Test Infrastructure

| Property | Value |
|----------|-------|
| **Framework** | Vitest (unit/integration) + Playwright (E2E) |
| **Config file** | none — Wave 0 installs |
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
| TBD | TBD | TBD | ACCS-01 | E2E (Playwright) | `npx playwright test auth` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | ACCS-01 | Integration (Supabase) | `npx supabase test db` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | ACCS-07 | Unit (schema) | `npx vitest run tests/schema` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | General | E2E (session) | `npx playwright test session` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | General | Integration (RLS) | `npx supabase test db` | ❌ W0 | ⬜ pending |
| TBD | TBD | TBD | General | Unit (i18n) | `npx vitest run tests/i18n` | ❌ W0 | ⬜ pending |

*Status: ⬜ pending · ✅ green · ❌ red · ⚠️ flaky*

---

## Wave 0 Requirements

- [ ] Vitest installed and configured (`vitest.config.ts`)
- [ ] Playwright installed and configured (`playwright.config.ts`)
- [ ] `tests/schema/` — stubs for ACCS-07 schema validation
- [ ] `tests/i18n/` — stubs for i18n locale verification
- [ ] Supabase CLI test infrastructure for RLS policy testing

---

## Manual-Only Verifications

| Behavior | Requirement | Why Manual | Test Instructions |
|----------|-------------|------------|-------------------|
| Google SSO sign-in creates profile | ACCS-01 | OAuth flow requires browser interaction | 1. Click Google sign-in, 2. Complete OAuth, 3. Verify profile row in Supabase dashboard |
| Facebook SSO sign-in creates profile | ACCS-01 | OAuth flow requires browser interaction | 1. Click Facebook sign-in, 2. Complete OAuth, 3. Verify profile row in Supabase dashboard |

---

## Validation Sign-Off

- [ ] All tasks have `<automated>` verify or Wave 0 dependencies
- [ ] Sampling continuity: no 3 consecutive tasks without automated verify
- [ ] Wave 0 covers all MISSING references
- [ ] No watch-mode flags
- [ ] Feedback latency < 30s
- [ ] `nyquist_compliant: true` set in frontmatter

**Approval:** pending
