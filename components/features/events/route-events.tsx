import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { ArrowRight } from 'lucide-react'
import { EventCard } from '@/components/features/events/event-card'
import type { EventCardData } from '@/lib/events/event'

/** Route page: upcoming events near this route */
export async function RouteEvents({ events, locale }: { events: EventCardData[]; locale: string }) {
  if (!events.length) return null
  const t = await getTranslations({ locale, namespace: 'events' })
  return (
    <section className="space-y-4 border-t pt-8" aria-labelledby="route-events">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <h2 id="route-events" className="text-xl font-bold md:text-2xl">{t('nearRoute')}</h2>
        <Link
          href={`/${locale}/events`}
          className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline dark:text-brand-400"
        >
          {t('allEvents')} <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {events.map((event) => (
          <EventCard key={event.id} event={event} locale={locale} />
        ))}
      </div>
    </section>
  )
}
