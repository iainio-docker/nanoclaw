import { GlassPanel } from '@/components/shell/GlassPanel'

interface TaskDetailProps {
  taskId?: string
  prompt?: string
  schedule_type?: string
  schedule_value?: string
  status?: string
  next_run?: string
  lastResult?: string
}

export function TaskDetail({ taskId, prompt, schedule_type, schedule_value, status, next_run, lastResult }: TaskDetailProps) {
  if (!taskId) return null
  return (
    <GlassPanel aria-label="Task details">
      <h2 className="text-sm font-medium text-white/60 mb-3 uppercase tracking-wider">Task Detail</h2>
      <dl className="space-y-2 text-sm">
        <div><dt className="text-white/40 text-xs">Prompt</dt><dd className="text-white/90">{prompt}</dd></div>
        <div><dt className="text-white/40 text-xs">Schedule</dt><dd className="text-indigo-400">{schedule_type}: {schedule_value}</dd></div>
        <div><dt className="text-white/40 text-xs">Status</dt><dd className="text-white/80">{status}</dd></div>
        {next_run && <div><dt className="text-white/40 text-xs">Next run</dt><dd className="text-white/80">{next_run}</dd></div>}
        {lastResult && <div><dt className="text-white/40 text-xs">Last result</dt><dd className="text-white/60 text-xs">{lastResult}</dd></div>}
      </dl>
    </GlassPanel>
  )
}
