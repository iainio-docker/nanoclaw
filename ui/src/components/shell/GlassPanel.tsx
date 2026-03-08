import type { PropsWithChildren } from 'react'

function cn(...classes: (string | undefined | false)[]) {
  return classes.filter(Boolean).join(' ')
}

interface GlassPanelProps {
  className?: string
  role?: string
  'aria-label'?: string
}

export function GlassPanel({ children, className, ...rest }: PropsWithChildren<GlassPanelProps>) {
  return (
    <div
      className={cn(
        'backdrop-blur-md bg-white/5 border border-white/10 rounded-xl p-4',
        'shadow-[0_4px_32px_rgba(0,0,0,0.3)]',
        className,
      )}
      {...rest}
    >
      {children}
    </div>
  )
}
