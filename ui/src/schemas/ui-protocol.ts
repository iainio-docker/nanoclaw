import { z } from 'zod'

// ── Component registry ──────────────────────────────────────────────────────

export const ComponentId = z.enum([
  'AgentGrid',
  'AgentTile',
  'StatCard',
  'ActivityFeed',
  'TaskList',
  'TaskDetail',
  'ProgressBar',
  'BuildTimeline',
  'LogViewer',
  'WizardStep',
  'ConfigForm',
  'SuggestionPanel',
  'SuggestionCard',
  'Toast',
  'DiffView',
  'ErrorCard',
])

export type ComponentId = z.infer<typeof ComponentId>

// ── UI blocks & patches ─────────────────────────────────────────────────────

export const UIBlock = z.object({
  regionId: z.string(),
  component: ComponentId,
  props: z.record(z.string(), z.unknown()),
  animate: z.enum(['entrance', 'pulse', 'none']).default('entrance'),
})

export type UIBlock = z.infer<typeof UIBlock>

export const UIPatch = z.discriminatedUnion('op', [
  z.object({ op: z.literal('replace'), regionId: z.string(), block: UIBlock }),
  z.object({ op: z.literal('append'), regionId: z.string(), block: UIBlock }),
  z.object({ op: z.literal('remove'), regionId: z.string() }),
  z.object({
    op: z.literal('toast'),
    message: z.string(),
    variant: z.enum(['info', 'success', 'error', 'warning']),
  }),
])

export type UIPatch = z.infer<typeof UIPatch>

// ── Intent / pattern ────────────────────────────────────────────────────────

export const PatternSelection = z.object({
  patternId: z.string(),
  params: z.record(z.string(), z.unknown()),
})

export type PatternSelection = z.infer<typeof PatternSelection>

export const IntentResult = z.object({
  intent: z.enum([
    'show-agents',
    'show-tasks',
    'run-setup',
    'show-builds',
    'chat',
    'suggestions',
    'unknown',
  ]),
  pattern: PatternSelection.optional(),
  responseText: z.string().optional(),
  patches: z.array(UIPatch).optional(),
})

export type IntentResult = z.infer<typeof IntentResult>

// ── Nanoclaw lifecycle events ───────────────────────────────────────────────

export const NanoclawEvent = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('container:spawned'),
    group: z.string(),
    containerName: z.string(),
  }),
  z.object({
    type: z.literal('container:output'),
    group: z.string(),
    chunk: z.string(),
    sessionId: z.string().optional(),
  }),
  z.object({
    type: z.literal('container:complete'),
    group: z.string(),
    status: z.enum(['success', 'error']),
    durationMs: z.number(),
  }),
  z.object({
    type: z.literal('task:triggered'),
    taskId: z.string(),
    group: z.string(),
  }),
  z.object({
    type: z.literal('task:completed'),
    taskId: z.string(),
    result: z.string(),
  }),
  z.object({
    type: z.literal('session:reset'),
    group: z.string(),
    reason: z.string(),
  }),
  z.object({
    type: z.literal('message:new'),
    group: z.string(),
    from: z.string(),
    preview: z.string(),
  }),
])

export type NanoclawEvent = z.infer<typeof NanoclawEvent>
