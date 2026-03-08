import { GlassPanel } from '@/components/shell/GlassPanel'

interface StatCardProps {
  label?: string
  value?: string | number
  delta?: string
  icon?: string
}

export function StatCard({ label = 'Stat', value = '—', delta, icon }: StatCardProps) {
  return (
    <GlassPanel>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-white/50 uppercase tracking-wider">{label}</p>
          <p className="text-2xl font-semibold text-white mt-1">{value}</p>
          {delta && <p className="text-xs text-emerald-400 mt-0.5">{delta}</p>}
        </div>
        {icon && <span className="text-xl opacity-60">{icon}</span>}
      </div>
    </GlassPanel>
  )
}
