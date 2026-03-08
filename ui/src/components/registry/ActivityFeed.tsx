import { GlassPanel } from '@/components/shell/GlassPanel'

interface ActivityItem {
  id: string
  type: string
  group: string
  summary: string
  timestamp: number
}

interface ActivityFeedProps {
  items?: ActivityItem[]
}

function timeAgo(ms: number): string {
  const s = Math.floor((Date.now() - ms) / 1000)
  if (s < 60) return `${s}s ago`
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  return `${Math.floor(s / 3600)}h ago`
}

export function ActivityFeed({ items = [] }: ActivityFeedProps) {
  return (
    <GlassPanel aria-label="Recent activity">
      <h2 className="text-sm font-medium text-white/60 mb-3 uppercase tracking-wider">Activity</h2>
      {items.length === 0 ? (
        <p className="text-white/30 text-xs">Waiting for events…</p>
      ) : (
        <ul className="space-y-2">
          {items.slice(0, 8).map((item) => (
            <li key={item.id} className="flex items-start gap-2">
              <span className="mt-1 w-1.5 h-1.5 rounded-full bg-indigo-400 shrink-0" aria-hidden />
              <div className="min-w-0">
                <p className="text-xs text-white/80 truncate">{item.summary}</p>
                <p className="text-[10px] text-white/40">{item.group} · {timeAgo(item.timestamp)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </GlassPanel>
  )
}
