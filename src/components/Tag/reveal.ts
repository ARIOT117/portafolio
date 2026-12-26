/** Línea de tiempo de la coreografía (segundos) y revelado de la firma sobre ella. */
export const T = { walk: 1.25, shake: 1.75, paint: 4.45, back: 4.95, end: 5.7 }
const PEN_UP = 0.05
/** Salto largo de la mano hacia la línea de remate. */
const DASH = 0.28

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v))

export interface Signature {
  /** Muestra la firma tal como va en el segundo `t`; devuelve dónde está la punta del trazo. */
  at(t: number): { x: number; y: number; painting: boolean }
}

export function createSignature(svg: SVGSVGElement): Signature {
  const strokes = [...svg.querySelectorAll<SVGPathElement>('[data-stroke]')]
  const drips = [...svg.querySelectorAll<SVGPathElement>('[data-drip]')]
  const lengths = strokes.map((p) => p.getTotalLength?.() ?? 1)
  const free = T.paint - T.shake - PEN_UP * (strokes.length - 2) - DASH
  const total = lengths.reduce((a, b) => a + b, 0)
  let start = T.shake
  const spans = lengths.map((len, i) => {
    if (i > 0) start += i === lengths.length - 1 ? DASH : PEN_UP
    const span = [start, start + (len / total) * free] as const
    start = span[1]
    return span
  })
  const point = (i: number, p: number) => strokes[i]?.getPointAtLength?.(p * (lengths[i] ?? 0)) ?? { x: 0, y: 0 }
  const set = (el: SVGPathElement, p: number) => {
    el.style.strokeDashoffset = String(1 - p)
    el.style.visibility = p > 0 ? 'visible' : 'hidden'
  }

  return {
    at(t) {
      strokes.forEach((el, i) => set(el, clamp01((t - spans[i]![0]) / (spans[i]![1] - spans[i]![0]))))
      drips.forEach((el) => {
        const born = spans[Number(el.dataset.drip)]?.[1] ?? 0
        set(el, 1 - (1 - clamp01((t - born) / 1.1)) ** 2)
      })
      let i = spans.findIndex(([, end]) => t < end)
      if (i < 0) i = spans.length - 1
      const [a, b] = spans[i]!
      if (t >= a) return { ...xy(point(i, clamp01((t - a) / (b - a)))), painting: t < b }
      // Pluma arriba: la mano viaja al inicio del trazo siguiente
      const from = point(Math.max(0, i - 1), i > 0 ? 1 : 0)
      const to = point(i, 0)
      const prev = i > 0 ? spans[i - 1]![1] : a
      const p = a > prev ? clamp01((t - prev) / (a - prev)) : 1
      return { x: from.x + (to.x - from.x) * p, y: from.y + (to.y - from.y) * p, painting: false }
    },
  }
}

const xy = ({ x, y }: { x: number; y: number }) => ({ x, y })
