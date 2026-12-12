import { lazy, Suspense, useCallback, useEffect, useState, type ComponentType } from 'react'
import { useReducedMotionSafe } from '../../styles/motion'
import { useIntroPhase } from '../Intro/introStore'
import { linCrossedThisSession, useLinVisible } from './linPrefs'

/** Lin va en su propio chunk. Es decorativo: si el chunk no carga, no se muestra y la página sigue igual. */
const Lin = lazy<ComponentType<{ onDone: () => void }>>(() => import('./Lin').catch(() => ({ default: () => null })))

/** Espera tras la intro antes de pedir el chunk. */
export const LIN_DELAY_MS = 4000

/**
 * Decide si Lin cruza la home: solo tras la intro, con la pestaña visible y el navegador ocioso,
 * una vez por sesión (Lin marca el cruce al montarse), sin movimiento reducido, con la preferencia
 * en «visible» y sin un proyecto abierto.
 */
export default function LinGate({ projectOpen }: { projectOpen: boolean }) {
  const phase = useIntroPhase()
  const visible = useLinVisible()
  const reduced = useReducedMotionSafe()
  const [state, setState] = useState<'wait' | 'go' | 'end'>('wait')
  const done = useCallback(() => setState('end'), [])
  const blocked = projectOpen || !visible || reduced

  useEffect(() => {
    if (state !== 'wait' || phase !== 'done' || blocked || linCrossedThisSession()) return
    let timer: number | undefined
    let idle: number | undefined
    const start = () => (document.hidden ? begin() : setState('go'))
    const onVisible = () => {
      if (document.hidden) return
      document.removeEventListener('visibilitychange', onVisible)
      begin()
    }
    function begin() {
      if (document.hidden) {
        document.addEventListener('visibilitychange', onVisible)
        return
      }
      timer = window.setTimeout(() => {
        if (typeof window.requestIdleCallback === 'function') idle = window.requestIdleCallback(start, { timeout: 2000 })
        else start()
      }, LIN_DELAY_MS)
    }
    begin()
    return () => {
      window.clearTimeout(timer)
      if (idle !== undefined) window.cancelIdleCallback(idle)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [state, phase, blocked])

  // Si se abre un proyecto, se oculta a Lin o se activa «reducir movimiento» a medio cruce, se detiene y no vuelve.
  useEffect(() => {
    if (state === 'go' && blocked) setState('end')
  }, [state, blocked])

  if (state !== 'go' || blocked) return null
  return (
    <Suspense fallback={null}>
      <Lin onDone={done} />
    </Suspense>
  )
}
