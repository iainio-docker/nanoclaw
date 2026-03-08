import { GlassPanel } from '@/components/shell/GlassPanel'
import { useRef, useEffect } from 'react'

interface LogViewerProps {
  lines?: string[]
  title?: string
  maxLines?: number
}

export function LogViewer({ lines = [], title = 'Logs', maxLines = 100 }: LogViewerProps) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (ref.current) ref.current.scrollTop = ref.current.scrollHeight
  }, [lines])

  const display = lines.slice(-maxLines)

  return (
    <GlassPanel aria-label={title}>
      <h2 className="text-sm font-medium text-white/60 mb-2 uppercase tracking-wider">{title}</h2>
      <div
        ref={ref}
        className="h-48 overflow-y-auto font-mono text-[11px] text-white/70 leading-relaxed space-y-0.5 bg-black/20 rounded-lg p-3"
      >
        {display.length === 0 ? (
          <span className="text-white/30">No logs yet.</span>
        ) : (
          display.map((line, i) => (
            <div key={i} className="whitespace-pre-wrap break-all">{line}</div>
          ))
        )}
      </div>
    </GlassPanel>
  )
}
