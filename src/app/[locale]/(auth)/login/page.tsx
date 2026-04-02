'use client'

import { Suspense, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'

function LoginForm() {
  const router = useRouter()
  const t = useTranslations('auth')
  const searchParams = useSearchParams()
  const redirectTo = searchParams.get('redirect') || '/dashboard'

  const [email, setEmail] = useState('')
  const [otpToken, setOtpToken] = useState('')
  const [step, setStep] = useState<'email' | 'otp'>('email')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleSendOTP(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        shouldCreateUser: false, // D-01: user created only after payment
        emailRedirectTo: `${location.origin}/api/auth/callback?next=${encodeURIComponent(redirectTo)}`,
      },
    })

    setLoading(false)
    if (error) {
      setError(error.message)
      return
    }
    setStep('otp')
  }

  async function handleVerifyOTP(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const supabase = createClient()
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: otpToken,
      type: 'email',
    })

    setLoading(false)
    if (error) {
      setError(t('invalidOtp'))
      return
    }
    router.push(redirectTo)
  }

  async function handleSocialLogin(provider: 'google' | 'facebook') {
    const supabase = createClient()
    const { error } = await supabase.auth.signInWithOAuth({
      provider,
      options: {
        redirectTo: `${location.origin}/api/auth/callback?next=${encodeURIComponent(redirectTo)}`,
      },
    })
    if (error) setError(error.message)
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-sm flex-col items-center justify-center px-4">
      <h1 className="mb-8 text-2xl font-bold">{t('login')}</h1>

      {error && (
        <div className="mb-4 w-full rounded-md bg-destructive/10 p-3 text-sm text-destructive">
          {error}
        </div>
      )}

      {step === 'email' ? (
        <form onSubmit={handleSendOTP} className="w-full space-y-4">
          <div>
            <label htmlFor="email" className="text-sm font-medium">
              {t('emailLabel')}
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('emailPlaceholder')}
              className="mt-1 w-full rounded-md border px-3 py-2"
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-primary px-4 py-2 text-primary-foreground"
          >
            {loading ? t('loading') : t('verify')}
          </button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOTP} className="w-full space-y-4">
          <p className="text-sm text-muted-foreground">{t('otpSent')}</p>
          <div>
            <label htmlFor="otp" className="text-sm font-medium">
              {t('otpLabel')}
            </label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              required
              value={otpToken}
              onChange={(e) => setOtpToken(e.target.value)}
              placeholder={t('otpPlaceholder')}
              className="mt-1 w-full rounded-md border px-3 py-2 text-center text-2xl tracking-widest"
              maxLength={6}
              disabled={loading}
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-md bg-primary px-4 py-2 text-primary-foreground"
          >
            {loading ? t('loading') : t('verify')}
          </button>
          <button
            type="button"
            onClick={() => setStep('email')}
            className="w-full text-sm text-muted-foreground underline"
          >
            {t('back')}
          </button>
        </form>
      )}

      <div className="mt-8 w-full space-y-3">
        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">o</span>
          </div>
        </div>
        <button
          onClick={() => handleSocialLogin('google')}
          className="w-full rounded-md border px-4 py-2 text-sm"
        >
          {t('loginWithGoogle')}
        </button>
        <button
          onClick={() => handleSocialLogin('facebook')}
          className="w-full rounded-md border px-4 py-2 text-sm"
        >
          {t('loginWithFacebook')}
        </button>
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}
