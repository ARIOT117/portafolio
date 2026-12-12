import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { useT } from '../../i18n/context'
import Scramble from './Scramble'
import { easeInOutQuart, easeOutExpo, easeOutQuart } from '../../styles/motion'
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
const ROW_STEP = 300

const copy = {
  es: {
    sheet: 'ARIOT117 · HOJA 01',
    note: '8 caracteres · Geist 600',
    rows: ['Diego Esparza', 'Ingeniería de Software', 'Chihuahua, MX', 'Rev. 2026.12'],
  },
  en: {
    sheet: 'ARIOT117 · SHEET 01',
    note: '8 characters · Geist 600',
    rows: ['Diego Esparza', 'Software Engineering', 'Chihuahua, MX', 'Rev. 2026.12'],
  },
}
const COORDS = '28.63° N · 106.07° W'

/** Transición de la palabra hacia la marca de la Nav (la lee también Nav). */
export const brandFlight = { duration: FLY_MS / 1000, ease: easeInOutQuart }

const CORNERS = [
  ['tl', 'M0 28V0H28'],
  ['tr', 'M0 0H28V28'],
  ['bl', 'M0 0V28H28'],
  ['br', 'M0 28H28V0'],
] as const

const timelineVars = Object.fromEntries(
  Object.entries(T).map(([k, v]) => [`--t-${k}`, `${v}ms`]),
) as CSSProperties

export default function Intro() {
  const phase = useIntroPhase()
  const { t, lang } = useT()
  const c = copy[lang]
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

  const punchAt = (full ? T.punch : 250) / 1000
  // En la versión corta el destello y el barrido terminan antes de que se desmonte el escenario (600 ms)
  const fxS = full ? 1 : 0.8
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
          <motion.div
            className={styles.flash}
            aria-hidden
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.85, 0] }}
            transition={{ duration: 0.42 * fxS, delay: punchAt, times: [0, 0.3, 1], ease: easeOutQuart }}
          />
          <div className={styles.sheet}>
            {full && (
              <div className={styles.decor} aria-hidden>
                {CORNERS.map(([k, d]) => (
                  <svg key={k} className={`${styles.corner} ${styles[k]}`} width="28" height="28" viewBox="0 0 28 28">
                    <path d={d} pathLength={1} />
                  </svg>
                ))}
                <span className={`${styles.meta} ${styles.metaL}`}>{c.sheet}</span>
                <span className={`${styles.meta} ${styles.metaR}`}>{COORDS}</span>
              </div>
            )}
            <div className={styles.band}>
              {full && (
                <>
                  <span className={`${styles.guide} ${styles.guideTop}`} aria-hidden />
                  <span className={`${styles.guide} ${styles.guideBase}`} aria-hidden />
                </>
              )}
              <div className={styles.wordBox}>
                <motion.div layoutId="brand" className={`${styles.word} ${full ? styles.tracking : ''}`} transition={brandFlight}>
                  <motion.div
                    className={styles.punch}
                    animate={{ scale: [1, 1.04, 1] }}
                    transition={{ duration: 0.27, delay: punchAt, times: [0, 0.4, 1], ease: easeOutExpo }}
                  >
                    <span className="sr-only">{WORD}</span>
                    <Scramble text={WORD} {...decode} />
                    <motion.span
                      aria-hidden
                      className={styles.sweep}
                      initial={{ x: '-130%', opacity: 0 }}
                      animate={{ x: '130%', opacity: [0, 1, 1, 0] }}
                      transition={{ duration: 0.36 * fxS, delay: punchAt, ease: easeInOutQuart }}
                    />
                  </motion.div>
                </motion.div>
                {full && (
                  <div className={styles.dim} aria-hidden>
                    <span className={styles.dimLine} />
                    <span className={`${styles.tick} ${styles.tickL}`} />
                    <span className={`${styles.tick} ${styles.tickR}`} />
                    <span className={styles.note}>{c.note}</span>
                  </div>
                )}
              </div>
              {full && (
                <p className={styles.name}>
                  <span className="sr-only">{NAME}</span>
                  <span aria-hidden>{NAME}</span>
                </p>
              )}
            </div>
            {full && (
              <ol className={styles.cajetin} aria-hidden>
                {c.rows.map((row, i) => (
                  <li key={row} className={styles.row} style={{ '--row-at': `${T.rows + i * ROW_STEP}ms` } as CSSProperties}>
                    <span className={styles.rowN}>0{i + 1}</span>
                    <span className={styles.rowV}>
                      <Scramble text={row} start={T.rows + i * ROW_STEP} step={18} cycle={90} />
                      {i === 0 && <span className={styles.underline} />}
                    </span>
                  </li>
                ))}
              </ol>
            )}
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
