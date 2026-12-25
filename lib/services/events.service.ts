import { supabase } from '@/lib/supabase/client'
import { ROUTE_CARD_SELECT, toRouteCard, type RouteCardData } from '@/lib/routes/card'
import { hasEnded, toEventCard, type EventCardData, type EventRow } from '@/lib/events/event'

const EVENT_FIELDS =
  'id, slug, title, description, translations, type, starts_on, ends_on, date_status, location, province, country, region, latitude, longitude, organizer, official_url, source_name, source_url, image_url, image_credit, verified_at, updated_at'

/** Published events, read with the public client (RLS hides drafts from visitors) */
export class EventsService {
  /** Upcoming events as card data, soonest first; events without a day go last */
  static async getUpcomingCards(locale: string): Promise<EventCardData[]> {
    const { data, error } = await supabase
      .from('events')
      .select(EVENT_FIELDS)
      .eq('status', 'published')
      .order('starts_on', { ascending: true, nullsFirst: false })
    if (error) throw error
    return ((data ?? []) as unknown as EventRow[]).filter((e) => !hasEnded(e)).map((e) => toEventCard(e, locale))
  }

  /** Upcoming events near a route (event_routes), soonest first */
  static async getForRoute(routeId: string, locale: string, limit = 3): Promise<EventCardData[]> {
    const { data: links, error } = await supabase.from('event_routes').select('event_id').eq('route_id', routeId)
    if (error) throw error
    const ids = ((links ?? []) as { event_id: string }[]).map((l) => l.event_id)
    if (!ids.length) return []
    const { data, error: eventsError } = await supabase
      .from('events')
      .select(EVENT_FIELDS)
      .eq('status', 'published')
      .in('id', ids)
      .order('starts_on', { ascending: true, nullsFirst: false })
    if (eventsError) throw eventsError
    return ((data ?? []) as unknown as EventRow[])
      .filter((e) => !hasEnded(e))
      .slice(0, limit)
      .map((e) => toEventCard(e, locale))
  }

  static async getBySlug(slug: string): Promise<EventRow | null> {
    const { data, error } = await supabase
      .from('events')
      .select(EVENT_FIELDS)
      .eq('status', 'published')
      .eq('slug', slug)
      .maybeSingle()
    if (error) throw error
    return data as unknown as EventRow | null
  }

  /** Published routes linked to an event, in the order set by staff */
  static async getRoutes(eventId: string, locale: string): Promise<RouteCardData[]> {
    const { data: links, error } = await supabase
      .from('event_routes')
      .select('route_id, sort_order')
      .eq('event_id', eventId)
      .order('sort_order')
    if (error) throw error
    const ids = ((links ?? []) as { route_id: string }[]).map((l) => l.route_id)
    if (!ids.length) return []
    const { data, error: routesError } = await supabase
      .from('routes')
      .select(ROUTE_CARD_SELECT)
      .eq('published', true)
      .in('id', ids)
    if (routesError) throw routesError
    return ((data ?? []) as unknown as Parameters<typeof toRouteCard>[0][])
      .map((r) => toRouteCard(r, locale))
      .sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id))
  }
}
