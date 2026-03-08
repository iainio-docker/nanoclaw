'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useUIStore } from '@/store/ui-store'
import { renderBlock } from '@/components/registry'

const entranceAnimation = {
  initial: { opacity: 0, y: 16, scale: 0.97 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, scale: 0.95 },
  transition: { type: 'spring', damping: 30, stiffness: 300 },
}

export function DynamicCanvas() {
  const regions = useUIStore((s) => s.uiRegions)
  const entries = Object.entries(regions)

  if (entries.length === 0) return null

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-6 pb-32">
      <AnimatePresence mode="popLayout">
        {entries.map(([id, block]) => (
          <motion.div
            key={id}
            layout
            {...entranceAnimation}
          >
            {renderBlock(block)}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
