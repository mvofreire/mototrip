import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'
import { getTranslations } from 'next-intl/server'
import { EventsService } from '@/lib/services/events.service'
import { placeLabel, toEventCard } from '@/lib/events/event'
import { EVENT_COLOR } from '@/lib/events/colors'

// Share card for an event: same look as the event banner (EventCover)
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = 'MotoTrip'
export const revalidate = 3600

const ROAD = 'M170 240C230 200 390 205 350 165S220 130 275 98s110-20 90-60-60-40-50-70'

export default async function EventOgImage({ params: { locale, slug } }: { params: { locale: string; slug: string } }) {
  const t = await getTranslations({ locale, namespace: 'events' })
  const row = await EventsService.getBySlug(slug).catch(() => null)
  const event = row && toEventCard(row, locale)
  // Brand font; the default one still works if the file can't be read
  const font = await readFile(join(process.cwd(), 'assets/fonts/BarlowCondensed-ExtraBold.ttf')).catch(() => null)
  const color = event ? EVENT_COLOR[event.type] : '#F5293D'

  return new ImageResponse(
    (
      <div style={{ display: 'flex', position: 'relative', width: '100%', height: '100%', background: '#0d0f14', color: '#f5f6f8', fontFamily: 'Barlow' }}>
        <svg width="1200" height="675" viewBox="0 0 400 225" style={{ position: 'absolute', top: 0, left: 0 }}>
          <path d={ROAD} fill="none" stroke={color} strokeWidth="16" />
          <path d={ROAD} fill="none" stroke="#fff" strokeWidth="1.5" strokeDasharray="9 9" />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 720, padding: 64 }}>
          <div style={{ display: 'flex', fontSize: 42, fontWeight: 800, letterSpacing: 2, color }}>MOTOTRIP</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {event && <div style={{ display: 'flex', fontSize: 38, color: '#9ca3af' }}>{t(`types.${event.type}`)}</div>}
            <div style={{ display: 'flex', fontSize: event && event.title.length > 30 ? 78 : 96, fontWeight: 800, lineHeight: 1, textTransform: 'uppercase' }}>
              {event?.title ?? 'MotoTrip'}
            </div>
          </div>
          {event && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 44, color: '#d1d5db' }}>
              <div style={{ display: 'flex' }}>{event.dateLabel ?? t('noDate')}</div>
              <div style={{ display: 'flex' }}>{placeLabel(event)}</div>
            </div>
          )}
        </div>
      </div>
    ),
    { ...size, fonts: font ? [{ name: 'Barlow', data: font, weight: 800, style: 'normal' }] : undefined },
  )
}
