/**
 * Events (migration 031): types and the card data the listing sends to the
 * browser. Dates are plain days ('YYYY-MM-DD'), so they are always formatted
 * in UTC. Labels are made on the server: Node and the browser can disagree on
 * the spaces inside a date range, which would break hydration.
 */

import { HREFLANG } from '@/lib/seo'
import { localizeRoute } from '@/lib/localize'

export const EVENT_TYPES = ['rally', 'touring', 'offroad', 'competition', 'show', 'anniversary', 'meetup'] as const
export type EventType = (typeof EVENT_TYPES)[number]
/** tba: no day yet; announced: published by a third party; confirmed: checked with the organizer */
export type EventDateStatus = 'tba' | 'announced' | 'confirmed'

export interface EventRow {
  id: string
  slug: string
  title: string
  description: string | null
  translations: Record<string, Record<string, string>> | null
  type: EventType
  starts_on: string | null
  ends_on: string | null
  date_status: EventDateStatus
  location: string
  province: string | null
  country: string
  region: string | null
  latitude: number | null
  longitude: number | null
  organizer: string | null
  official_url: string | null
  source_name: string | null
  source_url: string | null
  image_url: string | null
  image_credit: string | null
  verified_at: string | null
  updated_at: string
}

export interface EventCardData
  extends Pick<
    EventRow,
    | 'id' | 'slug' | 'title' | 'type' | 'starts_on' | 'ends_on' | 'date_status' | 'location' | 'province'
    | 'country' | 'region' | 'organizer' | 'image_url'
  > {
  description: string | null
  /** "14–15 de maio de 2027"; null when there is no day yet */
  dateLabel: string | null
  /** Parts of the start day for the card's date block */
  day: string | null
  month: string | null
  year: string | null
  /** Months the event touches, for the filter: [{ value: '2027-05', label: 'maio de 2027' }] */
  months: { value: string; label: string }[]
  position: { lat: number; lng: number } | null
}

const tag = (locale: string) => HREFLANG[locale] ?? locale
const toDate = (day: string) => new Date(`${day}T00:00:00Z`)

export function formatEventDates(start: string, end: string | null, locale: string) {
  const format = new Intl.DateTimeFormat(tag(locale), { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  return !end || end === start ? format.format(toDate(start)) : format.formatRange(toDate(start), toDate(end))
}

function monthsOf(start: string, end: string | null, locale: string) {
  const format = new Intl.DateTimeFormat(tag(locale), { month: 'long', year: 'numeric', timeZone: 'UTC' })
  const last = (end ?? start).slice(0, 7)
  const out: { value: string; label: string }[] = []
  for (let d = toDate(`${start.slice(0, 7)}-01`); ; d.setUTCMonth(d.getUTCMonth() + 1)) {
    const value = d.toISOString().slice(0, 7)
    if (value > last) return out
    out.push({ value, label: format.format(d) })
  }
}

export function eventPosition(event: Pick<EventRow, 'latitude' | 'longitude'>) {
  return event.latitude != null && event.longitude != null
    ? { lat: Number(event.latitude), lng: Number(event.longitude) }
    : null
}

/** Title and description in the page's language (Portuguese as fallback) */
export function localizeEvent<E extends Pick<EventRow, 'title' | 'description' | 'translations'>>(event: E, locale: string): E {
  const { title, description } = localizeRoute(
    { title: event.title, description: event.description, translations: event.translations },
    locale,
  )
  return { ...event, title, description }
}

export function toEventCard(row: EventRow, locale: string): EventCardData {
  const event = localizeEvent(row, locale)
  const start = event.starts_on
  return {
    id: event.id,
    slug: event.slug,
    title: event.title,
    description: event.description,
    type: event.type,
    starts_on: start,
    ends_on: event.ends_on,
    date_status: event.date_status,
    location: event.location,
    province: event.province,
    country: event.country,
    region: event.region,
    organizer: event.organizer,
    image_url: event.image_url,
    dateLabel: start ? formatEventDates(start, event.ends_on, locale) : null,
    day: start ? String(Number(start.slice(8, 10))) : null,
    month: start
      ? new Intl.DateTimeFormat(tag(locale), { month: 'short', timeZone: 'UTC' }).format(toDate(start)).replace('.', '')
      : null,
    year: start ? start.slice(0, 4) : null,
    months: start ? monthsOf(start, event.ends_on, locale) : [],
    position: eventPosition(event),
  }
}

/** Today in Portugal, as 'YYYY-MM-DD' */
export function today() {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Lisbon' }).format(new Date())
}

export function hasEnded(event: Pick<EventRow, 'ends_on'>, day = today()) {
  return !!event.ends_on && event.ends_on < day
}

/** "Monção, Viana do Castelo", without repeating a province named like its capital */
export function placeLabel(event: Pick<EventRow, 'location' | 'province'>) {
  return event.province && event.province !== event.location ? `${event.location}, ${event.province}` : event.location
}

export const eventPath = (locale: string, event: { slug: string }) => `/${locale}/events/${event.slug}`
