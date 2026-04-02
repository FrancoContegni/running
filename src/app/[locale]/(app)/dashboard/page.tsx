import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getProfile } from '@/lib/db/profiles'
import { getTranslations } from 'next-intl/server'

async function DashboardContent() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims ?? null
  const t = await getTranslations('nav')

  const profile = claims?.sub ? await getProfile(claims.sub) : null

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">{t('dashboard')}</h1>
      {profile && (
        <p className="mt-4 text-muted-foreground">
          {profile.email} — {profile.level || 'Sin nivel asignado'}
        </p>
      )}
    </div>
  )
}

export default function DashboardPage() {
  return (
    <Suspense>
      <DashboardContent />
    </Suspense>
  )
}
