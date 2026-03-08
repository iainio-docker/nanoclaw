import { z } from 'zod'
import type { UIPatch } from '@/schemas/ui-protocol'

export interface Pattern {
  id: string
  description: string
  inputSchema: z.ZodType
  systemPrompt: string
  defaultRegions: UIPatch[]
}

export const PATTERN_REGISTRY: Record<string, Pattern> = {
  'agents-dashboard': {
    id: 'agents-dashboard',
    description: 'Overview of all agent groups with status tiles and recent activity',
    inputSchema: z.object({ groupFolders: z.array(z.string()).optional() }),
    systemPrompt:
      'Render agent status overview. Groups: {{groups}}. Emit UIPatch[] for regions: main (AgentGrid), stats (StatCard×3), activity (ActivityFeed).',
    defaultRegions: [
      {
        op: 'replace',
        regionId: 'main',
        block: {
          regionId: 'main',
          component: 'AgentGrid',
          props: {},
          animate: 'entrance',
        },
      },
      {
        op: 'replace',
        regionId: 'activity',
        block: {
          regionId: 'activity',
          component: 'ActivityFeed',
          props: {},
          animate: 'entrance',
        },
      },
    ],
  },

  'task-list': {
    id: 'task-list',
    description: 'List of scheduled tasks with detail drawer',
    inputSchema: z.object({ groupFolder: z.string().optional() }),
    systemPrompt:
      'Render task list. Tasks: {{tasks}}. Emit UIPatch[] for regions: main (TaskList), detail (TaskDetail).',
    defaultRegions: [
      {
        op: 'replace',
        regionId: 'main',
        block: {
          regionId: 'main',
          component: 'TaskList',
          props: {},
          animate: 'entrance',
        },
      },
    ],
  },

  'setup-wizard': {
    id: 'setup-wizard',
    description: 'Multi-step setup/config wizard',
    inputSchema: z.object({
      step: z.number().default(0),
      config: z.record(z.string(), z.unknown()).optional(),
    }),
    systemPrompt:
      'Render setup wizard. Current step: {{step}}. Emit UIPatch[] for: main (WizardStep), progress (ProgressBar).',
    defaultRegions: [
      {
        op: 'replace',
        regionId: 'main',
        block: {
          regionId: 'main',
          component: 'WizardStep',
          props: { step: 0, totalSteps: 3, title: 'NanoClaw Setup' },
          animate: 'entrance',
        },
      },
    ],
  },

  'build-drill-down': {
    id: 'build-drill-down',
    description: 'Container build/run details with logs and timeline',
    inputSchema: z.object({
      group: z.string(),
      containerName: z.string().optional(),
    }),
    systemPrompt:
      'Render build detail. Group: {{group}}. Emit UIPatch[] for: timeline (BuildTimeline), logs (LogViewer), stats (StatCard×2).',
    defaultRegions: [
      {
        op: 'replace',
        regionId: 'timeline',
        block: {
          regionId: 'timeline',
          component: 'BuildTimeline',
          props: { group: '{{group}}', events: [] },
          animate: 'entrance',
        },
      },
      {
        op: 'replace',
        regionId: 'logs',
        block: {
          regionId: 'logs',
          component: 'LogViewer',
          props: { lines: [], title: 'Container Logs' },
          animate: 'entrance',
        },
      },
    ],
  },

  suggestions: {
    id: 'suggestions',
    description: 'Show improvement suggestions panel',
    inputSchema: z.object({}),
    systemPrompt: 'Render suggestions panel.',
    defaultRegions: [
      {
        op: 'replace',
        regionId: 'suggestions',
        block: {
          regionId: 'suggestions',
          component: 'SuggestionPanel',
          props: {},
          animate: 'entrance',
        },
      },
    ],
  },
}
