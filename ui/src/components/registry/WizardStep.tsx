import { GlassPanel } from '@/components/shell/GlassPanel'
import { ProgressBar } from './ProgressBar'

interface WizardStepProps {
  step?: number
  totalSteps?: number
  title?: string
  description?: string
  fields?: Array<{ key: string; label: string; type?: string; placeholder?: string }>
  onNext?: () => void
  onBack?: () => void
}

export function WizardStep({ step = 0, totalSteps = 3, title = 'Setup', description, fields = [], onNext, onBack }: WizardStepProps) {
  const pct = Math.round(((step + 1) / totalSteps) * 100)
  return (
    <GlassPanel className="max-w-lg mx-auto">
      <ProgressBar value={pct} label={`Step ${step + 1} of ${totalSteps}`} />
      <h2 className="text-lg font-semibold text-white mt-4 mb-1">{title}</h2>
      {description && <p className="text-sm text-white/60 mb-4">{description}</p>}
      <div className="space-y-3">
        {fields.map((f) => (
          <div key={f.key}>
            <label className="block text-xs text-white/50 mb-1">{f.label}</label>
            <input
              type={f.type ?? 'text'}
              placeholder={f.placeholder}
              className="w-full rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-sm text-white placeholder-white/30 focus:outline-none focus:border-indigo-500"
            />
          </div>
        ))}
      </div>
      <div className="flex justify-between mt-6">
        {step > 0 && (
          <button onClick={onBack} className="text-sm text-white/50 hover:text-white transition-colors">
            Back
          </button>
        )}
        <button
          onClick={onNext}
          className="ml-auto rounded-lg bg-indigo-600 hover:bg-indigo-500 px-4 py-2 text-sm text-white transition-colors"
        >
          {step < totalSteps - 1 ? 'Next' : 'Finish'}
        </button>
      </div>
    </GlassPanel>
  )
}
