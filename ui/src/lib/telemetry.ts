/** Client-side token cost tracker (session total only). Shown in dev mode overlay. */

interface TokenEvent {
  model: 'haiku' | 'sonnet'
  inputTokens: number
  outputTokens: number
  intent: string
  ts: number
}

const events: TokenEvent[] = []

// Rough cost estimates (USD per 1M tokens) as of March 2025
const COST_PER_MTK = {
  haiku: { input: 0.25, output: 1.25 },
  sonnet: { input: 3.0, output: 15.0 },
}

export function estimateCost(model: 'haiku' | 'sonnet', inputTokens: number, outputTokens: number): number {
  const rates = COST_PER_MTK[model]
  return (inputTokens * rates.input + outputTokens * rates.output) / 1_000_000
}

export function trackTokenUsage(event: Omit<TokenEvent, 'ts'>) {
  events.push({ ...event, ts: Date.now() })

  if (process.env.NODE_ENV === 'development') {
    const cost = estimateCost(event.model, event.inputTokens, event.outputTokens)
    console.debug(
      `[NanoClaw telemetry] intent=${event.intent} model=${event.model} ` +
      `in=${event.inputTokens} out=${event.outputTokens} cost=$${cost.toFixed(6)}`,
    )
  }
}

export function getSessionStats() {
  let totalCost = 0
  let totalInputTokens = 0
  let totalOutputTokens = 0

  for (const e of events) {
    totalCost += estimateCost(e.model, e.inputTokens, e.outputTokens)
    totalInputTokens += e.inputTokens
    totalOutputTokens += e.outputTokens
  }

  return {
    interactions: events.length,
    totalInputTokens,
    totalOutputTokens,
    totalCostUsd: totalCost,
    events: events.slice(-10),
  }
}
