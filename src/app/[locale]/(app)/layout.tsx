import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

async function AuthGate({
  locale,
  children,
}: {
  locale: string
  children: React.ReactNode
}) {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims ?? null

  // Defense-in-depth: proxy.ts is the first gate (fast JWT check).
  // This Server Component is the second gate — re-validates on every render.
  // Neither layer trusts the other (per architecture constraint).
  if (!claims) {
    redirect(`/${locale}/login`)
  }

  return <>{children}</>
}

export default async function AppLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  return (
    <Suspense>
      <AuthGate locale={locale}>{children}</AuthGate>
    </Suspense>
  )
}
