import { useEffect, useState } from 'react'
import { useT } from '../../i18n/context'
import { useReducedMotionSafe } from '../../styles/motion'
import LinFigure, { type LinAnim, type LinMood } from './LinFigure'
import styles from './LinGreeting.module.css'

const CROSSED_KEY = 'lin-crossed'
/** Espera tras abrir el caso antes de que Lin cruce. */
const CROSS_DELAY_MS = 1500

/** Textos aquí y no en src/i18n: así viajan en el chunk de Lin y no en el de la home. */
const COPY = {
  es: {
    say: 'Saludar a Lin',
    pause: 'Pausar a Lin',
    resume: 'Reanudar a Lin',
    lines: [
      '¡Hola! Soy Lin, el asistente de Mi Linux. Me creó Christian Estrada.',
      'Te ayudo a elegir una distro y te guío para instalarla.',
      'La mudanza de Diego lleva tus archivos sin tocar tu equipo.',
      'Ojo: la mudanza todavía es una versión de prueba privada.',
    ],
  },
  en: {
    say: 'Say hi to Lin',
    pause: 'Pause Lin',
    resume: 'Resume Lin',
    lines: [
      'Hi! I\'m Lin, the Mi Linux assistant. Christian Estrada created me.',
      'I help you pick a distro and guide you through installing it.',
      'Diego\'s move tool carries your files without changing your machine.',
      'Heads up: the move tool is still a private release candidate.',
    ],
  },
}

/** Reacciones en orden: cada pulsación pasa a la siguiente y a su frase. */
const REACTIONS: { mood: LinMood; anim: LinAnim }[] = [
  { mood: 'happy', anim: 'wave' },
  { mood: 'thinking', anim: 'think' },
  { mood: 'success', anim: 'cheer' },
  { mood: 'error', anim: 'dizzy' },
]

/** Una vez por sesión; sin sessionStorage no se puede garantizar «una vez», así que no cruza. */
function claimCrossing(): boolean {
  try {
    if (window.sessionStorage.getItem(CROSSED_KEY)) return false
    window.sessionStorage.setItem(CROSSED_KEY, '1')
    return true
  } catch {
    return false
  }
}

/** Lin cruza la franja inferior una vez, solo decorativo. Se pausa con la pestaña oculta. */
function Crossing({ onDone }: { onDone: () => void }) {
  const [hidden, setHidden] = useState(document.hidden)
  useEffect(() => {
    const sync = () => setHidden(document.hidden)
    document.addEventListener('visibilitychange', sync)
    return () => document.removeEventListener('visibilitychange', sync)
  }, [])
  return (
    <div className={styles.lane} aria-hidden data-hidden={hidden || undefined} data-testid="lin-crossing">
      <div className={styles.walker} onAnimationEnd={onDone}>
        <LinFigure mood="idle" anim="walk" />
      </div>
    </div>
  )
}

/** Lin en el caso de Mi Linux: saluda, rota frases y cruza una vez. Solo se monta en milinux. */
export default function LinGreeting() {
  const t = COPY[useT().lang]
  const reduced = useReducedMotionSafe()
  const [presses, setPresses] = useState(0)
  const [paused, setPaused] = useState(false)
  const [crossing, setCrossing] = useState(false)

  useEffect(() => {
    if (reduced || paused) return
    const id = window.setTimeout(() => claimCrossing() && setCrossing(true), CROSS_DELAY_MS)
    return () => window.clearTimeout(id)
  }, [reduced, paused])

  const step = presses > 0 ? (presses - 1) % REACTIONS.length : -1
  const { mood, anim } = REACTIONS[step] ?? { mood: 'idle', anim: 'idle' }

  return (
    <section className={styles.root} aria-label="Lin">
      <LinFigure key={presses} className={styles.figure} mood={mood} anim={reduced || paused ? 'still' : anim} />
      <div className={styles.body}>
        <p role="status" className={styles.text}>
          {t.lines[step] ?? ''}
        </p>
        <div className={styles.actions}>
          <button type="button" className={styles.say} onClick={() => setPresses(presses + 1)}>
            {t.say}
          </button>
          <button
            type="button"
            className={styles.pause}
            aria-pressed={paused}
            onClick={() => {
              setPaused(!paused)
              setCrossing(false)
            }}
          >
            {paused ? t.resume : t.pause}
          </button>
        </div>
      </div>
      {crossing && !paused && !reduced && <Crossing onDone={() => setCrossing(false)} />}
    </section>
  )
}
