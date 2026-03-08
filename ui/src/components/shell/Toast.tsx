'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useUIStore } from '@/store/ui-store'

const variantStyles = {
  info: 'border-indigo-500/40 bg-indigo-500/10',
  success: 'border-emerald-500/40 bg-emerald-500/10',
  error: 'border-red-500/40 bg-red-500/10',
  warning: 'border-amber-500/40 bg-amber-500/10',
}

const variantIcon = { info: 'ℹ', success: '✓', error: '✗', warning: '⚠' }

export function ToastStack() {
  const toasts = useUIStore((s) => s.toasts)
  const dismiss = useUIStore((s) => s.dismissToast)

  return (
    <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 pointer-events-none w-full max-w-sm px-4">
      <AnimatePresence mode="popLayout">
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            layout
            initial={{ opacity: 0, y: -16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9, y: -8 }}
            role="alert"
            aria-atomic="true"
            className={`pointer-events-auto flex items-start gap-2 rounded-xl border px-4 py-3 backdrop-blur-md text-sm text-white shadow-lg ${variantStyles[t.variant]}`}
          >
            <span className="shrink-0 opacity-80">{variantIcon[t.variant]}</span>
            <p className="flex-1 text-white/90">{t.message}</p>
            <button
              onClick={() => dismiss(t.id)}
              className="shrink-0 text-white/40 hover:text-white/70 text-xs"
              aria-label="Dismiss notification"
            >
              ✕
            </button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
