import type { Metadata } from 'next'
import { getTranslations, setRequestLocale } from 'next-intl/server'
import { EventsView } from '@/components/features/events/events-view'
import { EventsService } from '@/lib/services/events.service'
import { eventPath } from '@/lib/events/event'
import { buildAlternates, OG_LOCALE } from '@/lib/seo'
import { getSiteUrl } from '@/lib/site-url'

// Rebuilt in the background every 10 minutes; past events drop off the list
export const revalidate = 600

type Props = { params: { locale: string } }

export async function generateMetadata({ params: { locale } }: Props): Promise<Metadata> {
  const t = await getTranslations({ locale, namespace: 'events' })
  const title = t('metaTitle')
  const description = t('metaDescription')
  return {
    title,
    description,
    alternates: buildAlternates(locale, '/events'),
    // Both replace the layout's, which describe the home page
    openGraph: {
      type: 'website',
      siteName: 'MotoTrip',
      locale: OG_LOCALE[locale] ?? 'en_US',
      title,
      description,
      url: `/${locale}/events`,
      images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'MotoTrip' }],
    },
    twitter: { card: 'summary_large_image', title, description, images: ['/og-image.png'] },
  }
}

export default async function EventsPage({ params: { locale } }: Props) {
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: 'events' })
  const events = await EventsService.getUpcomingCards(locale).catch(() => [])

  const base = getSiteUrl()
  const jsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'MotoTrip', item: `${base}/${locale}` },
        { '@type': 'ListItem', position: 2, name: t('title'), item: `${base}/${locale}/events` },
      ],
    },
    {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: t('metaTitle'),
      itemListElement: events.map((e, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${base}${eventPath(locale, e)}`,
        name: e.title,
      })),
    },
  ]

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }} />
      <EventsView locale={locale} events={events} />
    </>
  )
}
