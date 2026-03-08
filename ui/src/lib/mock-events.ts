import type { z } from 'zod'

// Inline minimal type to avoid circular dep before schemas exist
export type MockNanoclawEvent =
  | { type: 'container:spawned'; group: string; containerName: string }
  | { type: 'container:output'; group: string; chunk: string; sessionId?: string }
  | { type: 'container:complete'; group: string; status: 'success' | 'error'; durationMs: number }
  | { type: 'task:triggered'; taskId: string; group: string }
  | { type: 'task:completed'; taskId: string; result: string }
  | { type: 'session:reset'; group: string; reason: string }
  | { type: 'message:new'; group: string; from: string; preview: string }

const MOCK_GROUPS = ['whatsapp_main', 'telegram_personal']
const MOCK_TASKS = ['task_001', 'task_002']
const OUTPUT_CHUNKS = [
  'Checking your calendar… ',
  'Found 3 events today. ',
  'Your next meeting is at 2pm. ',
  'Anything else I can help with?',
]

function pick<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

/**
 * Fires a realistic sequence of NanoClaw lifecycle events every ~2s.
 * Only active when ?mock=1 is in the URL — no production impact.
 */
export function startMockEventStream(onEvent: (e: MockNanoclawEvent) => void): () => void {
  let step = 0
  let chunkIdx = 0
  const group = pick(MOCK_GROUPS)
  const containerName = `nanoclaw-${group}-mock`

  const timers: ReturnType<typeof setTimeout>[] = []

  function schedule(fn: () => void, ms: number) {
    const t = setTimeout(fn, ms)
    timers.push(t)
    return t
  }

  function runCycle() {
    step++
    const delay = step * 2000

    // 1. message:new
    schedule(() => {
      onEvent({ type: 'message:new', group, from: '+1234567890', preview: 'Hey, what\'s on my calendar?' })
    }, delay)

    // 2. container:spawned
    schedule(() => {
      onEvent({ type: 'container:spawned', group, containerName })
    }, delay + 500)

    // 3. output chunks
    OUTPUT_CHUNKS.forEach((chunk, i) => {
      schedule(() => {
        onEvent({ type: 'container:output', group, chunk })
        chunkIdx++
      }, delay + 1000 + i * 300)
    })

    // 4. container:complete
    schedule(() => {
      onEvent({ type: 'container:complete', group, status: 'success', durationMs: 3200 })
    }, delay + 2500)

    // 5. occasional task
    if (step % 3 === 0) {
      const taskId = pick(MOCK_TASKS)
      schedule(() => {
        onEvent({ type: 'task:triggered', taskId, group })
      }, delay + 3000)
      schedule(() => {
        onEvent({ type: 'task:completed', taskId, result: 'Daily summary sent.' })
      }, delay + 5000)
    }
  }

  // Run first cycle immediately, then repeat every 12s
  runCycle()
  const interval = setInterval(runCycle, 12000)

  return () => {
    clearInterval(interval)
    timers.forEach(clearTimeout)
  }
}
