import Link from 'next/link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { ArrowRight, CalendarDays, ChevronRight, ExternalLink, Info, MapPin, Navigation, Tag, Users } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RouteCard } from '@/components/features/routes/route-card'
import { EventCard } from '@/components/features/events/event-card'
import { EventCover } from '@/components/features/events/event-cover'
import { EventLocationMap } from '@/components/features/events/event-location-map'
import { locales } from '@/i18n'
import { EventsService } from '@/lib/services/events.service'
import { eventPath, eventPosition, hasEnded, localizeEvent, placeLabel, toEventCard } from '@/lib/events/event'
import { regionForRoute, textFor } from '@/lib/regions'
import { loadRegions } from '@/lib/regions.server'
import { buildAlternates, metaDescription, OG_LOCALE } from '@/lib/seo'
import { getSiteUrl } from '@/lib/site-url'

export const revalidate = 600

// Built ahead of time so the first visit is fast too; events added later are
// rendered on their first visit
export async function generateStaticParams() {
  const events = await EventsService.getUpcomingCards('pt').catch(() => [])
  return locales.flatMap((locale) => events.map(({ slug }) => ({ locale, slug })))
}

type Props = { params: { locale: string; slug: string } }

export async function generateMetadata({ params: { locale, slug } }: Props): Promise<Metadata> {
  const row = await EventsService.getBySlug(slug).catch(() => null)
  if (!row) return { robots: { index: false } }
  const t = await getTranslations({ locale, namespace: 'events' })
  const event = toEventCard(row, locale)
  const description = metaDescription(
    event.description ??
      t('fallbackDescription', { title: event.title, place: placeLabel(event), date: event.dateLabel ?? t('noDate') }),
  )
  // Town and year, unless the title already names the town
  const where = event.title.includes(event.location.split(',')[0]) ? '' : event.location
  const extra = [where, event.year].filter(Boolean).join(' ')
  const title = extra ? `${event.title} · ${extra}` : event.title
  return {
    title,
    description,
    alternates: buildAlternates(locale, `/events/${slug}`),
    openGraph: {
      type: 'article',
      siteName: 'MotoTrip',
      locale: OG_LOCALE[locale] ?? 'en_US',
      title,
      description,
      url: eventPath(locale, event),
      // image: opengraph-image.tsx next to this page
    },
    twitter: { card: 'summary_large_image', title, description },
  }
}

export default async function EventPage({ params: { locale, slug } }: Props) {
  setRequestLocale(locale)
  const row = await EventsService.getBySlug(slug)
  if (!row) notFound()

  await loadRegions()
  const t = await getTranslations({ locale, namespace: 'events' })
  const [routes, upcoming] = await Promise.all([
    EventsService.getRoutes(row.id, locale).catch(() => []),
    EventsService.getUpcomingCards(locale).catch(() => []),
  ])
  const event = localizeEvent(row, locale)
  const card = toEventCard(row, locale)
  const position = eventPosition(row)
  const place = placeLabel(event)
  const region = regionForRoute(event)
  const ended = hasEnded(event)
  const others = upcoming
    .filter((e) => e.slug !== slug)
    .sort((a, b) => Number(b.region === event.region) - Number(a.region === event.region))
    .slice(0, 3)

  const base = getSiteUrl()
  const url = `${base}${eventPath(locale, event)}`
  const jsonLd: Record<string, unknown>[] = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'MotoTrip', item: `${base}/${locale}` },
        { '@type': 'ListItem', position: 2, name: t('title'), item: `${base}/${locale}/events` },
        { '@type': 'ListItem', position: 3, name: event.title, item: url },
      ],
    },
  ]
  // Search engines show these dates as facts: only when the organizer confirmed them
  if (event.date_status === 'confirmed' && event.starts_on) {
    jsonLd.push({
      '@context': 'https://schema.org',
      '@type': 'Event',
      name: event.title,
      description: event.description ?? undefined,
      startDate: event.starts_on,
      endDate: event.ends_on,
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      eventStatus: 'https://schema.org/EventScheduled',
      image: event.image_url ?? undefined,
      url,
      location: {
        '@type': 'Place',
        name: event.location,
        address: { '@type': 'PostalAddress', addressLocality: event.location, addressRegion: event.province, addressCountry: event.country },
      },
      organizer: event.organizer ? { '@type': 'Organization', name: event.organizer, url: event.official_url ?? undefined } : undefined,
    })
  }

  const facts = [
    { icon: CalendarDays, label: t('facts.date'), value: card.dateLabel ?? t('noDate') },
    { icon: MapPin, label: t('facts.place'), value: place },
    { icon: Tag, label: t('facts.type'), value: t(`types.${event.type}`) },
    ...(event.organizer ? [{ icon: Users, label: t('facts.organizer'), value: event.organizer }] : []),
  ]

  return (
    <div>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />

      <section className="bg-[#0d0f14] text-steel-50">
        <div className="container mx-auto max-w-7xl px-4 pb-10 pt-8 md:pb-14 md:pt-10">
          <nav aria-label="Breadcrumb" className="mb-8 flex flex-wrap items-center gap-1 text-sm text-steel-400">
            <Link href={`/${locale}/events`} className="hover:text-steel-50">{t('title')}</Link>
            <ChevronRight className="h-4 w-4" aria-hidden />
            <span className="text-steel-50">{event.title}</span>
          </nav>
          <div className="grid items-center gap-8 lg:grid-cols-[1fr_minmax(0,480px)]">
            <div className="space-y-5">
              <p className="text-sm font-bold uppercase tracking-[0.14em] text-brand-400">{t(`types.${event.type}`)}</p>
              <h1 className="font-display text-[clamp(2.5rem,5.5vw,4.5rem)] font-extrabold uppercase !leading-[0.95]">{event.title}</h1>
              <p className="flex flex-wrap items-center gap-x-6 gap-y-2 text-lg text-steel-300">
                <span className="inline-flex items-center gap-2">
                  <CalendarDays className="h-5 w-5 text-brand-500" aria-hidden />
                  {card.dateLabel ?? t('noDate')}
                </span>
                <span className="inline-flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-brand-500" aria-hidden />
                  {place}
                </span>
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                {event.official_url && (
                  <a
                    href={event.official_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-lg bg-brand-600 px-5 font-semibold text-white transition-colors hover:bg-brand-700"
                  >
                    {t('officialSite')}
                    <ExternalLink className="h-4 w-4" aria-hidden />
                  </a>
                )}
                {position && (
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${position.lat},${position.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[48px] items-center gap-2 rounded-lg border border-steel-600 px-5 font-semibold text-steel-50 transition-colors hover:bg-white/5"
                  >
                    <Navigation className="h-4 w-4" aria-hidden />
                    {t('directions')}
                  </a>
                )}
              </div>
            </div>
            <figure>
              <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-steel-800">
                <EventCover event={card} noDateLabel={t('noDate')} sizes="(min-width: 1024px) 480px, 100vw" />
              </div>
              {event.image_url && event.image_credit && (
                <figcaption className="mt-2 text-right text-xs text-steel-400">{event.image_credit}</figcaption>
              )}
            </figure>
          </div>
        </div>
      </section>

      <div className="container mx-auto max-w-7xl space-y-14 px-4 py-10 md:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_minmax(0,480px)]">
          <div className="space-y-6">
            {(ended || event.date_status !== 'confirmed') && (
              <div className="flex gap-3 rounded-xl border border-amber-500/40 bg-amber-500/10 p-4 text-sm" role="note">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden />
                <p>{ended ? t('notice.ended') : t(`notice.${event.date_status as 'tba' | 'announced'}`)}</p>
              </div>
            )}
            {event.description && (
              <section className="space-y-3">
                <h2 className="text-xl font-bold md:text-2xl">{t('about')}</h2>
                <p className="leading-relaxed text-muted-foreground">{event.description}</p>
              </section>
            )}
            <dl className="grid gap-3 sm:grid-cols-2">
              {facts.map(({ icon: Icon, label, value }) => (
                <div key={label} className="rounded-xl border bg-card p-4">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Icon className="h-3.5 w-3.5 text-primary" aria-hidden />
                    {label}
                  </dt>
                  <dd className="mt-1 font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
            <div className="space-y-2 text-sm text-muted-foreground">
              {event.source_url && (
                <p>
                  {t('source')}{' '}
                  <a href={event.source_url} target="_blank" rel="noopener noreferrer" className="font-medium text-foreground underline underline-offset-4">
                    {event.source_name ?? new URL(event.source_url).hostname}
                  </a>
                </p>
              )}
              <p>
                {t('notOrganizer')}{' '}
                <Link href={`/${locale}/contact`} className="font-medium text-foreground underline underline-offset-4">{t('report')}</Link>
              </p>
            </div>
          </div>
          {position && (
            <div className="space-y-2">
              <div className="h-80 overflow-hidden rounded-xl border">
                <EventLocationMap position={position} title={event.location} />
              </div>
              <p className="text-xs text-muted-foreground">{t('approximate')}</p>
            </div>
          )}
        </div>

        <section className="space-y-5 border-t pt-10" aria-labelledby="event-routes">
          <div className="flex flex-wrap items-end justify-between gap-2">
            <h2 id="event-routes" className="font-display text-3xl font-extrabold uppercase">{t('routesTitle')}</h2>
            {region && routes.length > 0 && (
              <Link href={`/${locale}/regions/${region.slug}`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline dark:text-brand-400">
                {t('regionRoutes', { name: textFor(region.name, locale) })} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            )}
          </div>
          {routes.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {routes.map((route) => (
                <RouteCard key={route.id} route={route} locale={locale} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed p-8 text-center">
              <p className="mb-4 text-muted-foreground">{t('noRoutes')}</p>
              <Button asChild variant="outline">
                <Link href={region ? `/${locale}/regions/${region.slug}` : `/${locale}/explore`}>
                  {region ? t('regionRoutes', { name: textFor(region.name, locale) }) : t('allRoutes')}
                </Link>
              </Button>
            </div>
          )}
        </section>

        {others.length > 0 && (
          <section className="space-y-5 border-t pt-10" aria-labelledby="other-events">
            <div className="flex flex-wrap items-end justify-between gap-2">
              <h2 id="other-events" className="font-display text-3xl font-extrabold uppercase">{t('otherEvents')}</h2>
              <Link href={`/${locale}/events`} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline dark:text-brand-400">
                {t('allEvents')} <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {others.map((e) => (
                <EventCard key={e.id} event={e} locale={locale} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
