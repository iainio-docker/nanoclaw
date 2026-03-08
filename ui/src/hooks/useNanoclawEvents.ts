'use client'

import { useEffect } from 'react'
import { NanoclawEvent } from '@/schemas/ui-protocol'
import { useUIStore } from '@/store/ui-store'
import { startMockEventStream } from '@/lib/mock-events'
import type { MockNanoclawEvent } from '@/lib/mock-events'

function applyEvent(event: NanoclawEvent | MockNanoclawEvent) {
  const store = useUIStore.getState()

  switch (event.type) {
    case 'container:spawned':
      store.upsertAgent(event.group, { status: 'running', lastContainer: event.containerName })
      store.addActivity({
        id: `spawned-${Date.now()}`,
        type: 'container:spawned',
        group: event.group,
        summary: `Container started: ${event.containerName}`,
        timestamp: Date.now(),
      })
      break

    case 'container:output':
      // Output logged to activity feed; streaming tokens handled by chat dock
      break

    case 'container:complete':
      store.upsertAgent(event.group, {
        status: event.status === 'success' ? 'idle' : 'error',
      })
      store.addActivity({
        id: `complete-${Date.now()}`,
        type: 'container:complete',
        group: event.group,
        summary: `Agent finished (${event.status}) in ${(event.durationMs / 1000).toFixed(1)}s`,
        timestamp: Date.now(),
      })
      break

    case 'task:triggered':
      store.addActivity({
        id: `task-${Date.now()}`,
        type: 'task:triggered',
        group: event.group,
        summary: `Task triggered: ${event.taskId}`,
        timestamp: Date.now(),
      })
      break

    case 'task:completed':
      store.addActivity({
        id: `taskdone-${Date.now()}`,
        type: 'task:completed',
        group: event.taskId,
        summary: `Task done: ${event.result.slice(0, 80)}`,
        timestamp: Date.now(),
      })
      break

    case 'message:new':
      store.upsertAgent(event.group, { lastActivity: new Date().toISOString() })
      store.applyPatch({
        op: 'toast',
        message: `New message in ${event.group}: ${event.preview.slice(0, 60)}`,
        variant: 'info',
      })
      break

    case 'session:reset':
      store.upsertAgent(event.group, { status: 'idle' })
      break
  }
}

export function useNanoclawEvents() {
  useEffect(() => {
    // Check for mock mode
    const isMock =
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('mock') === '1'

    if (isMock) {
      const stop = startMockEventStream(applyEvent)
      return stop
    }

    // Real SSE connection via Next.js rewrite proxy
    const es = new EventSource('/bridge/events')

    es.onmessage = (e: MessageEvent) => {
      try {
        const parsed = NanoclawEvent.safeParse(JSON.parse(e.data))
        if (parsed.success) {
          applyEvent(parsed.data)
        }
      } catch { /* ignore malformed events */ }
    }

    es.onerror = () => {
      // Browser auto-reconnects EventSource; no action needed
    }

    return () => es.close()
  }, [])
}
