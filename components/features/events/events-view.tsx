'use client'

import { useDeferredValue, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useTranslations } from 'next-intl'
import { LayoutGrid, List, Map as MapIcon, Search, SlidersHorizontal, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet'
import { FilterChip } from '@/components/features/routes/route-filters'
import { EventCard } from '@/components/features/events/event-card'
import { EventsMap } from '@/components/features/events/events-map'
import { EVENT_COLOR } from '@/lib/events/colors'
import { COUNTRIES, countryName } from '@/lib/countries'
import { getRegions, textFor } from '@/lib/regions'
import { EVENT_TYPES, type EventCardData } from '@/lib/events/event'
import {
  activeEventFilters, countEventValues, EVENT_SORTS, eventFiltersFromParams, eventFiltersToParams, filterEvents,
  isEventSort, sortEvents, toggleEventValue, type EventFilterGroup, type EventFilters, type EventSort,
} from '@/lib/events/filtering'
import { cn } from '@/lib/utils'

// React warns about useLayoutEffect while rendering on the server
const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect

/** On <html> while the results of a filtered link wait for its filters (app/globals.css) */
const PENDING = 'data-events-pending'
const HOLD_RESULTS = `if(location.search)document.documentElement.setAttribute('${PENDING}','')`

type ViewMode = 'grid' | 'list' | 'map'
interface Option { value: string; label: string; prefix?: React.ReactNode }
interface Section { group: EventFilterGroup; title: string; options: Option[] }

/** Filter groups, with only the options some event has */
function useSections(events: EventCardData[], locale: string): Section[] {
  const t = useTranslations('events')
  return useMemo(() => {
    const months = new Map(events.flatMap((e) => e.months.map((m) => [m.value, m.label] as const)))
    const areas = Array.from(new Set(events.map((e) => e.province).filter((p): p is string => !!p)))
    const flag = (code: string) => COUNTRIES.find((c) => c.code === code)?.flag
    const sections: Section[] = [
      {
        group: 'type',
        title: t('groups.type'),
        options: EVENT_TYPES.map((v) => ({
          value: v,
          label: t(`types.${v}`),
          prefix: <span className="h-2.5 w-2.5 rounded-full border border-white/60" style={{ backgroundColor: EVENT_COLOR[v] }} aria-hidden />,
        })),
      },
      {
        group: 'month',
        title: t('groups.month'),
        options: Array.from(months, ([value, label]) => ({ value, label })).sort((a, b) => a.value.localeCompare(b.value)),
      },
      {
        group: 'country',
        title: t('groups.country'),
        options: COUNTRIES.map((c) => ({ value: c.code, label: countryName(c, locale), prefix: c.flag })),
      },
      {
        group: 'region',
        title: t('groups.region'),
        options: getRegions()
          .filter((r) => r.kind === 'region')
          .map((r) => ({ value: r.slug, label: textFor(r.name, locale), prefix: flag(r.country) })),
      },
      {
        group: 'area',
        title: t('groups.area'),
        options: areas.sort((a, b) => a.localeCompare(b)).map((a) => ({ value: a, label: a })),
      },
      {
        group: 'date',
        title: t('groups.date'),
        options: (['confirmed', 'announced', 'tba'] as const).map((v) => ({ value: v, label: t(`dateStatus.${v}`) })),
      },
    ]
    return sections
      .map((s) => {
        const totals = countEventValues(events, {}, s.group)
        return { ...s, options: s.options.filter((o) => totals[o.value]) }
      })
      .filter((s) => s.options.length > 0)
  }, [events, locale, t])
}

/**
 * Interactive events listing, laid out like the explore page
 * (components/features/routes/explore-view.tsx). Every upcoming event comes
 * from the server, so filters run in the browser and the URL stays shareable.
 */
export function EventsView({ locale, events }: { locale: string; events: EventCardData[] }) {
  const t = useTranslations('events')
  const tf = useTranslations('filters')
  const tView = useTranslations('explore.view')
  const sections = useSections(events, locale)

  const [filters, setFilters] = useState<EventFilters>({})
  const [sort, setSort] = useState<EventSort>('soonest')
  const firstSync = useRef(true)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [viewMode, setViewMode] = useState<ViewMode>('grid')

  // The filters in the URL are applied after hydration. Reading them with
  // useSearchParams would leave this whole view out of the server's HTML and
  // swap the page's layout once the script runs. HOLD_RESULTS keeps the
  // unfiltered cards of a filtered link hidden meanwhile, so nothing jumps.
  useBrowserLayoutEffect(() => {
    if (!window.location.search) return
    const params = new URLSearchParams(window.location.search)
    const v = params.get('sort')
    setFilters(eventFiltersFromParams(params))
    if (isEventSort(v)) setSort(v)
  }, [])

  useEffect(() => {
    // On load the URL is the source, not the (still empty) state
    if (firstSync.current) {
      firstSync.current = false
      return
    }
    const qs = eventFiltersToParams(filters, sort).toString()
    const url = `${window.location.pathname}${qs ? `?${qs}` : ''}`
    if (url !== `${window.location.pathname}${window.location.search}`) {
      window.history.replaceState(window.history.state, '', url)
    }
  }, [filters, sort])

  const deferred = useDeferredValue(filters)
  const results = useMemo(() => sortEvents(filterEvents(events, deferred), sort), [events, deferred, sort])
  const firstResults = useRef(true)
  useEffect(() => {
    if (firstResults.current) firstResults.current = false
    else if (deferred === filters) document.documentElement.removeAttribute(PENDING)
  }, [deferred, filters])

  const active = activeEventFilters(filters)
  const clearAll = () => setFilters({})
  const toggle = (group: EventFilterGroup, value: string) => setFilters((f) => toggleEventValue(f, group, value))

  const types = sections.find((s) => s.group === 'type')
  const typeCounts = countEventValues(events, filters, 'type')
  const pills = sections.flatMap((s) =>
    s.options.filter((o) => filters[s.group]?.includes(o.value)).map((o) => ({ ...o, group: s.group })),
  )

  const panel = (
    <div className="space-y-6">
      {sections.map((section) => {
        const counts = countEventValues(events, filters, section.group)
        return (
          <section key={section.group} className="space-y-3">
            <h3 className="text-sm font-semibold">{section.title}</h3>
            <div className="flex flex-wrap gap-2">
              {section.options.map((o) => {
                const isOn = !!filters[section.group]?.includes(o.value)
                return (
                  <FilterChip
                    key={o.value}
                    selected={isOn}
                    disabled={!isOn && !counts[o.value]}
                    count={counts[o.value] ?? 0}
                    onClick={() => toggle(section.group, o.value)}
                  >
                    {o.prefix}
                    <span>{o.label}</span>
                  </FilterChip>
                )
              })}
            </div>
          </section>
        )
      })}
    </div>
  )

  return (
    <div className="container py-6 md:py-8">
      <script dangerouslySetInnerHTML={{ __html: HOLD_RESULTS }} />
      <div className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight md:text-4xl">{t('title')}</h1>
        <p className="text-muted-foreground md:text-lg">{t('subtitle')}</p>
      </div>

      {/* Search + filters toolbar (sticky under the site header on mobile) */}
      <div className="sticky top-[calc(4rem+env(safe-area-inset-top))] z-30 -mx-8 mt-5 border-b bg-background/95 px-8 py-3 backdrop-blur supports-[backdrop-filter]:bg-background/80 lg:static lg:mx-0 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              inputMode="search"
              enterKeyHint="search"
              placeholder={t('searchPlaceholder')}
              aria-label={t('searchPlaceholder')}
              className="h-11 rounded-full pl-9 pr-9"
              value={filters.search ?? ''}
              onChange={(e) => setFilters((f) => ({ ...f, search: e.target.value || undefined }))}
            />
            {filters.search && (
              <button
                type="button"
                aria-label={tf('clearSearch')}
                onClick={() => setFilters((f) => ({ ...f, search: undefined }))}
                className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-muted"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button
            variant={active ? 'default' : 'outline'}
            className="h-11 shrink-0 rounded-full px-4 lg:hidden"
            onClick={() => setSheetOpen(true)}
          >
            <SlidersHorizontal className="h-4 w-4 sm:mr-2" />
            <span className="sr-only sm:not-sr-only">{tf('title')}</span>
            {active > 0 && (
              <span className="ml-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-primary-foreground px-1.5 text-xs font-semibold text-primary">
                {active}
              </span>
            )}
          </Button>
        </div>

        {/* Quick type chips — mobile/tablet */}
        {types && (
          <div className="-mx-8 mt-3 flex gap-2 overflow-x-auto px-8 pb-0.5 [scrollbar-width:none] lg:hidden [&::-webkit-scrollbar]:hidden">
            {types.options.map((o) => {
              const isOn = !!filters.type?.includes(o.value)
              return (
                <FilterChip key={o.value} selected={isOn} disabled={!isOn && !typeCounts[o.value]} onClick={() => toggle('type', o.value)}>
                  {o.prefix}
                  {o.label}
                </FilterChip>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[300px_1fr]">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block">
          <div className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border bg-card p-5 [scrollbar-width:thin]">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="flex items-center gap-2 font-semibold">
                <SlidersHorizontal className="h-4 w-4" />
                {tf('title')}
              </h2>
              {active > 0 && (
                <Button variant="ghost" size="sm" className="h-8 px-2 text-muted-foreground" onClick={clearAll}>
                  {tf('clearAll')}
                </Button>
              )}
            </div>
            {panel}
          </div>
        </aside>

        {/* Results */}
        <div className="events-results min-w-0 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="sr-only">{t('title')}</h2>
              <p className="text-sm font-medium" aria-live="polite">{t('results', { count: results.length })}</p>
            </div>
            <div className="flex items-center gap-2">
              <Select value={sort} onValueChange={(v) => isEventSort(v) && setSort(v)}>
                <SelectTrigger className="h-10 w-[170px] sm:w-[200px]" aria-label={t('sort.label')}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {EVENT_SORTS.map((s) => (
                    <SelectItem key={s} value={s}>{t(`sort.${s}`)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex items-center gap-1 rounded-lg border p-1">
                {([
                  ['grid', LayoutGrid, tView('grid')],
                  ['list', List, tView('list')],
                  ['map', MapIcon, tView('map')],
                ] as const).map(([mode, Icon, label]) => (
                  <Button
                    key={mode}
                    variant={viewMode === mode ? 'secondary' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode(mode)}
                    className="h-8 w-8 p-0"
                    title={label}
                    aria-label={label}
                    aria-pressed={viewMode === mode}
                  >
                    <Icon className="h-4 w-4" />
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Active filters */}
          {pills.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              {pills.map((p) => (
                <button
                  key={`${p.group}:${p.value}`}
                  type="button"
                  onClick={() => toggle(p.group, p.value)}
                  aria-label={`${tf('remove')}: ${p.label}`}
                  className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium hover:bg-muted/70"
                >
                  {p.prefix}
                  {p.label}
                  <X className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              ))}
              <button
                type="button"
                onClick={clearAll}
                className="min-h-8 px-1 text-xs font-medium text-primary underline-offset-4 dark:text-brand-400 hover:underline"
              >
                {tf('clearAll')}
              </button>
            </div>
          )}

          <div className={cn('space-y-6 transition-opacity', deferred !== filters && 'opacity-60')}>
            {results.length > 0 ? (
              <>
                {viewMode === 'map' && <EventsMap events={results} locale={locale} />}
                <div className={viewMode === 'list' ? 'flex flex-col gap-6' : 'grid gap-6 sm:grid-cols-2 xl:grid-cols-3'}>
                  {results.map((event) => (
                    <EventCard key={event.id} event={event} locale={locale} variant={viewMode === 'list' ? 'list' : 'grid'} />
                  ))}
                </div>
              </>
            ) : (
              <div className="rounded-2xl border border-dashed px-6 py-14 text-center">
                <p className="font-medium">{t('noResults')}</p>
                <p className="mt-1 text-sm text-muted-foreground">{t('noResultsHint')}</p>
                <Button variant="outline" className="mt-4 rounded-full" onClick={clearAll}>{tf('clearAll')}</Button>
              </div>
            )}
          </div>
          <p className="pt-2 text-xs text-muted-foreground">{t('disclaimer')}</p>
        </div>
      </div>

      {/* Mobile/tablet filters: bottom sheet */}
      <Sheet open={sheetOpen} onOpenChange={setSheetOpen}>
        <SheetContent
          side="bottom"
          className="flex h-[88dvh] flex-col gap-0 rounded-t-3xl p-0 lg:hidden [&>button:last-child]:hidden"
        >
          <div className="mx-auto mt-2.5 h-1.5 w-10 shrink-0 rounded-full bg-muted-foreground/30" aria-hidden />
          <div className="flex shrink-0 items-center justify-between border-b px-5 pb-3 pt-2">
            <div>
              <SheetTitle>{tf('title')}</SheetTitle>
              <SheetDescription className="text-xs">{t('sheetHint')}</SheetDescription>
            </div>
            <button
              type="button"
              onClick={() => setSheetOpen(false)}
              aria-label={tf('close')}
              className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-muted"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto overscroll-contain px-5 py-5">{panel}</div>
          <div className="flex shrink-0 gap-3 border-t bg-background px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <Button variant="ghost" className="h-12 rounded-full px-5" onClick={clearAll} disabled={!active}>
              {tf('clearAll')}
            </Button>
            <Button className="h-12 flex-1 rounded-full text-base" onClick={() => setSheetOpen(false)}>
              {t('showResults', { count: filterEvents(events, filters).length })}
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  )
}
