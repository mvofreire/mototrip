/**
 * Client-side filtering for the events page, same rules as the explore page
 * (lib/route-filtering.ts): OR inside a group, AND across groups.
 */

import { regionForRoute } from '@/lib/regions'
import type { EventCardData } from './event'

export const EVENT_FILTER_GROUPS = ['type', 'month', 'country', 'region', 'area', 'date'] as const
export type EventFilterGroup = (typeof EVENT_FILTER_GROUPS)[number]
export type EventFilters = Partial<Record<EventFilterGroup, string[]>> & { search?: string }

export const EVENT_SORTS = ['soonest', 'latest', 'name'] as const
export type EventSort = (typeof EVENT_SORTS)[number]
export const isEventSort = (v: string | null): v is EventSort => EVENT_SORTS.includes(v as EventSort)

const fold = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

/** The values an event has in a group */
export function valuesOf(event: EventCardData, group: EventFilterGroup): string[] {
  switch (group) {
    case 'type': return [event.type]
    case 'month': return event.months.map((m) => m.value)
    case 'country': return [event.country]
    case 'region': {
      const region = regionForRoute(event)
      return region?.kind === 'region' ? [region.slug] : []
    }
    case 'area': return event.province ? [event.province] : []
    case 'date': return [event.date_status]
  }
}

export function filterEvents(events: EventCardData[], filters: EventFilters, skip?: EventFilterGroup) {
  const query = filters.search ? fold(filters.search.trim()) : ''
  return events.filter((event) => {
    if (query && !fold([event.title, event.location, event.province, event.organizer].join(' ')).includes(query)) return false
    return EVENT_FILTER_GROUPS.every((group) => {
      const wanted = filters[group]
      return group === skip || !wanted?.length || valuesOf(event, group).some((v) => wanted.includes(v))
    })
  })
}

/** How many events each value of a group would leave */
export function countEventValues(events: EventCardData[], filters: EventFilters, group: EventFilterGroup) {
  const counts: Record<string, number> = {}
  for (const event of filterEvents(events, filters, group)) {
    for (const v of valuesOf(event, group)) counts[v] = (counts[v] ?? 0) + 1
  }
  return counts
}

export function sortEvents(events: EventCardData[], sort: EventSort) {
  return [...events].sort((a, b) => {
    if (sort !== 'name' && a.starts_on !== b.starts_on) {
      // Events without a day always go last
      if (!a.starts_on) return 1
      if (!b.starts_on) return -1
      return sort === 'soonest' ? a.starts_on.localeCompare(b.starts_on) : b.starts_on.localeCompare(a.starts_on)
    }
    return a.title.localeCompare(b.title)
  })
}

export function toggleEventValue(filters: EventFilters, group: EventFilterGroup, value: string): EventFilters {
  const current = filters[group] ?? []
  const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value]
  return { ...filters, [group]: next.length ? next : undefined }
}

export const activeEventFilters = (filters: EventFilters) =>
  EVENT_FILTER_GROUPS.reduce((n, g) => n + (filters[g]?.length ?? 0), 0)

export function eventFiltersFromParams(params: { get(name: string): string | null }): EventFilters {
  const filters: EventFilters = {}
  for (const g of EVENT_FILTER_GROUPS) {
    const values = params.get(g)?.split(',').filter(Boolean)
    if (values?.length) filters[g] = values
  }
  const q = params.get('q')
  if (q) filters.search = q
  return filters
}

export function eventFiltersToParams(filters: EventFilters, sort: EventSort) {
  const params = new URLSearchParams()
  for (const g of EVENT_FILTER_GROUPS) if (filters[g]?.length) params.set(g, filters[g]!.join(','))
  if (filters.search?.trim()) params.set('q', filters.search.trim())
  if (sort !== 'soonest') params.set('sort', sort)
  return params
}
