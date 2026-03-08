'use client'

import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

export function VantaBackground() {
  const ref = useRef<HTMLDivElement>(null)
  const prefersReduced = useReducedMotion()

  useEffect(() => {
    if (prefersReduced || !ref.current) return

    let effect: { destroy: () => void } | undefined

    // Throttle Vanta to ~30fps by overriding requestAnimationFrame
    let lastFrame = 0
    const TARGET_INTERVAL = 1000 / 30
    const origRAF = window.requestAnimationFrame
    const throttledRAF = (cb: FrameRequestCallback): number => {
      return origRAF((t) => {
        if (t - lastFrame >= TARGET_INTERVAL) {
          lastFrame = t
          cb(t)
        } else {
          throttledRAF(cb)
        }
      })
    }

    Promise.all([
      import('three'),
      import('vanta/dist/vanta.net.min'),
    ])
      .then(([THREE, VANTA]) => {
        if (!ref.current) return
        const NetEffect = (VANTA as { default?: unknown }).default ?? VANTA
        if (typeof NetEffect !== 'function') return

        // Temporarily swap RAF for Vanta init
        window.requestAnimationFrame = throttledRAF
        effect = (NetEffect as (opts: unknown) => { destroy: () => void })({
          el: ref.current,
          THREE,
          color: 0x4f46e5,
          backgroundColor: 0x09090b,
          points: 8.0,
          maxDistance: 20.0,
          spacing: 18.0,
          mouseControls: false,
          touchControls: false,
        })
        window.requestAnimationFrame = origRAF
      })
      .catch(() => { /* Vanta unavailable — static fallback shows */ })

    return () => {
      effect?.destroy()
    }
  }, [prefersReduced])

  if (prefersReduced) {
    return (
      <div className="fixed inset-0 -z-10 bg-gradient-to-br from-zinc-950 via-indigo-950/20 to-zinc-950" />
    )
  }

  return <div ref={ref} className="fixed inset-0 -z-10 bg-zinc-950" />
}
