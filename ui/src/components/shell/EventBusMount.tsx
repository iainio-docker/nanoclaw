'use client'

import { useNanoclawEvents } from '@/hooks/useNanoclawEvents'

/** Mounts the SSE/mock event bus. Renders nothing — side-effects only. */
export function EventBusMount() {
  useNanoclawEvents()
  return null
}
