import { motion } from 'framer-motion'

interface ProgressBarProps {
  value?: number    // 0-100
  label?: string
  color?: string
}

export function ProgressBar({ value = 0, label, color = 'bg-indigo-500' }: ProgressBarProps) {
  return (
    <div>
      {label && (
        <div className="flex justify-between mb-1">
          <span className="text-xs text-white/60">{label}</span>
          <span className="text-xs text-white/50">{value}%</span>
        </div>
      )}
      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${color}`}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}
