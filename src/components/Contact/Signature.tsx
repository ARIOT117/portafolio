import { Fragment, useEffect, useId, useRef, useState } from 'react'
import { useReducedMotionSafe } from '../../styles/motion'
import { sprayTexture } from '../Tag/spray'
import styles from './Contact.module.css'

/** Firma estilizada como trazos de línea central, con el retraso y la duración de cada uno (segundos). */
const STROKES = [
  {
    d: 'M449.2 584.3 C447.8 598.2 461.0 604.8 472.9 597.5 C486.1 588.9 483.5 564.5 466.3 557.2 C445.9 549.3 427.4 568.5 428.7 594.2 C430.7 621.3 453.8 637.8 477.5 633.8 C509.2 628.5 532.3 598.2 531.0 561.9 C530.3 544.7 526.4 528.2 521.1 511.0',
    delay: 0,
    time: 0.42,
  },
  { d: 'M521.1 511.0 C524.4 538.1 532.3 564.5 546.8 586.3 C563.3 609.4 600.3 614.0 636.6 584.3', delay: 0.42, time: 0.2 },
  { d: 'M494.7 610.0 C521.1 607.4 560.7 581.0 597.0 541.4', delay: 0.68, time: 0.12 },
  {
    d: 'M573.9 563.2 C581.2 590.9 577.2 617.3 579.8 643.7 C570.6 670.1 560.7 693.2 564.0 703.1 C570.6 711.0 583.8 683.3 593.7 660.2 C616.8 604.1 643.2 538.1 671.6 478.7',
    delay: 0.86,
    time: 0.36,
  },
  { d: 'M628.7 643.7 C633.3 597.5 653.1 551.3 681.5 511.7', delay: 1.28, time: 0.14 },
]
/** Recorte a la firma con 14 unidades de aire. Escala para verse nítida a 2x y boquilla de unas 9 unidades. */
const BOX = { x: 414, y: 464, w: 282, h: 254, scale: 3.5, k: 0.53 }

/** Ya se pintó en esta carga: al volver a montar sale completa. */
let painted = false

export default function Signature() {
  const ref = useRef<SVGSVGElement>(null)
  const id = useId()
  const reduced = useReducedMotionSafe()
  // Sin IntersectionObserver nunca se esconde
  const [paint, setPaint] = useState<'wait' | 'draw' | undefined>(() =>
    painted || typeof IntersectionObserver === 'undefined' ? undefined : 'wait',
  )

  // Sin canvas 2D (pruebas) no hay pintura que esperar
  const [ready, setReady] = useState(typeof CanvasRenderingContext2D === 'undefined')

  // La pintura se prepara al acercarse, para no cargarle trabajo al inicio de la página
  useEffect(() => {
    if (ready) return
    const svg = ref.current!
    let dead = false
    const prepare = () => {
      const color = getComputedStyle(svg).getPropertyValue('--color-accent')
      const images = svg.querySelectorAll('image')
      Promise.all([...svg.querySelectorAll<SVGPathElement>('mask path')].map((path) => sprayTexture([path], [], color, BOX)))
        .then((urls) => {
          if (dead) return
          urls.forEach((url, i) => images[i]!.setAttribute('href', url))
          setReady(true)
        })
        .catch((error: unknown) => console.error(error))
    }
    if (typeof IntersectionObserver === 'undefined') {
      prepare()
      return () => {
        dead = true
      }
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return
        observer.disconnect()
        prepare()
      },
      { rootMargin: '100% 0px' },
    )
    observer.observe(svg)
    return () => {
      dead = true
      observer.disconnect()
    }
  }, [ready])

  useEffect(() => {
    if (paint !== 'wait' || reduced || !ready) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        // El primer aviso llega aunque asome menos del umbral
        if (!entry?.isIntersecting || entry.intersectionRatio < 0.39) return
        painted = true
        setPaint('draw')
      },
      { threshold: 0.4 },
    )
    observer.observe(ref.current!)
    return () => observer.disconnect()
  }, [paint, reduced, ready])

  const { x, y, w, h } = BOX

  return (
    <svg
      ref={ref}
      className={styles.signature}
      data-paint={reduced ? undefined : paint}
      viewBox={`${x} ${y} ${w} ${h}`}
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Una capa de pintura por trazo: con una sola, la máscara destaparía pedazos de los que lo cruzan */}
      {STROKES.map((s, i) => (
        <Fragment key={s.d}>
          <mask id={`${id}${i}`} maskUnits="userSpaceOnUse" x={x} y={y} width={w} height={h}>
            {/* Base negra: donde la máscara queda vacía, Chromium puede mostrar la pintura completa */}
            <rect x={x} y={y} width={w} height={h} fill="#000" />
            <path
              d={s.d}
              stroke="#fff"
              pathLength={1}
              strokeWidth={28}
              strokeDasharray="1 2"
              style={{ animationDelay: `${s.delay}s`, animationDuration: `${s.time}s` }}
            />
          </mask>
          <image x={x} y={y} width={w} height={h} mask={`url(#${id}${i})`} />
        </Fragment>
      ))}
    </svg>
  )
}
