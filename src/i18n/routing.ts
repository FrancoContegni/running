import { defineRouting } from 'next-intl/routing'

export const routing = defineRouting({
  locales: ['es', 'es-AR', 'es-MX'],
  defaultLocale: 'es',
  localePrefix: 'always',
})
