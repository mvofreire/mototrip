import { Suspense } from 'react'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { EventCard } from '@/components/features/events/event-card'
import { EventsView } from '@/components/features/events/events-view'
import { EventsService } from '@/lib/services/events.service'
import { buildAlternates } from '@/lib/seo'

// Rebuilt in the background every 10 minutes; past events drop off the list
export const revalidate = 600

type Props = { params: { locale: string } }

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'events' })
  return { title: t('metaTitle'), description: t('metaDescription'), alternates: buildAlternates(locale, '/events') }
}

export default async function EventsPage({ params: { locale } }: Props) {
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'events' })
  const events = await EventsService.getUpcomingCards(locale).catch(() => [])

  // Same approach as /explore: the interactive view reads its filters from the
  // URL, so search engines get this server-rendered list with real links
  const serverList = (
    <div className="container space-y-8 py-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{t('title')}</h1>
        <p className="text-muted-foreground md:text-lg">{t('subtitle')}</p>
      </div>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <EventCard key={event.id} event={event} locale={locale} />
        ))}
      </div>
    </div>
  )

  return (
    <Suspense fallback={serverList}>
      <EventsView locale={locale} events={events} />
    </Suspense>
  )
}
