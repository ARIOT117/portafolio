import { animate } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router'
import happy from '../../assets/lin/happy.svg'
import idle from '../../assets/lin/idle.svg'
import { useT } from '../../i18n/context'
import { localePath } from '../../i18n/localePath'
import { markLinCrossed } from './linPrefs'
import styles from './Lin.module.css'

/** Un cruce dura como máximo 5 s: así no exige pausa (WCAG 2.2.2). */
const CROSS_S = 5
const BUBBLE_W = 260

/** Lin cruza la pantalla de izquierda a derecha una vez. Clic o Enter: se detiene y saluda. */
export default function Lin({ onDone }: { onDone: () => void }) {
  const { t, lang } = useT()
  const location = useLocation()
  const [open, setOpen] = useState(false)
  const [left, setLeft] = useState(8)
  const walker = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const bubble = useRef<HTMLDivElement>(null)
  const openRef = useRef(false)
  const sync = useRef(() => {})

  useEffect(() => {
    const el = walker.current!
    markLinCrossed()
    const run = animate(el, { x: [-el.offsetWidth, window.innerWidth] }, { duration: CROSS_S, ease: 'linear' })
    sync.current = () => {
      const stopped = openRef.current || document.hidden
      el.toggleAttribute('data-paused', stopped)
      if (stopped) run.pause()
      else run.play()
    }
    void run.finished.then(onDone)
    document.addEventListener('visibilitychange', sync.current)
    return () => {
      document.removeEventListener('visibilitychange', sync.current)
      run.cancel()
    }
  }, [onDone])

  useEffect(() => {
    openRef.current = open
    sync.current()
    if (!open) return
    bubble.current?.focus()
    const close = () => setOpen(false)
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      close()
      button.current?.focus()
    }
    const onDown = (e: PointerEvent) => {
      const target = e.target as Node
      if (!bubble.current?.contains(target) && !button.current?.contains(target)) close()
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [open])

  const toggle = () => {
    if (!open) {
      const r = button.current!.getBoundingClientRect()
      const w = Math.min(BUBBLE_W, window.innerWidth - 16)
      setLeft(Math.max(8, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 8)))
    }
    setOpen(!open)
  }

  const close = () => {
    setOpen(false)
    button.current?.focus()
  }

  return (
    <div className={styles.lane}>
      <div ref={walker} className={styles.walker}>
        <button ref={button} type="button" className={styles.lin} aria-label={t.lin.button} aria-expanded={open} onClick={toggle}>
          <img src={open ? happy : idle} alt="" aria-hidden width={220} height={250} draggable={false} />
        </button>
      </div>
      {open && (
        <div ref={bubble} role="dialog" aria-label="Lin" tabIndex={-1} className={styles.bubble} style={{ insetInlineStart: left }}>
          <p>{t.lin.greeting}</p>
          <div className={styles.actions}>
            <Link to={localePath(lang, '/p/milinux')} state={{ backgroundLocation: location }}>
              {t.lin.viewCase}
            </Link>
            <button type="button" onClick={close}>
              {t.lin.close}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
