import { useContext, useEffect, useId, useRef } from 'react'
import { useReducedMotionSafe } from '../../styles/motion'
import { useIntroPhase } from '../Intro/introStore'
import { OpenProjectContext } from '../ProjectView/context'
import { createRecording, type Recording } from './fallback'
import { createSignature, T } from './reveal'
import type { Scene } from './scene'
import { sprayTexture } from './spray'
import styles from './Tag.module.css'
import { DRIPS, place, placePath, STROKES, VIEW } from './tagPaths'

/** Segundo de la coreografía, una vez por carga: al volver a montar sigue donde iba. */
let elapsed = 0

const strokes = STROKES.map(placePath)
const drips = DRIPS.map((d) => {
  const [x, y] = place(d.x, d.y)
  return { after: d.after, d: `M${x.toFixed(1)} ${y.toFixed(1)} v${d.len}` }
})

export default function Tag() {
  const ref = useRef<HTMLDivElement>(null)
  const id = useId()
  const phase = useIntroPhase()
  const reduced = useReducedMotionSafe()
  const covered = Boolean(useContext(OpenProjectContext))
  const ready = phase === 'done' && !covered

  useEffect(() => {
    const host = ref.current
    if (!host || !ready) return
    const svg = host.querySelector('svg')!
    const signature = createSignature(svg)
    let scene: Scene | null = null
    let recording: Recording | null = null
    let dead = false
    let visible = typeof IntersectionObserver === 'undefined'
    let t = reduced ? T.end : elapsed
    let raf = 0
    let last = 0
    let blink = 0

    const draw = () => {
      const tip = signature.at(t)
      scene?.render(t, tip)
    }
    const running = () => visible && !document.hidden && (scene !== null || recording !== null)
    const frame = (now: number) => {
      // Con grabación manda su reloj, para que mano y trazo coincidan.
      // Sin ella, tope para que una pausa larga no salte la coreografía
      t = Math.min(T.end, recording?.time() ?? t + Math.min(0.1, last ? (now - last) / 1000 : 0))
      last = now
      draw()
      if (t < T.end) raf = requestAnimationFrame(frame)
      else idle()
    }
    // Ya terminada no hay rAF: solo un parpadeo suelto de vez en cuando
    const idle = () => {
      if (!scene || reduced) return
      window.clearTimeout(blink)
      blink = window.setTimeout(() => {
        if (running()) scene?.render(T.end, signature.at(T.end), true)
        blink = window.setTimeout(() => {
          if (running()) draw()
          idle()
        }, 130)
      }, 3200 + Math.random() * 2500)
    }
    const update = () => {
      cancelAnimationFrame(raf)
      last = 0
      recording?.play(running() && t < T.end)
      if (!running()) return
      if (t < T.end) raf = requestAnimationFrame(frame)
      else {
        draw()
        idle()
      }
    }
    // Sin escena (sin WebGL o falló la carga) entra el muñeco grabado
    const fallback = () => {
      recording = createRecording(host, t, (to) => {
        t = Math.max(t, to)
        update()
      })
      update()
    }

    signature.at(t)
    // Sin canvas 2D (pruebas) no hay textura; la máscara se revela igual
    const image = svg.querySelector('image')!
    if (typeof CanvasRenderingContext2D !== 'undefined') {
      const paths = (name: string) => [...svg.querySelectorAll<SVGPathElement>(name)]
      sprayTexture(paths('[data-stroke]'), paths('[data-drip]'), getComputedStyle(svg).getPropertyValue('--color-accent'))
        .then((url) => !dead && image.setAttribute('href', url))
        .catch((error: unknown) => console.error(error))
    }
    let loading = false
    const load = () => {
      if (loading) return
      loading = true
      // Se comprueba antes de importar: sin WebGL no se descarga three
      if (typeof WebGL2RenderingContext === 'undefined' || !document.createElement('canvas').getContext('webgl2')) return fallback()
      import('./scene')
        .then(({ createScene }) => {
          if (dead) return
          scene = createScene(host, draw)
          update()
        })
        .catch(() => !dead && fallback())
    }
    const observer =
      typeof IntersectionObserver === 'undefined'
        ? null
        : new IntersectionObserver(
            ([entry]) => {
              visible = Boolean(entry?.isIntersecting)
              if (visible) load()
              update()
            },
            { threshold: 0.25 },
          )
    if (observer) observer.observe(host)
    else load()
    document.addEventListener('visibilitychange', update)

    return () => {
      dead = true
      if (!reduced) elapsed = t
      cancelAnimationFrame(raf)
      window.clearTimeout(blink)
      observer?.disconnect()
      document.removeEventListener('visibilitychange', update)
      scene?.dispose()
      recording?.dispose()
    }
  }, [ready, reduced])

  const mask = `${id}mask`

  return (
    <div ref={ref} className={styles.tag} aria-hidden="true">
      <svg className={styles.svg} viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
        {/* La máscara es lo único que se anima: destapa la pintura siguiendo los mismos trazos */}
        <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width={VIEW.w} height={VIEW.h} stroke="#fff">
          {/* Base negra: donde la máscara queda vacía, Chromium puede mostrar la pintura completa */}
          <rect width={VIEW.w} height={VIEW.h} fill="#000" stroke="none" />
          {strokes.map((d) => (
            <path key={d} d={d} data-stroke="" pathLength={1} strokeWidth={50} strokeDasharray="1 2" />
          ))}
          {drips.map((d) => (
            <path key={d.d} d={d.d} data-drip={d.after} pathLength={1} strokeWidth={24} strokeDasharray="1 2" />
          ))}
        </mask>
        <image width={VIEW.w} height={VIEW.h} mask={`url(#${mask})`} />
      </svg>
    </div>
  )
}
