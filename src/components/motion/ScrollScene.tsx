import { motion, motionValue, useTransform, type MotionValue } from 'motion/react'
import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type ElementType,
  type ReactNode,
  type RefObject,
} from 'react'
import { useReducedMotionSafe } from '../../styles/motion'

/* Escena de scroll: cada elemento `Build` sigue SU propia posición en el visor
   (no la del bloque) y se construye al entrar por abajo. No hay salida: lo que
   ya entró queda siempre legible. Todo es función del scroll (reversible) y
   sale de MotionValues: sin re-render por fotograma.

   Posiciones en fracción del alto del visor (0 = arriba, 1 = abajo):
   - Construcción: el borde superior recorre 1 → 0.94 (opacidad 0→1, y 40→0).
     Cada índice de la secuencia empieza un poco después.
   - Lo que ya está a la vista con scrollTop 0 nace construido. Si la página no
     llega a scroll suficiente para construir lo de abajo, la construcción se
     comprime al scroll disponible. */
const ENTER_FROM = 1
const ENTER_TO = 0.94
const ENTER_STEP = 0.005
const ENTER_Y = 40

const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

/* ---------- Scroll compartido por contenedor ---------- */

type Root = HTMLElement | Window

interface RootStore {
  y: MotionValue<number>
  stop: () => void
  users: number
}
const roots = new WeakMap<Root, RootStore>()

function scrollerOf(el: HTMLElement | null): Root {
  let n = el?.parentElement ?? null
  while (n) {
    const oy = getComputedStyle(n).overflowY
    if (oy === 'auto' || oy === 'scroll') return n
    n = n.parentElement
  }
  return window
}

const isWindow = (r: Root): r is Window => r === window
const readY = (r: Root) => (isWindow(r) ? r.scrollY : r.scrollTop)

function acquire(root: Root): RootStore {
  let s = roots.get(root)
  if (!s) {
    const y = motionValue(readY(root))
    const onScroll = () => y.set(readY(root))
    root.addEventListener('scroll', onScroll, { passive: true })
    s = { y, users: 0, stop: () => root.removeEventListener('scroll', onScroll) }
    roots.set(root, s)
  }
  s.users++
  return s
}

function release(root: Root) {
  const s = roots.get(root)
  if (!s) return
  if (--s.users <= 0) {
    s.stop()
    roots.delete(root)
  }
}

const pageTop = (el: HTMLElement | null) => {
  let y = 0
  while (el) {
    y += el.offsetTop
    el = el.offsetParent as HTMLElement | null
  }
  return y
}

interface Metrics {
  /** Borde superior en coordenadas del contenido desplazable. */
  top: number
  vh: number
  max: number
  /** Medido con scrollTop 0 y ya a la vista: nace construido. */
  built0: boolean
}

const NO_METRICS: Metrics = { top: 0, vh: 0, max: 0, built0: true }

function measure(el: HTMLElement, root: Root): Metrics {
  const win = isWindow(root)
  const vh = win ? window.innerHeight : root.clientHeight
  if (!vh) return NO_METRICS
  const scrollH = win ? document.documentElement.scrollHeight : root.scrollHeight
  const top = win ? pageTop(el) : pageTop(el) - pageTop(root) - root.clientTop
  const y = readY(root)
  const rest = y < 2
  return {
    top,
    vh,
    max: Math.max(0, scrollH - vh),
    built0: rest && (top - y) / vh < ENTER_FROM,
  }
}

/** Progreso de construcción (0→1) de un elemento para un scroll dado. */
function progress(m: Metrics, y: number, i: number): number {
  if (!m.vh || m.built0) return 1
  const from = ENTER_FROM - Math.min(i, 6) * ENTER_STEP
  const sFrom = m.top - from * m.vh
  // Al final de la página no hay más scroll: se comprime al disponible
  const sTo = Math.min(m.top - ENTER_TO * m.vh, m.max)
  return sTo - sFrom < 1 ? (y >= sFrom ? 1 : 0) : clamp01((y - sFrom) / (sTo - sFrom))
}

interface BuildOpts {
  i?: number
  line?: boolean
}

/**
 * Estilo + ref de construcción de un elemento (también para
 * componentes que no son `<Build>`, p. ej. `Link`). El ref es obligatorio:
 * de él sale la posición del elemento.
 */
export function useBuildStyle({ i = 0, line = false }: BuildOpts = {}): {
  ref: RefObject<HTMLElement | null>
  style: Record<string, unknown> | undefined
} {
  const animate = !useReducedMotionSafe()
  const ref = useRef<HTMLElement>(null)
  const metrics = useRef<Metrics>(NO_METRICS)
  const [yMv] = useState(() => motionValue(0))
  const [ready] = useState(() => motionValue(0))
  /* Cambia cada vez que se vuelve a medir: fuerza a recalcular sin scroll */
  const pulse = useRef(0)

  useLayoutEffect(() => {
    const el = ref.current
    if (!animate || !el) return
    const root = scrollerOf(el)
    const store = acquire(root)
    const sync = () => {
      metrics.current = measure(el, root)
      yMv.set(readY(root))
      ready.set(++pulse.current)
    }
    sync()
    const unsub = store.y.on('change', (v) => yMv.set(v))
    const ro = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(sync)
    ro?.observe(el)
    if (isWindow(root)) ro?.observe(document.documentElement)
    else {
      ro?.observe(root)
      for (const c of Array.from(root.children)) ro?.observe(c)
    }
    window.addEventListener('resize', sync)
    window.addEventListener('load', sync)
    void document.fonts?.ready.then(sync)
    return () => {
      unsub()
      ro?.disconnect()
      window.removeEventListener('resize', sync)
      window.removeEventListener('load', sync)
      release(root)
    }
  }, [animate, yMv, ready])

  const e = useTransform([yMv, ready], () => progress(metrics.current, yMv.get(), i))
  const y = useTransform(e, (a) => (1 - a) * ENTER_Y)

  if (!animate) return { ref, style: undefined }
  if (line) return { ref, style: { scaleX: e, transformOrigin: '0% 50%' } }
  return { ref, style: { opacity: e, y } }
}

type SceneTag = 'section' | 'div' | 'header' | 'footer' | 'ul' | 'li'
const sceneTags = {
  section: motion.section,
  div: motion.div,
  header: motion.header,
  footer: motion.footer,
  ul: motion.ul,
  li: motion.li,
} satisfies Record<SceneTag, unknown>

type SceneProps = Omit<ComponentPropsWithoutRef<'section'>, 'children'> & {
  as?: SceneTag
  children?: ReactNode
}

/**
 * Agrupa un bloque semántico. No transforma nada por sí mismo: cada `<Build>`
 * hijo se construye solo.
 */
export function ScrollScene({ as = 'div', children, ...rest }: SceneProps) {
  const Tag = sceneTags[as] as ElementType
  return <Tag {...rest}>{children}</Tag>
}

type BuildTag = 'div' | 'p' | 'h1' | 'h2' | 'h3' | 'ul' | 'li' | 'span' | 'figure' | 'section' | 'header' | 'a'
const buildTags = {
  div: motion.div,
  p: motion.p,
  h1: motion.h1,
  h2: motion.h2,
  h3: motion.h3,
  ul: motion.ul,
  li: motion.li,
  span: motion.span,
  figure: motion.figure,
  section: motion.section,
  header: motion.header,
  a: motion.a,
} satisfies Record<BuildTag, unknown>

type BuildProps = Omit<ComponentPropsWithoutRef<'div'>, 'children'> & {
  as?: BuildTag
  /** Posición en la secuencia: cada índice entra un poco después. */
  i?: number
  /** Variante línea: se dibuja con scaleX 0→1 desde la izquierda. */
  line?: boolean
  children?: ReactNode
}

export function Build({ as = 'div', i = 0, line = false, style: userStyle, children, ...rest }: BuildProps) {
  const { ref, style } = useBuildStyle({ i, line })
  const Tag = buildTags[as] as ElementType
  return (
    <Tag ref={ref as never} {...rest} style={userStyle || style ? { ...userStyle, ...style } : undefined}>
      {children}
    </Tag>
  )
}
