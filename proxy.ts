import { updateSession } from '@/lib/supabase/proxy'
import createMiddleware from 'next-intl/middleware'
import { routing } from '@/i18n/routing'
import { type NextRequest } from 'next/server'

const handleI18nRouting = createMiddleware(routing)

export async function proxy(request: NextRequest) {
  // Step 1: Run Supabase session refresh first (critical for cookie propagation)
  const supabaseResponse = await updateSession(request)

  // Step 2: Run next-intl i18n routing
  const i18nResponse = handleI18nRouting(request)

  // Step 3: Copy Supabase auth cookies onto the i18n response
  // This prevents users from being logged out on locale-prefixed routes
  supabaseResponse.cookies.getAll().forEach((cookie) => {
    i18nResponse.cookies.set(cookie.name, cookie.value, cookie)
  })

  return i18nResponse
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * - api routes (locale-neutral)
     */
    '/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
