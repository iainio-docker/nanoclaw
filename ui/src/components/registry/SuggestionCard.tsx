import { motion } from 'framer-motion'

interface SuggestionCardProps {
  id?: string
  title?: string
  why?: string
  type?: string
  score?: number
  action?: { label: string; patternId?: string }
  onDismiss?: (id: string) => void
  onApply?: (id: string) => void
}

const typeColor: Record<string, string> = {
  'cost-routing': 'text-amber-400',
  'caching': 'text-sky-400',
  'reliability': 'text-rose-400',
  'automation': 'text-violet-400',
  'ux': 'text-emerald-400',
  'guardrail': 'text-orange-400',
}

export function SuggestionCard({ id = '', title = '', why = '', type = 'ux', action, onDismiss, onApply }: SuggestionCardProps) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9, height: 0 }}
      className="rounded-xl bg-white/5 border border-white/10 p-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <span className={`text-[10px] uppercase tracking-wider font-medium ${typeColor[type] ?? 'text-white/50'}`}>
            {type}
          </span>
          <p className="text-sm text-white/90 font-medium mt-0.5">{title}</p>
          <p className="text-xs text-white/50 mt-0.5">{why}</p>
        </div>
        <button
          onClick={() => onDismiss?.(id)}
          className="text-white/30 hover:text-white/60 text-xs shrink-0 mt-0.5"
          aria-label="Dismiss suggestion"
        >
          ✕
        </button>
      </div>
      {action && (
        <button
          onClick={() => onApply?.(id)}
          className="mt-2 text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
        >
          {action.label} →
        </button>
      )}
    </motion.div>
  )
}
