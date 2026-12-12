import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import { useReducedMotionSafe } from '../../styles/motion'
import { useIntroPhase } from '../Intro/introStore'
import { linCrossedThisSession, markLinCrossed, useLinVisible } from './linPrefs'

/** Lin va en su propio chunk: no entra al bundle inicial ni al LCP. */
const Lin = lazy(() => import('./Lin'))

/** Espera tras la intro antes de pedir el chunk. */
export const LIN_DELAY_MS = 4000

/**
 * Decide si Lin cruza la home: solo tras la intro, con la pestaña ociosa, una vez por sesión,
 * sin movimiento reducido, con la preferencia en «visible» y sin un proyecto abierto.
 */
export default function LinGate({ projectOpen }: { projectOpen: boolean }) {
  const phase = useIntroPhase()
  const visible = useLinVisible()
  const reduced = useReducedMotionSafe()
  const [state, setState] = useState<'wait' | 'go' | 'end'>('wait')
  const done = useCallback(() => setState('end'), [])

  useEffect(() => {
    if (state !== 'wait' || phase !== 'done' || !visible || reduced || projectOpen || linCrossedThisSession()) return
    const start = () => {
      markLinCrossed()
      setState('go')
    }
    let idle: number | undefined
    const timer = window.setTimeout(() => {
      if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(start, { timeout: 2000 })
      else start()
    }, LIN_DELAY_MS)
    return () => {
      window.clearTimeout(timer)
      if (idle !== undefined) window.cancelIdleCallback(idle)
    }
  }, [state, phase, visible, reduced, projectOpen])

  // Si se abre un proyecto o se oculta a Lin a medio cruce, no vuelve a salir en esta visita.
  useEffect(() => {
    if (state === 'go' && (projectOpen || !visible)) setState('end')
  }, [state, projectOpen, visible])

  if (state !== 'go' || projectOpen || !visible) return null
  return (
    <Suspense fallback={null}>
      <Lin onDone={done} />
    </Suspense>
  )
}
