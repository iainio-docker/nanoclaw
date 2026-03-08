import type { Suggestion } from '@/store/ui-store'

/** 5 hardcoded seed suggestions for MVP. LLM-powered generation in M4+. */
export const SEED_SUGGESTIONS: Suggestion[] = [
  {
    id: 'sug-cost-routing',
    type: 'cost-routing',
    title: 'Route summarization tasks to Haiku',
    why: 'Save ~60% on token cost for lightweight tasks',
    action: { label: 'Learn how', patternId: 'setup-wizard' },
    urgency: 3,
    impact: 4,
    score: 12,
  },
  {
    id: 'sug-caching',
    type: 'caching',
    title: 'Enable session caching',
    why: 'Groups resetting daily are paying extra context costs',
    action: { label: 'View sessions', patternId: 'agents-dashboard' },
    urgency: 2,
    impact: 4,
    score: 8,
  },
  {
    id: 'sug-reliability',
    type: 'reliability',
    title: 'Add retry logic to main group',
    why: 'Prevent message drops when container exits unexpectedly',
    urgency: 3,
    impact: 3,
    score: 9,
  },
  {
    id: 'sug-automation',
    type: 'automation',
    title: 'Schedule a daily digest task',
    why: 'Automate morning briefings without manual triggers',
    action: { label: 'Create task', patternId: 'task-list' },
    urgency: 2,
    impact: 3,
    score: 6,
  },
  {
    id: 'sug-guardrail',
    type: 'guardrail',
    title: 'Add confirmation before config changes',
    why: 'Prevent accidental settings mutations via chat',
    urgency: 2,
    impact: 2,
    score: 4,
  },
]

/**
 * Returns seed suggestions, filtered by localStorage-persisted dismissals.
 * Called on client mount — no LLM call for MVP.
 */
export function getInitialSuggestions(): Suggestion[] {
  let dismissed: Record<string, number> = {}
  try {
    dismissed = JSON.parse(localStorage.getItem('nc-dismissed') ?? '{}')
  } catch { /* ignore */ }

  const now = Date.now()
  return SEED_SUGGESTIONS.filter((s) => {
    const until = dismissed[s.id]
    return !until || until < now
  })
}
