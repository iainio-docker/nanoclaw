import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { classifyIntent } from '@/lib/intent'
import { PATTERN_REGISTRY } from '@/patterns/registry'
import type { UIPatch } from '@/schemas/ui-protocol'
import { estimateCost } from '@/lib/telemetry'

const client = new Anthropic()

export async function POST(req: NextRequest) {
  let body: { message?: string; uiStateSummary?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 })
  }

  const message = body.message?.trim()
  if (!message) {
    return NextResponse.json({ error: 'message is required' }, { status: 400 })
  }

  // Fetch system state from bridge for context
  let systemState = ''
  try {
    const stateRes = await fetch('http://localhost:3002/state', { cache: 'no-store' })
    if (stateRes.ok) {
      const s = await stateRes.json() as Record<string, unknown>
      systemState = JSON.stringify(s).slice(0, 300)
    }
  } catch { /* bridge not running — proceed without state */ }

  // Classify intent with Haiku
  const intent = await classifyIntent(message, systemState)

  // If pattern matched, return pattern info + default patches
  if (intent.pattern) {
    const pattern = PATTERN_REGISTRY[intent.pattern.patternId]
    const patches: UIPatch[] = pattern?.defaultRegions ?? []
    const responseText = intent.responseText ?? `Showing ${intent.pattern.patternId.replace('-', ' ')}…`
    return NextResponse.json({ response: responseText, patches, intent: intent.intent })
  }

  // For chat intent, call Sonnet for a full answer
  if (intent.intent === 'chat' || intent.intent === 'unknown') {
    const response = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 512,
      system: `You are NanoClaw, a personal AI assistant. Answer concisely based on the system state.
System state: ${systemState}`,
      messages: [{ role: 'user', content: message }],
    })
    const text = response.content[0].type === 'text' ? response.content[0].text : ''
    const cost = estimateCost('sonnet', response.usage.input_tokens, response.usage.output_tokens)
    console.info(
      `[telemetry] intent=${intent.intent} model=sonnet ` +
      `in=${response.usage.input_tokens} out=${response.usage.output_tokens} cost=$${cost.toFixed(6)}`,
    )
    return NextResponse.json({ response: text, intent: intent.intent })
  }

  return NextResponse.json({
    response: intent.responseText ?? 'Done.',
    intent: intent.intent,
  })
}
