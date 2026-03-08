import { GlassPanel } from '@/components/shell/GlassPanel'

interface DiffLine {
  type: 'add' | 'remove' | 'context'
  content: string
}

interface DiffViewProps {
  title?: string
  lines?: DiffLine[]
}

const lineColor = {
  add: 'text-emerald-400 bg-emerald-400/10',
  remove: 'text-red-400 bg-red-400/10',
  context: 'text-white/50',
}
const linePrefix = { add: '+ ', remove: '- ', context: '  ' }

export function DiffView({ title = 'Diff', lines = [] }: DiffViewProps) {
  return (
    <GlassPanel aria-label={title}>
      <h2 className="text-sm font-medium text-white/60 mb-2 uppercase tracking-wider">{title}</h2>
      <div className="font-mono text-xs leading-relaxed overflow-x-auto max-h-64 overflow-y-auto bg-black/20 rounded-lg p-3">
        {lines.map((l, i) => (
          <div key={i} className={`whitespace-pre ${lineColor[l.type]}`}>
            {linePrefix[l.type]}{l.content}
          </div>
        ))}
      </div>
    </GlassPanel>
  )
}
