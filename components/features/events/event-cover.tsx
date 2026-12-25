import Image from 'next/image'
import { CalendarClock } from 'lucide-react'
import type { EventCardData, EventType } from '@/lib/events/event'
import { cn } from '@/lib/utils'

export const EVENT_COLOR: Record<EventType, string> = {
  rally: '#F5293D',
  touring: '#3B82F6',
  offroad: '#D97706',
  competition: '#8B5CF6',
  show: '#EC4899',
  anniversary: '#14B8A6',
  meetup: '#84CC16',
}

/**
 * Event banner. Clubs' posters are only used with permission (image_url), so
 * by default the banner is ours: the date over a winding road in the colour
 * of the event type.
 */
export function EventCover({
  event,
  noDateLabel,
  sizes = '(min-width: 1280px) 400px, (min-width: 640px) 50vw, 100vw',
  className,
}: {
  event: Pick<EventCardData, 'title' | 'type' | 'day' | 'month' | 'year' | 'image_url'>
  noDateLabel: string
  sizes?: string
  className?: string
}) {
  const color = EVENT_COLOR[event.type]
  return (
    <div className={cn('absolute inset-0 overflow-hidden bg-[#0d0f14] text-white', className)}>
      {event.image_url ? (
        <Image src={event.image_url} alt={event.title} fill sizes={sizes} className="object-cover" />
      ) : (
        <>
          <svg viewBox="0 0 400 225" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" aria-hidden>
            <g fill="none" stroke="#fff" strokeOpacity=".07" strokeWidth="1.5">
              <path d="M-10 60C70 10 150 80 230 40S360 0 420 40" />
              <path d="M-10 90C70 40 150 110 230 70S360 30 420 70" />
              <path d="M-10 120C70 70 150 140 230 100S360 60 420 100" />
              <path d="M-10 150C70 100 150 170 230 130S360 90 420 130" />
            </g>
            <path d="M170 240C230 200 390 205 350 165S220 130 275 98s110-20 90-60-60-40-50-70" fill="none" stroke={color} strokeWidth="16" strokeLinecap="round" />
            <path d="M170 240C230 200 390 205 350 165S220 130 275 98s110-20 90-60-60-40-50-70" fill="none" stroke="#fff" strokeOpacity=".85" strokeWidth="1.5" strokeDasharray="9 9" />
          </svg>
          <div className="absolute bottom-4 left-5 font-display font-extrabold uppercase leading-none">
            {event.day ? (
              <>
                <span className="block text-7xl tabular-nums">{event.day}</span>
                <span className="mt-1 block text-2xl">{event.month} {event.year}</span>
              </>
            ) : (
              <>
                <CalendarClock className="mb-2 h-9 w-9" style={{ color }} aria-hidden />
                <span className="block max-w-[9rem] text-2xl">{noDateLabel}</span>
              </>
            )}
          </div>
        </>
      )}
    </div>
  )
}
