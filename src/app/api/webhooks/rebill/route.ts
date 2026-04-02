// Stubbed in Phase 1 (D-14) — actual Rebill webhook integration is Phase 3
import { NextResponse } from 'next/server'

export async function POST(_request: Request) {
  // TODO Phase 3: Implement Rebill webhook handler
  // - Verify webhook signature using REBILL_WEBHOOK_SECRET
  // - Handle payment.success event: create Supabase Auth user, link lead to user
  // - Handle subscription.cancelled event: update user access
  return NextResponse.json({ received: true })
}
