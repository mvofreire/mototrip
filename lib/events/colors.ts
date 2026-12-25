import type { EventType } from './event'

/** Colour of each event type: banner, chips, map pins and share image */
export const EVENT_COLOR: Record<EventType, string> = {
  rally: '#F5293D',
  touring: '#3B82F6',
  offroad: '#D97706',
  competition: '#8B5CF6',
  show: '#EC4899',
  anniversary: '#14B8A6',
  meetup: '#84CC16',
}
