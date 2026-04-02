import { NextResponse, type NextRequest } from 'next/server'

// Rebill webhook stub — actual implementation in Phase 3
// Env vars: REBILL_API_KEY, REBILL_WEBHOOK_SECRET
export async function POST(request: NextRequest) {
  // TODO Phase 3: Verify webhook signature using REBILL_WEBHOOK_SECRET
  // TODO Phase 3: Parse event type (subscription.created, payment.succeeded, etc.)
  // TODO Phase 3: Create Supabase Auth user from lead record
  // TODO Phase 3: Link lead.assigned_level to profiles.level (ACCS-07)
  // TODO Phase 3: Update subscription status in subscriptions table

  console.log('[Rebill Webhook] Received event (stub)')

  return NextResponse.json(
    { received: true, message: 'Webhook stub — not yet processing events' },
    { status: 200 }
  )
}
