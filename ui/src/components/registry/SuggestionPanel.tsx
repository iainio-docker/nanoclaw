'use client'

import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useUIStore } from '@/store/ui-store'
import { SuggestionCard } from './SuggestionCard'

interface SuggestionPanelProps {
  maxVisible?: number
}

export function SuggestionPanel({ maxVisible = 3 }: SuggestionPanelProps) {
  const [open, setOpen] = useState(false)
  const suggestions = useUIStore((s) => s.suggestions)
  const dismissSuggestion = useUIStore((s) => s.dismissSuggestion)

  const now = Date.now()
  const visible = suggestions
    .filter((s) => !s.dismissedUntil || s.dismissedUntil < now)
    .slice(0, maxVisible)

  return (
    <div className="fixed top-6 right-6 z-40 w-72" aria-label="Improvement suggestions">
      {/* Badge */}
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="ml-auto flex items-center gap-2 rounded-full bg-indigo-600/80 hover:bg-indigo-500/80 px-3 py-1.5 text-xs text-white backdrop-blur transition-colors"
      >
        <span>💡</span>
        <span>{visible.length} suggestion{visible.length !== 1 ? 's' : ''}</span>
        <span className="opacity-60">{open ? '▲' : '▼'}</span>
      </button>

      <AnimatePresence>
        {open && visible.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="mt-2 space-y-2"
          >
            <AnimatePresence mode="popLayout">
              {visible.map((s) => (
                <SuggestionCard
                  key={s.id}
                  {...s}
                  onDismiss={dismissSuggestion}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
