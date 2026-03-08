import type { UIPatch } from '@/schemas/ui-protocol'
import type { BridgeState } from '@/store/ui-store'

export interface ChatRequestBody {
  message: string
  uiStateSummary?: string
}

export interface ChatResponse {
  response: string
  intent?: string
  patches?: UIPatch[]
}

/**
 * Sends a chat message and returns the full response.
 * The Next.js API route handles intent classification + Sonnet/Haiku routing.
 */
export async function sendChat(body: ChatRequestBody): Promise<ChatResponse> {
  const res = await fetch('/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  if (!res.ok) throw new Error(`Chat error: ${res.status} ${res.statusText}`)
  return res.json() as Promise<ChatResponse>
}

/**
 * Generator wrapper for streaming UX — yields response as a single chunk
 * once the API responds. (True SSE streaming can be layered on later.)
 */
export async function* streamChat(body: ChatRequestBody): AsyncGenerator<string> {
  const data = await sendChat(body)
  if (data.response) yield data.response
}

export async function fetchBridgeState(): Promise<BridgeState | null> {
  try {
    const res = await fetch('/bridge/state', { cache: 'no-store' })
    if (!res.ok) return null
    return res.json() as Promise<BridgeState>
  } catch {
    return null
  }
}
