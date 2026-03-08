export interface ChatRequestBody {
  message: string
  uiStateSummary?: string
}

/**
 * Streams chat response tokens from the bridge.
 * Yields each text token as a string; the bridge responds with newline-delimited JSON.
 */
export async function* streamChat(body: ChatRequestBody): AsyncGenerator<string> {
  const res = await fetch('/bridge/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })

  if (!res.ok) {
    throw new Error(`Bridge error: ${res.status} ${res.statusText}`)
  }

  // Bridge returns JSON: { response: string }
  const data = await res.json() as { response?: string; error?: string }
  if (data.error) throw new Error(data.error)
  if (data.response) yield data.response
}

export async function fetchBridgeState(): Promise<unknown> {
  const res = await fetch('/bridge/state')
  if (!res.ok) throw new Error(`State fetch failed: ${res.status}`)
  return res.json()
}
