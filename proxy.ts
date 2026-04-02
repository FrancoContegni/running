import createMiddleware from 'next-intl/middleware'
import { routing } from './src/i18n/routing'
import { updateSession } from './src/lib/supabase/proxy'
import { type NextRequest } from 'next/server'

const handleI18nRouting = createMiddleware(routing)

function detectLocaleFromGeo(request: NextRequest): string | undefined {
  const country = (request as any).geo?.country
  if (country === 'AR') return 'es-AR'
  if (country === 'MX') return 'es-MX'
  return undefined // let next-intl handle via Accept-Language
}

export default async function proxy(request: NextRequest) {
  // 1. Refresh Supabase session (MUST be first — cookie propagation depends on this)
  const { supabaseResponse, claims } = await updateSession(request)

  // 2. Geo-based locale hint — set cookie for next-intl to pick up
  const geoLocale = detectLocaleFromGeo(request)
  if (geoLocale && !request.cookies.get('NEXT_LOCALE')) {
    request.cookies.set('NEXT_LOCALE', geoLocale)
  }

  // 3. Apply i18n routing (locale detection + redirect)
  const i18nResponse = handleI18nRouting(request)

  // 4. Copy Supabase auth cookies onto i18n response (CRITICAL — prevents session loss)
  // Without this, the i18n redirect overwrites the Supabase cookies causing random logouts.
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    i18nResponse.cookies.set(cookie.name, cookie.value, cookie)
  })

  // 5. Protected route check — redirect unauthenticated users
  const pathname = request.nextUrl.pathname
  const isProtectedRoute =
    pathname.includes('/dashboard') ||
    pathname.includes('/training') ||
    pathname.includes('/account') ||
    pathname.includes('/admin')

  if (isProtectedRoute && !claims) {
    // Extract locale from URL (first path segment after /)
    const localeMatch = pathname.match(/^\/(es(?:-[A-Z]{2})?)\//)
    const locale = localeMatch?.[1] || 'es'
    const loginUrl = new URL(`/${locale}/login`, request.url)
    loginUrl.searchParams.set('redirect', pathname)
    return Response.redirect(loginUrl)
  }

  return i18nResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - api routes (locale-neutral, handled separately)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - image files
     */
    '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
