'use client'

import { create } from 'zustand'
import type { UIBlock, UIPatch } from '@/schemas/ui-protocol'

// ── Domain types ────────────────────────────────────────────────────────────

export interface AgentState {
  folder: string
  name: string
  isMain: boolean
  status: 'idle' | 'running' | 'error'
  lastActivity?: string
  lastContainer?: string
}

export interface ContainerState {
  group: string
  containerName: string
  startedAt: number
  status: 'running' | 'complete' | 'error'
  durationMs?: number
}

export interface ChatMessage {
  id: string
  role: 'user' | 'assistant'
  content: string
  streaming?: boolean
  timestamp: number
}

export interface ScheduledTask {
  id: string
  group: string
  prompt: string
  schedule_type: string
  schedule_value: string
  status: string
  next_run?: string
}

export interface Suggestion {
  id: string
  type: 'cost-routing' | 'caching' | 'reliability' | 'automation' | 'ux' | 'guardrail'
  title: string
  why: string
  action?: { label: string; patternId?: string }
  urgency: 1 | 2 | 3 | 4 | 5
  impact: 1 | 2 | 3 | 4 | 5
  score: number
  dismissedUntil?: number
}

export interface ActivityItem {
  id: string
  type: string
  group: string
  summary: string
  timestamp: number
}

// ── Store ───────────────────────────────────────────────────────────────────

interface UIStore {
  // Data
  agents: Record<string, AgentState>
  tasks: ScheduledTask[]
  chatMessages: ChatMessage[]
  uiRegions: Record<string, UIBlock>
  suggestions: Suggestion[]
  activity: ActivityItem[]
  toasts: Array<{ id: string; message: string; variant: 'info' | 'success' | 'error' | 'warning' }>
  streamingContent: string

  // Actions
  applyPatch: (patch: UIPatch) => void
  upsertAgent: (folder: string, state: Partial<AgentState>) => void
  setTasks: (tasks: ScheduledTask[]) => void
  addChatMessage: (msg: ChatMessage) => void
  appendStreamToken: (token: string) => void
  finalizeStream: (messageId: string) => void
  addSuggestion: (s: Suggestion) => void
  dismissSuggestion: (id: string) => void
  addActivity: (item: ActivityItem) => void
  dismissToast: (id: string) => void
  seedFromState: (state: BridgeState) => void
}

export interface BridgeState {
  groupCount: number
  activeSessionCount: number
  taskCount: number
  groups: Array<{ folder: string; name: string; isMain: boolean; hasSession: boolean }>
  tasks: ScheduledTask[]
  recentActivity: Array<{ name: string; chatJid: string }>
}

export const useUIStore = create<UIStore>((set, get) => ({
  agents: {},
  tasks: [],
  chatMessages: [],
  uiRegions: {},
  suggestions: [],
  activity: [],
  toasts: [],
  streamingContent: '',

  applyPatch(patch) {
    set((state) => {
      switch (patch.op) {
        case 'replace':
          return { uiRegions: { ...state.uiRegions, [patch.regionId]: patch.block } }
        case 'append':
          return { uiRegions: { ...state.uiRegions, [patch.regionId]: patch.block } }
        case 'remove': {
          const next = { ...state.uiRegions }
          delete next[patch.regionId]
          return { uiRegions: next }
        }
        case 'toast': {
          const id = `toast-${Date.now()}`
          const toast = { id, message: patch.message, variant: patch.variant }
          setTimeout(() => get().dismissToast(id), 5000)
          return { toasts: [...state.toasts, toast] }
        }
      }
    })
  },

  upsertAgent(folder, update) {
    set((state) => ({
      agents: {
        ...state.agents,
        [folder]: { ...state.agents[folder], ...update } as AgentState,
      },
    }))
  },

  setTasks(tasks) {
    set({ tasks })
  },

  addChatMessage(msg) {
    set((state) => ({ chatMessages: [...state.chatMessages, msg] }))
  },

  appendStreamToken(token) {
    set((state) => ({ streamingContent: state.streamingContent + token }))
  },

  finalizeStream(messageId) {
    set((state) => {
      const content = state.streamingContent
      return {
        streamingContent: '',
        chatMessages: state.chatMessages.map((m) =>
          m.id === messageId ? { ...m, content, streaming: false } : m,
        ),
      }
    })
  },

  addSuggestion(s) {
    set((state) => {
      if (state.suggestions.find((x) => x.id === s.id)) return state
      return { suggestions: [...state.suggestions, s].sort((a, b) => b.score - a.score) }
    })
  },

  dismissSuggestion(id) {
    const until = Date.now() + 24 * 60 * 60 * 1000
    set((state) => ({
      suggestions: state.suggestions.map((s) =>
        s.id === id ? { ...s, dismissedUntil: until } : s,
      ),
    }))
    // Persist to localStorage
    try {
      const dismissed = JSON.parse(localStorage.getItem('nc-dismissed') ?? '{}')
      dismissed[id] = until
      localStorage.setItem('nc-dismissed', JSON.stringify(dismissed))
    } catch { /* ignore */ }
  },

  addActivity(item) {
    set((state) => ({
      activity: [item, ...state.activity].slice(0, 50),
    }))
  },

  dismissToast(id) {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }))
  },

  seedFromState(state: BridgeState) {
    const agents: Record<string, AgentState> = {}
    for (const g of state.groups) {
      agents[g.folder] = {
        folder: g.folder,
        name: g.name,
        isMain: g.isMain,
        status: 'idle',
      }
    }
    set({ agents, tasks: state.tasks })
  },
}))
