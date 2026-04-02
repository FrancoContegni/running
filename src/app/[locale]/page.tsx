import { useTranslations } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'

interface HomePageProps {
  params: Promise<{ locale: string }>
}

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params
  setRequestLocale(locale)

  return <HomePageContent />
}

function HomePageContent() {
  const t = useTranslations('common')

  return (
    <main>
      <h1>{t('appName')}</h1>
    </main>
  )
}
