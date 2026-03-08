import { GlassPanel } from '@/components/shell/GlassPanel'

interface Task {
  id: string
  group: string
  prompt: string
  schedule_type: string
  schedule_value: string
  status: string
  next_run?: string
}

interface TaskListProps {
  tasks?: Task[]
  onSelect?: (id: string) => void
}

export function TaskList({ tasks = [], onSelect }: TaskListProps) {
  return (
    <GlassPanel aria-label="Scheduled tasks">
      <h2 className="text-sm font-medium text-white/60 mb-3 uppercase tracking-wider">Tasks</h2>
      {tasks.length === 0 ? (
        <p className="text-white/30 text-xs">No tasks scheduled.</p>
      ) : (
        <ul className="space-y-2">
          {tasks.map((t) => (
            <li key={t.id}>
              <button
                onClick={() => onSelect?.(t.id)}
                className="w-full text-left rounded-lg bg-white/5 hover:bg-white/10 p-3 transition-colors"
                aria-label={`Task: ${t.prompt.slice(0, 60)}`}
              >
                <p className="text-xs text-white/80 truncate">{t.prompt}</p>
                <div className="flex gap-2 mt-1">
                  <span className="text-[10px] text-white/40">{t.group}</span>
                  <span className="text-[10px] text-white/40">·</span>
                  <span className="text-[10px] text-indigo-400">{t.schedule_type}: {t.schedule_value}</span>
                </div>
              </button>
            </li>
          ))}
        </ul>
      )}
    </GlassPanel>
  )
}
