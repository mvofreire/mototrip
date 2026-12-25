'use client'

import { memo } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { CalendarDays, MapPin, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { EventCover } from '@/components/features/events/event-cover'
import { EVENT_COLOR } from '@/lib/events/colors'
import { eventPath, placeLabel, type EventCardData } from '@/lib/events/event'
import { cn } from '@/lib/utils'

/** Memoized: the listing re-renders on every filter tap, its cards rarely change */
export const EventCard = memo(function EventCard({
  event,
  locale,
  variant = 'grid',
}: {
  event: EventCardData
  locale: string
  variant?: 'grid' | 'list'
}) {
  const t = useTranslations('events')
  const list = variant === 'list'

  return (
    <Link href={eventPath(locale, event)} className="block h-full">
      <Card className={cn('group flex h-full flex-col overflow-hidden transition-all hover:shadow-lg', list && 'md:flex-row')}>
        <div className={cn('relative aspect-[16/9] shrink-0 overflow-hidden', list && 'md:aspect-auto md:min-h-48 md:w-72')}>
          <EventCover event={event} noDateLabel={t('noDate')} />
        </div>
        <div className={cn('flex flex-1 flex-col gap-3 p-4', list && 'md:p-6')}>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="gap-1.5">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: EVENT_COLOR[event.type] }} aria-hidden />
              {t(`types.${event.type}`)}
            </Badge>
            {/* "No day yet" is already on the banner */}
            {event.date_status === 'announced' && (
              <Badge variant="outline" className="font-medium text-muted-foreground">{t('dateStatus.announced')}</Badge>
            )}
          </div>
          <h3 className="line-clamp-2 text-lg font-semibold leading-tight transition-colors group-hover:text-primary">{event.title}</h3>
          {list && event.description && <p className="line-clamp-2 text-sm text-muted-foreground">{event.description}</p>}
          <div className="mt-auto space-y-1.5 text-sm text-muted-foreground">
            <p className="flex items-center gap-1.5">
              <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {event.dateLabel ?? t('noDate')}
            </p>
            <p className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 shrink-0" aria-hidden />
              {placeLabel(event)}
            </p>
            {list && event.organizer && (
              <p className="flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 shrink-0" aria-hidden />
                {event.organizer}
              </p>
            )}
          </div>
        </div>
      </Card>
    </Link>
  )
})
