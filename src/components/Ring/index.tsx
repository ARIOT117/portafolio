import { AnimatePresence, motion } from 'motion/react'
import { useContext, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type MouseEvent, type PointerEvent } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { projects, type Project, type ProjectSlug } from '../../content/projects'
import { useProjectText } from '../../content/useProjectText'
import { useT } from '../../i18n/context'
import { localePath } from '../../i18n/localePath'
import { easeOutExpo, useReducedMotionSafe } from '../../styles/motion'
import { preloadLayout } from '../layouts'
import ProjectIndex from '../ProjectIndex'
import { OpenProjectContext } from '../ProjectView/context'
import { advance, dwell, frontIndex, glide, N, nearestTo, STEP, undwell, wrap180, type Move } from './ringMath'
import Screen from './Screen'
import styles from './Ring.module.css'

/** Radio y distancia de la cámara en anchos de pantalla, inclinación en grados y modulación del giro. */
const WIDE = { r: 1.6, p: 4.3, tilt: -8, dwell: 0 }
/** En angosto: vecinas asomando, cámara más cerca y el giro se demora en cada pantalla centrada. */
const NARROW = { r: 1.42, p: 3.4, tilt: -13, dwell: 0.6 }
const USER_S = 0.8
/** Centrado antes de abrir: la vista mide un rectángulo plano y una pantalla girada no lo es. */
const CENTER_S = 0.18
const INTRO_S = 1.7
const INTRO_DEG = 110
const DRAG_THRESHOLD = 6
/** Velocidad máxima al soltar, en grados por segundo. */
const FLING_MAX = 200
const MOBILE = '(max-width: 767px)'
const VIDEOS: Partial<Record<ProjectSlug, string>> = {
  lanza: '/projects/lanza/demo.mp4',
  imoney: '/projects/imoney/demo.mp4',
}

const labels = {
  es: { prev: 'Proyecto anterior', next: 'Proyecto siguiente', ring: 'Carrusel de proyectos', pause: 'Pausar el carrusel', of: 'de' },
  en: { prev: 'Previous project', next: 'Next project', ring: 'Project carousel', pause: 'Pause the carousel', of: 'of' },
}

function Video({ src }: { src: string }) {
  const [on, setOn] = useState(false)
  const [failed, setFailed] = useState(false)
  if (failed) return null
  return (
    <video
      className={styles.video}
      data-on={on || undefined}
      src={src}
      muted
      playsInline
      loop
      preload="none"
      ref={(v) => void v?.play()?.catch(() => {})}
      onPlaying={() => setOn(true)}
      onError={() => setFailed(true)}
    />
  )
}

function Caption({ project, count, onOpen }: { project: Project; count?: string; onOpen: (e: MouseEvent) => void }) {
  const { t, lang } = useT()
  const text = useProjectText(project)
  const location = useLocation()
  return (
    <>
      <p className={styles.name}>{text.name}</p>
      <p className={styles.kicker}>{text.kicker}</p>
      <div className={styles.openRow}>
        <Link to={localePath(lang, `/p/${project.slug}`)} state={{ backgroundLocation: location }} className={styles.open} onClick={onOpen}>
          {t.projects.open}
        </Link>
        {/* Oculto al lector: la lista ya da la posición y aquí solo añadiría anuncios */}
        {count && <span className={styles.count} aria-hidden>{count}</span>}
      </div>
    </>
  )
}

function Name({ project }: { project: Project }) {
  return <span className="sr-only">{useProjectText(project).name}</span>
}

export default function Ring() {
  const { t, lang } = useT()
  const l = labels[lang]
  const location = useLocation()
  const navigate = useNavigate()
  const reduced = useReducedMotionSafe()
  const open = useContext(OpenProjectContext)
  const openIndex = projects.findIndex((p) => p.slug === open)

  const [mobile, setMobile] = useState(() => window.matchMedia(MOBILE).matches)
  const g = mobile ? NARROW : WIDE
  /** Coseno a partir del cual la cámara ve una cara por fuera y no por dentro. */
  const edge = g.r / (g.p + g.r)
  const [front, setFront] = useState(Math.max(0, openIndex))
  const [hover, setHover] = useState<number | null>(null)
  const [visible, setVisible] = useState(false)
  const [userPaused, setUserPaused] = useState(false)
  // El lector de pantalla solo anuncia el pie tras una interacción; el avance automático es mudo.
  const [live, setLive] = useState(false)

  const stageRef = useRef<HTMLDivElement>(null)
  const captionRef = useRef<HTMLDivElement>(null)
  const ringRef = useRef<HTMLDivElement>(null)
  const faceRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const flipRefs = useRef<(HTMLElement | null)[]>([])
  const dimRefs = useRef<(HTMLElement | null)[]>([])

  // Estado mutable del anillo: nada de esto provoca renders por fotograma.
  const c = useRef({
    angle: Math.max(0, openIndex) * STEP,
    rate: 1,
    move: null as Move | null,
    intro: reduced ? 1 : 0,
    dragging: false,
    moved: false,
    paused: false,
    focus: false,
    front: Math.max(0, openIndex),
  })
  const drag = useRef({ x: 0, lastX: 0, lastT: 0, v: 0, angle: 0, perPx: 0, id: -1, down: false })

  const render = (angle: number) => {
    const s = c.current
    s.angle = angle
    const e = 1 - (1 - s.intro) ** 4
    const shown = dwell(angle, g.dwell) - INTRO_DEG * (1 - e)
    if (ringRef.current) {
      ringRef.current.style.transform = `translateZ(calc(var(--w) * -${g.r})) rotateX(${g.tilt}deg) scale3d(${0.86 + 0.14 * e}, ${0.86 + 0.14 * e}, ${0.86 + 0.14 * e}) rotateY(${-shown}deg)`
      stageRef.current!.style.opacity = String(Math.min(1, s.intro * 2.5))
    }
    for (let i = 0; i < N; i++) {
      const cos = Math.cos((wrap180(i * STEP - shown) * Math.PI) / 180)
      // Oscurece con una capa negra: el filter forzaría repintar cada cara por fotograma.
      if (dimRefs.current[i]) dimRefs.current[i]!.style.opacity = (0.84 * (1 - (1 + cos) / 2) ** 0.75).toFixed(3)
      // Las caras traseras se ven por dentro: se voltea su contenido para que no salga en espejo.
      if (flipRefs.current[i]) flipRefs.current[i]!.style.transform = cos < edge ? 'scaleX(-1)' : ''
      if (faceRefs.current[i]) faceRefs.current[i]!.style.pointerEvents = cos < edge ? 'none' : ''
    }
    const fi = frontIndex(s.move ? s.move.to : angle)
    if (fi !== s.front) {
      // Si cambió solo, por el giro, el pie deja de anunciarse
      if (!s.move && !s.dragging && !reduced) setLive(false)
      setFront((s.front = fi))
    }
  }

  /** Deja la pantalla i exactamente al frente, sin animar. */
  const snap = (i: number) => {
    const s = c.current
    s.move = null
    s.intro = 1
    render(nearestTo(s.angle, i))
    setFront((s.front = i))
  }

  /** Movimiento pedido por la persona: se suma al giro, sale de inmediato y frena suave. */
  const go = (to: number, dur = USER_S, then?: () => void) => {
    const s = c.current
    s.intro = 1
    if (reduced) return snap(frontIndex(to))
    s.move = { to, dist: glide(s.angle, to, dur, s.paused ? 0 : s.rate), time: 0, dur, done: 0, then }
    render(s.angle)
  }

  const step = (dir: 1 | -1) => {
    const s = c.current
    const to = (Math.round((s.move?.to ?? s.angle) / STEP) + dir) * STEP
    const next = frontIndex(to)
    setLive(true)
    // Si el foco estaba en una pantalla, sigue a la que llega al frente.
    if (faceRefs.current.includes(document.activeElement as HTMLAnchorElement)) faceRefs.current[next]?.focus({ preventScroll: true })
    go(to)
  }

  useEffect(() => {
    const m = window.matchMedia(MOBILE)
    const f = () => setMobile(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])

  // Sección a la vista y pestaña activa: de ellas dependen el giro y el video.
  useEffect(() => {
    let inView = false
    const update = () => setVisible(inView && !document.hidden)
    const io = new IntersectionObserver(
      ([e]) => {
        inView = !!e?.isIntersecting
        update()
      },
      { threshold: 0.2 },
    )
    io.observe(stageRef.current!)
    document.addEventListener('visibilitychange', update)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [])

  useLayoutEffect(() => {
    render(c.current.angle)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobile])

  // Proyecto abierto (clic, entrada directa o atrás): queda al frente para volver a él.
  useLayoutEffect(() => {
    // Si ya es la frontal no se mueve: la vista la midió donde está y ahí debe aterrizar.
    if (openIndex >= 0 && openIndex !== frontIndex(c.current.move?.to ?? c.current.angle)) snap(openIndex)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openIndex, mobile])

  // «Ver proyecto» se vuelve a montar con cada proyecto: si tenía el foco, lo hereda el nuevo.
  useLayoutEffect(() => {
    const caption = captionRef.current
    if (caption?.contains(document.activeElement)) caption.querySelector<HTMLElement>(`a[href$="/p/${projects[front]!.slug}"]`)?.focus({ preventScroll: true })
  }, [front])

  // La apertura pendiente guarda idioma y ruta del clic: si algo de eso cambia, o deja de verse, se cancela.
  useLayoutEffect(
    () => () => {
      if (c.current.move) c.current.move.then = undefined
    },
    [location.key, lang, visible],
  )

  useEffect(() => {
    if (reduced || !visible || open !== null) return
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      const s = c.current
      const dt = Math.max(0, Math.min(0.05, (now - last) / 1000))
      last = now
      raf = requestAnimationFrame(tick)
      // Al cerrar un proyecto, el anillo espera a que la pantalla aterrice antes de moverse.
      if (s.dragging || faceRefs.current.some((f) => f?.hasAttribute('data-flying'))) return
      const stop = s.paused || s.focus || !!s.move?.then
      s.rate += ((stop ? 0 : 1) - s.rate) * Math.min(1, dt * 2.5)
      if (stop && s.rate < 0.002) s.rate = 0
      s.intro = Math.min(1, s.intro + dt / INTRO_S)
      const inc = advance(s.move, s.rate, dt)
      const over = s.move && s.move.time >= s.move.dur ? s.move : null
      if (over) s.move = null
      render(s.angle + inc)
      over?.then?.()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mobile, reduced, visible, open])

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const d = drag.current
    d.down = true
    d.id = e.pointerId
    d.x = d.lastX = e.clientX
    d.lastT = performance.now()
    d.v = 0
    c.current.moved = false
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const s = c.current
    if (!d.down || e.pointerId !== d.id) return
    if (!s.dragging) {
      if (Math.abs(e.clientX - d.x) < DRAG_THRESHOLD) return
      s.dragging = s.moved = true
      s.move = null
      s.intro = 1
      d.angle = dwell(s.angle, g.dwell)
      d.x = d.lastX = e.clientX
      // 1:1: la pantalla frontal sigue al puntero (arco = radio × ángulo).
      d.perPx = 180 / (Math.PI * g.r * (faceRefs.current[0]?.offsetWidth || 400))
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    const now = performance.now()
    const inst = (-(e.clientX - d.lastX) * d.perPx * 1000) / Math.max(1, now - d.lastT)
    d.v = d.v * 0.6 + inst * 0.4
    d.lastX = e.clientX
    d.lastT = now
    render(undwell(d.angle - (e.clientX - d.x) * d.perPx, g.dwell))
  }
  const endDrag = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    const s = c.current
    if (!d.down || e.pointerId !== d.id) return
    d.down = false
    if (!s.dragging) return
    s.dragging = false
    // El navegador se quedó con el gesto: sus coordenadas no sirven, solo se suelta.
    if (e.type === 'pointercancel') return
    // Tope: algunos navegadores juntan eventos y la velocidad medida sale enorme.
    const v = performance.now() - d.lastT > 90 ? 0 : Math.max(-FLING_MAX, Math.min(FLING_MAX, d.v))
    const from = Math.round(d.angle / STEP)
    let k = Math.round((s.angle + v * 0.3) / STEP)
    const dx = e.clientX - d.x
    // Un gesto claro nunca regresa a donde empezó.
    if (k === from && Math.abs(dx) > 60) k = from - Math.sign(dx)
    setLive(true)
    const dist = Math.abs(glide(s.angle, k * STEP, USER_S, s.paused ? 0 : s.rate))
    go(k * STEP, Math.abs(v) > 20 ? Math.min(1.2, Math.max(0.45, (3 * dist) / Math.abs(v))) : USER_S)
  }

  /** Abrir: si la pantalla no está centrada, primero se centra y luego navega. */
  const openCentred = (i: number, e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    const s = c.current
    if (s.move?.then) return e.preventDefault()
    const to = nearestTo(s.angle, i)
    // Si no hay nada que centrar, o no hay bucle que lo haga, navega el propio enlace
    if (reduced || !visible || Math.abs(dwell(s.angle, g.dwell) - to) < 0.5) return
    e.preventDefault()
    s.rate = 0
    go(to, CENTER_S, () => navigate(localePath(lang, `/p/${projects[i]!.slug}`), { state: { backgroundLocation: location } }))
  }

  // Clic: un arrastre nunca navega; una lateral se trae al frente; la frontal abre el proyecto.
  const onFace = (i: number) => (e: MouseEvent) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
    const s = c.current
    // detail 0 es teclado: tras un arrastre no debe tragarse el primer Enter
    const dragged = s.moved
    s.moved = false
    // Con una apertura pendiente, otro clic (doble clic incluido) no la desvía
    if ((dragged && e.detail !== 0) || s.move?.then) return e.preventDefault()
    // Con teclado se abre la pantalla enfocada aunque el giro ya la haya movido del frente.
    const keyboard = e.detail === 0 && e.currentTarget === document.activeElement
    if (keyboard || i === frontIndex(s.move?.to ?? s.angle)) return openCentred(i, e)
    e.preventDefault()
    setLive(true)
    go(nearestTo(s.angle, i))
  }

  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
    e.preventDefault()
    step(e.key === 'ArrowRight' ? 1 : -1)
  }

  const face = (p: Project, i: number) => (
    <Link
      key={p.slug}
      to={localePath(lang, `/p/${p.slug}`)}
      state={{ backgroundLocation: location }}
      className={styles.face}
      style={{ transform: `rotateY(${i * STEP}deg) translateZ(calc(var(--w) * ${g.r}))` }}
      ref={(el) => void (faceRefs.current[i] = el)}
      data-folder-slug={p.slug}
      data-front={i === front || undefined}
      tabIndex={i === front ? 0 : -1}
      draggable={false}
      onClick={onFace(i)}
      onFocus={() => preloadLayout(p.slug)}
      onPointerEnter={(e) => {
        preloadLayout(p.slug)
        if (e.pointerType === 'mouse') setHover(i)
      }}
      onPointerLeave={() => setHover(null)}
    >
      <span className={styles.sheet} data-folder-sheet>
        <span className={styles.flip} ref={(el) => void (flipRefs.current[i] = el)}>
          <Screen slug={p.slug} />
          {VIDEOS[p.slug] && hover === i && front === i && visible && open === null && !reduced && <Video src={VIDEOS[p.slug]!} />}
        </span>
      </span>
      <span className={styles.dim} ref={(el) => void (dimRefs.current[i] = el)} />
      <Name project={p} />
    </Link>
  )

  return (
    <section id="proyectos" className={styles.root} aria-labelledby="proyectos-titulo">
      <h2 id="proyectos-titulo" className={styles.title}>
        {t.projects.title}
      </h2>
      <div
        role="group"
        aria-label={l.ring}
        onKeyDown={onKey}
        // Con foco de teclado en una pantalla o en «Ver proyecto», el giro se frena.
        // El foco que devuelve la vista al cerrar no cuenta: el anillo debe volver a girar.
        onFocus={(e) => void (c.current.focus = e.target.matches('a:focus-visible') && !e.relatedTarget?.closest('[role="dialog"]'))}
        onBlur={() => void (c.current.focus = false)}
      >
        <div
          className={styles.stage}
          style={{ perspective: `calc(var(--w) * ${g.p})` }}
          ref={stageRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          onDragStart={(e) => e.preventDefault()}
        >
          <div className={styles.ring} ref={ringRef}>
            {projects.map(face)}
          </div>
        </div>
        <div className={styles.foot}>
          <div className={styles.caption} ref={captionRef} aria-live={live ? 'polite' : 'off'}>
            <AnimatePresence initial={false}>
              <motion.div
                key={front}
                className={styles.capInner}
                initial={reduced ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0, transition: { duration: reduced ? 0 : 0.4, delay: reduced ? 0 : 0.1, ease: easeOutExpo } }}
                exit={{ opacity: 0, y: reduced ? 0 : -10, transition: { duration: reduced ? 0 : 0.18, ease: 'easeIn' } }}
              >
                <Caption project={projects[front]!} onOpen={(e) => openCentred(front, e)} count={mobile ? `${front + 1} ${l.of} ${N}` : undefined} />
              </motion.div>
            </AnimatePresence>
          </div>
          <div className={styles.controls}>
            <button type="button" className={styles.btn} aria-label={l.prev} onClick={() => step(-1)}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button type="button" className={styles.btn} aria-label={l.next} onClick={() => step(1)}>
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M9.5 5.5 16 12l-6.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            {!reduced && (
              <button
                type="button"
                className={styles.btn}
                aria-label={l.pause}
                aria-pressed={userPaused}
                onClick={() => setUserPaused((c.current.paused = !c.current.paused))}
              >
                {userPaused ? (
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="M8.5 5.5v13M15.5 5.5v13" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" /></svg>
                )}
              </button>
            )}
          </div>
        </div>
      </div>
      <ProjectIndex />
    </section>
  )
}

