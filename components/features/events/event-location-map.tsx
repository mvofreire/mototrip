'use client'

import { Map } from '@/components/features/maps/map'

export function EventLocationMap({ position, title }: { position: { lat: number; lng: number }; title: string }) {
  return <Map center={position} zoom={11} fitBounds={false} markers={[{ id: 'event', position, title, variant: 'logo', size: 34 }]} />
}
