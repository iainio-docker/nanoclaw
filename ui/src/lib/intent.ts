import Anthropic from '@anthropic-ai/sdk'
import { z } from 'zod'
import { IntentResult } from '@/schemas/ui-protocol'
import { PATTERN_REGISTRY } from '@/patterns/registry'

const client = new Anthropic()

// LRU cache — 100 entries keyed by normalized input
const intentCache = new Map<string, { result: z.infer<typeof IntentResult>; ts: number }>()
const CACHE_MAX = 100
const CACHE_TTL_MS = 60_000

function cacheKey(msg: string) {
  return msg.toLowerCase().trim().replace(/\s+/g, ' ').slice(0, 120)
}

const PATTERN_LIST = Object.values(PATTERN_REGISTRY)
  .map((p) => `- ${p.id}: ${p.description}`)
  .join('\n')

const INTENT_SYSTEM_PROMPT = `You are a UI intent classifier for NanoClaw, a personal AI assistant dashboard.

Given a user message and system state, classify the intent and optionally select a UI pattern.

Available patterns:
${PATTERN_LIST}

Respond ONLY with valid JSON matching this schema:
{
  "intent": "show-agents" | "show-tasks" | "run-setup" | "show-builds" | "chat" | "suggestions" | "unknown",
  "pattern": { "patternId": string, "params": {} } | null,
  "responseText": string | null
}

Rules:
- Use "show-agents" + pattern "agents-dashboard" for agent/group status queries
- Use "show-tasks" + pattern "task-list" for task/schedule queries
- Use "run-setup" + pattern "setup-wizard" for setup/config requests
- Use "show-builds" + pattern "build-drill-down" for container/build queries
- Use "suggestions" + pattern "suggestions" when asked about improvements
- Use "chat" (no pattern) for conversational queries that need real answers
- Use "unknown" only if truly ambiguous
- Keep responseText to ≤ 2 sentences if provided, null otherwise`

function extractJson(text: string): string {
  const match = text.match(/\{[\s\S]*\}/)
  if (!match) throw new Error('No JSON in response')
  return match[0]
}

export async function classifyIntent(
  message: string,
  systemState: string,
): Promise<z.infer<typeof IntentResult>> {
  const key = cacheKey(message)

  // Check cache
  const cached = intentCache.get(key)
  if (cached && Date.now() - cached.ts < CACHE_TTL_MS) {
    return cached.result
  }

  const response = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 150,
    system: INTENT_SYSTEM_PROMPT,
    messages: [
      {
        role: 'user',
        content: `System state: ${systemState.slice(0, 300)}\nUser: ${message}`,
      },
    ],
  })

  const text = response.content[0].type === 'text' ? response.content[0].text : '{}'
  const parsed = IntentResult.safeParse(JSON.parse(extractJson(text)))

  const result = parsed.success
    ? parsed.data
    : { intent: 'chat' as const, pattern: undefined, responseText: undefined }

  // Store in LRU cache (evict oldest if full)
  if (intentCache.size >= CACHE_MAX) {
    intentCache.delete(intentCache.keys().next().value!)
  }
  intentCache.set(key, { result, ts: Date.now() })

  return result
}
