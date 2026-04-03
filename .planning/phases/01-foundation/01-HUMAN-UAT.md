---
status: partial
phase: 01-foundation
source: [01-VERIFICATION.md]
started: 2026-04-02T21:10:00Z
updated: 2026-04-02T21:10:00Z
---

## Current Test

[awaiting human testing]

## Tests

### 1. Sign up and sign in using Supabase Auth on a deployed Vercel preview URL
expected: A new user can create an account via OTP or Google/Facebook OAuth, receive the email code, verify it, and land on /es/dashboard with their profile visible
result: [pending]

### 2. Unauthenticated user visiting /es/dashboard is redirected to /es/login
expected: HTTP 302 redirect to /es/login?redirect=%2Fes%2Fdashboard when cookies have no valid Supabase session
result: [pending]

### 3. Run the Supabase SQL migration against a real project and confirm tables are queryable with RLS enforced
expected: supabase/migrations/0001_initial.sql executes without errors; profiles and leads tables exist; an admin user sees leads rows, a non-admin user does not
result: [pending]

## Summary

total: 3
passed: 0
issues: 0
pending: 3
skipped: 0
blocked: 0

## Gaps
