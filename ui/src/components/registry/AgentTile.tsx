import { motion } from 'framer-motion'

interface AgentTileProps {
  folder?: string
  name?: string
  status?: 'idle' | 'running' | 'error'
  isMain?: boolean
  onClick?: () => void
}

const statusColor = {
  idle: 'bg-emerald-500/70',
  running: 'bg-amber-400/80',
  error: 'bg-red-500/70',
}

export function AgentTile({ folder = '', name = 'Agent', status = 'idle', onClick }: AgentTileProps) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.() } }}
      className="relative flex flex-col gap-1 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 p-3 text-left transition-colors cursor-pointer w-full"
      role="button"
      tabIndex={0}
      aria-label={`${name} agent, status: ${status}`}
    >
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-white/80 truncate">{name}</span>
        <span
          className={`w-2 h-2 rounded-full ${statusColor[status]} ${status === 'running' ? 'animate-pulse' : ''}`}
          aria-hidden
        />
      </div>
      <span className="text-[10px] text-white/40 truncate">{folder}</span>
    </motion.button>
  )
}
