'use client'

import { useEffect, useRef, useState } from 'react'
import { Map } from '@/components/features/maps/map'

/** The map script and tiles only load when the map is about to be seen */
export function EventLocationMap({ position, title }: { position: { lat: number; lng: number }; title: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || visible) return
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true)
      return
    }
    const observer = new IntersectionObserver(([entry]) => entry.isIntersecting && setVisible(true), { rootMargin: '200px' })
    observer.observe(el)
    return () => observer.disconnect()
  }, [visible])

  return (
    <div ref={ref} className="h-full w-full bg-muted">
      {visible && (
        <Map center={position} zoom={11} fitBounds={false} markers={[{ id: 'event', position, title, variant: 'logo', size: 34 }]} />
      )}
    </div>
  )
}
