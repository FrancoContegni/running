import { describe, it, expect } from 'vitest'

describe('i18n routing', () => {
  it('defines exactly three Spanish locales', async () => {
    const { routing } = await import('@/i18n/routing')
    expect(routing.locales).toEqual(['es', 'es-AR', 'es-MX'])
  })

  it('sets es as default locale', async () => {
    const { routing } = await import('@/i18n/routing')
    expect(routing.defaultLocale).toBe('es')
  })

  it('uses always prefix strategy', async () => {
    const { routing } = await import('@/i18n/routing')
    expect(routing.localePrefix).toBe('always')
  })
})
