import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { useT } from '../../i18n/context'
import Scramble from './Scramble'
import { easeInOutQuart } from '../../styles/motion'
import styles from './Intro.module.css'
import { useIntroFavicon } from './useIntroFavicon'
import {
  FLY_MS,
  INTRO_TIMELINE as T,
  TYPE_MS,
  TYPE_MS_SHORT,
  getIntroMode,
  markIntroSeen,
  setIntroPhase,
  skipIntro,
  useIntroPhase,
} from './introStore'

const WORD = 'ARIOT117'
const NAME = 'Diego Esparza'
/** Transición de la palabra hacia la marca de la Nav (la lee también Nav). */
export const brandFlight = { duration: FLY_MS / 1000, ease: easeInOutQuart }

const timelineVars = Object.fromEntries(
  Object.entries(T).map(([k, v]) => [`--t-${k}`, `${v}ms`]),
) as CSSProperties

export default function Intro() {
  const phase = useIntroPhase()
  const { t } = useT()
  const stageRef = useRef<HTMLDivElement>(null)
  // El modo se fija al arrancar cada pasada (también en repeticiones)
  const mode = useMemo(() => (phase === 'type' ? getIntroMode() : 'full'), [phase])
  const full = mode === 'full'
  useIntroFavicon(phase === 'type')

  // Si el foco estaba en la intro (botón Saltar), pasa al contenido antes de desmontarla
  const leave = () => {
    if (stageRef.current?.contains(document.activeElement)) {
      document.getElementById('contenido')?.focus({ preventScroll: true })
    }
    skipIntro()
  }

  // Temporizadores de fase
  useEffect(() => {
    if (phase === 'type') {
      markIntroSeen()
      const id = window.setTimeout(leave, mode === 'full' ? TYPE_MS : TYPE_MS_SHORT)
      return () => window.clearTimeout(id)
    }
    if (phase === 'fly') {
      const id = window.setTimeout(() => setIntroPhase('done'), FLY_MS)
      return () => window.clearTimeout(id)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, mode])

  // Cualquier gesto salta; nunca se bloquea el scroll
  useEffect(() => {
    if (phase !== 'type') return
    const onKey = (e: KeyboardEvent) => {
      if (['Shift', 'Control', 'Alt', 'Meta'].includes(e.key)) return
      // Tab y atajos del navegador (Ctrl/Cmd/Alt) siguen su curso; el foco cae en el contenido ya visible
      if (e.key !== 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey) e.preventDefault()
      leave()
    }
    const onGesture = () => leave()
    window.addEventListener('keydown', onKey)
    window.addEventListener('wheel', onGesture, { passive: true })
    window.addEventListener('touchstart', onGesture, { passive: true })
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('wheel', onGesture)
      window.removeEventListener('touchstart', onGesture)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase])

  const decode = full
    ? { start: T.decode, step: 120, cycle: 260 }
    : { start: 0, step: 40, cycle: 100 }

  return (
    <>
      <AnimatePresence>
        {phase === 'type' && (
          <motion.div
            key="overlay"
            className={styles.overlay}
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ y: '-100%', transition: { duration: FLY_MS / 1000, ease: easeInOutQuart } }}
            onClick={leave}
          />
        )}
      </AnimatePresence>
      {phase === 'type' && (
        <div ref={stageRef} className={styles.stage} style={timelineVars} onClick={leave}>
          <div className={styles.band}>
            <motion.div layoutId="brand" className={`${styles.word} ${full ? styles.tracking : ''}`} transition={brandFlight}>
              <span className="sr-only">{WORD}</span>
              <Scramble text={WORD} {...decode} />
            </motion.div>
            {full && <p className={styles.name}>{NAME}</p>}
          </div>
          <button
            type="button"
            className={styles.skip}
            aria-label={t.intro.skipLabel}
            onClick={(e) => {
              e.stopPropagation()
              leave()
            }}
          >
            {t.intro.skip}
          </button>
        </div>
      )}
    </>
  )
}
