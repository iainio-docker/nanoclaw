import { GlassPanel } from '@/components/shell/GlassPanel'

interface ErrorCardProps {
  title?: string
  message?: string
  detail?: string
  onRetry?: () => void
}

export function ErrorCard({ title = 'Error', message = 'Something went wrong.', detail, onRetry }: ErrorCardProps) {
  return (
    <GlassPanel className="border-red-500/30" aria-label="Error">
      <div className="flex items-start gap-3">
        <span className="text-red-400 text-xl mt-0.5">⚠</span>
        <div className="min-w-0">
          <p className="text-sm font-medium text-red-300">{title}</p>
          <p className="text-sm text-white/70 mt-0.5">{message}</p>
          {detail && <p className="text-xs text-white/40 mt-1 font-mono">{detail}</p>}
          {onRetry && (
            <button onClick={onRetry} className="mt-2 text-xs text-indigo-400 hover:text-indigo-300">
              Retry →
            </button>
          )}
        </div>
      </div>
    </GlassPanel>
  )
}
