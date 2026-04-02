import { getRequestConfig } from 'next-intl/server'
import { routing } from './routing'

type Messages = Record<string, Record<string, string>>

/**
 * Deep merge two message objects at one level of nesting.
 * Merges inner keys (e.g., common.appName) so regional overrides
 * only replace the specific keys they define, not entire namespaces.
 */
function mergeMessages(base: Messages, regional: Messages): Messages {
  const merged: Messages = { ...base }
  for (const namespace of Object.keys(regional)) {
    merged[namespace] = { ...base[namespace], ...regional[namespace] }
  }
  return merged
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale

  if (!locale || !routing.locales.includes(locale as typeof routing.locales[number])) {
    locale = routing.defaultLocale
  }

  const baseMessages = (await import(`../messages/es.json`)).default as Messages
  const regionalMessages = locale !== 'es'
    ? (await import(`../messages/${locale}.json`)).default as Messages
    : {} as Messages

  return {
    locale,
    messages: mergeMessages(baseMessages, regionalMessages),
  }
})
