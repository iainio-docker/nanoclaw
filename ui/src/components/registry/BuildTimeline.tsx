import { GlassPanel } from '@/components/shell/GlassPanel'

interface BuildEvent {
  label: string
  status: 'done' | 'running' | 'pending' | 'error'
  durationMs?: number
}

interface BuildTimelineProps {
  group?: string
  events?: BuildEvent[]
}

const statusIcon: Record<string, string> = {
  done: '✓',
  running: '◌',
  pending: '○',
  error: '✗',
}
const statusColor: Record<string, string> = {
  done: 'text-emerald-400',
  running: 'text-amber-400 animate-pulse',
  pending: 'text-white/30',
  error: 'text-red-400',
}

export function BuildTimeline({ group = '', events = [] }: BuildTimelineProps) {
  return (
    <GlassPanel aria-label={`Build timeline for ${group}`}>
      <h2 className="text-sm font-medium text-white/60 mb-3 uppercase tracking-wider">Build: {group}</h2>
      {events.length === 0 ? (
        <p className="text-white/30 text-xs">No build events yet.</p>
      ) : (
        <ol className="space-y-2">
          {events.map((e, i) => (
            <li key={i} className="flex items-center gap-3">
              <span className={`font-mono text-sm ${statusColor[e.status]}`}>{statusIcon[e.status]}</span>
              <span className="text-sm text-white/80 flex-1">{e.label}</span>
              {e.durationMs != null && (
                <span className="text-xs text-white/40">{(e.durationMs / 1000).toFixed(1)}s</span>
              )}
            </li>
          ))}
        </ol>
      )}
    </GlassPanel>
  )
}
