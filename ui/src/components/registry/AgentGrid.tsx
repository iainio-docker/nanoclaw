import { GlassPanel } from '@/components/shell/GlassPanel'
import { AgentTile } from './AgentTile'

interface AgentGroup {
  folder: string
  name: string
  status: 'idle' | 'running' | 'error'
  isMain?: boolean
}

interface AgentGridProps {
  groups?: AgentGroup[]
  onSelect?: (folder: string) => void
}

export function AgentGrid({ groups = [], onSelect }: AgentGridProps) {
  return (
    <GlassPanel className="col-span-2" aria-label="Agent groups">
      <h2 className="text-sm font-medium text-white/60 mb-3 uppercase tracking-wider">Agents</h2>
      {groups.length === 0 ? (
        <p className="text-white/30 text-xs">No agents registered yet.</p>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          {groups.map((g) => (
            <AgentTile key={g.folder} {...g} onClick={() => onSelect?.(g.folder)} />
          ))}
        </div>
      )}
    </GlassPanel>
  )
}
