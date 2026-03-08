import { GlassPanel } from '@/components/shell/GlassPanel'

interface ConfigField {
  key: string
  label: string
  value?: string
  type?: string
}

interface ConfigFormProps {
  title?: string
  fields?: ConfigField[]
  onSave?: (values: Record<string, string>) => void
}

export function ConfigForm({ title = 'Configuration', fields = [], onSave }: ConfigFormProps) {
  // TODO: M4 — wire real config mutations
  return (
    <GlassPanel aria-label={title}>
      <h2 className="text-sm font-medium text-white/60 mb-3 uppercase tracking-wider">{title}</h2>
      <div className="space-y-3">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="block text-xs text-white/50 mb-1">{f.label}</label>
            <input
              type={f.type ?? 'text'}
              defaultValue={f.value}
              className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-indigo-500"
            />
          </div>
        ))}
      </div>
      <button
        onClick={() => onSave?.({})}
        className="mt-4 rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm text-white transition-colors"
      >
        Save
      </button>
    </GlassPanel>
  )
}
