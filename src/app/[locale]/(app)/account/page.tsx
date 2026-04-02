import { Suspense } from 'react'
import { createClient } from '@/lib/supabase/server'
import { getProfile } from '@/lib/db/profiles'
import { getTranslations } from 'next-intl/server'

async function AccountContent() {
  const supabase = await createClient()
  const { data } = await supabase.auth.getClaims()
  const claims = data?.claims ?? null
  const t = await getTranslations('nav')

  const profile = claims?.sub ? await getProfile(claims.sub) : null

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold">{t('account')}</h1>
      {profile && (
        <div className="mt-6 space-y-4">
          <div>
            <span className="text-sm text-muted-foreground">Email:</span>
            <p>{profile.email}</p>
          </div>
          <div>
            <span className="text-sm text-muted-foreground">Nombre:</span>
            <p>{profile.fullName || '—'}</p>
          </div>
          <div>
            <span className="text-sm text-muted-foreground">Nivel:</span>
            <p>{profile.level || 'Sin nivel asignado'}</p>
          </div>
        </div>
      )}
    </div>
  )
}

export default function AccountPage() {
  return (
    <Suspense>
      <AccountContent />
    </Suspense>
  )
}
