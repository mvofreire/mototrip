'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { X } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Map } from '@/components/features/maps/map'
import { EVENT_COLOR } from '@/components/features/events/event-cover'
import { eventPath, placeLabel, type EventCardData } from '@/lib/events/event'

/** One pin per event, at the centre of its town */
export function EventsMap({ events, locale }: { events: EventCardData[]; locale: string }) {
  const t = useTranslations('events')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const markers = useMemo(
    () =>
      events
        .filter((e) => e.position)
        .map((e) => ({
          id: e.id,
          position: e.position!,
          title: e.title,
          color: EVENT_COLOR[e.type],
          html: e.day ?? '?',
          size: 30,
          onClick: () => setSelectedId(e.id),
        })),
    [events],
  )
  const selected = events.find((e) => e.id === selectedId)

  return (
    <Card className="overflow-hidden">
      <div className="h-96">
        <Map center={markers[0]?.position ?? { lat: 42.2, lng: -8 }} zoom={7} markers={markers} fitBounds scrollWheelZoom />
      </div>
      {selected && (
        <div className="flex items-start justify-between gap-4 border-t p-4">
          <div className="space-y-1 text-sm">
            <Link href={eventPath(locale, selected)} className="font-semibold hover:underline">{selected.title}</Link>
            <p className="text-muted-foreground">{selected.dateLabel ?? t('noDate')} · {placeLabel(selected)}</p>
          </div>
          <button type="button" onClick={() => setSelectedId(null)} aria-label={t('close')} className="text-muted-foreground hover:text-foreground">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
    </Card>
  )
}
