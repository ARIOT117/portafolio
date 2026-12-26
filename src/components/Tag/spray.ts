/**
 * Textura de pintura en aerosol, dibujada una sola vez en un canvas a partir de los trazos. La máscara del SVG
 * es lo único que se anima, así que no hay filtros que recalcular en cada fotograma.
 */
import { VIEW } from './tagPaths'

/** Recorte del lienzo, píxeles por unidad y boquilla (1 = la del alias). */
const HERO = { x: 0, y: 0, w: VIEW.w, h: VIEW.h, scale: 1.6, k: 1 }
const cache = new Map<string, Promise<string>>()

/** Azar con semilla: la firma sale idéntica en cada carga. */
function seeded(seed: number) {
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647
}

export function sprayTexture(strokes: SVGPathElement[], drips: SVGPathElement[], color: string, box = HERO): Promise<string> {
  const { x, y, w, h, scale, k } = box
  const key = [x, y, w, h, scale, k, color, ...[...strokes, ...drips].map((p) => p.getAttribute('d'))].join()
  const made = cache.get(key) ?? new Promise<string>((done, fail) => {
    const canvas = document.createElement('canvas')
    canvas.width = w * scale
    canvas.height = h * scale
    const g = canvas.getContext('2d')
    if (!g) return fail(new Error('sin canvas 2D'))
    g.scale(scale, scale)
    g.translate(-x, -y)
    g.fillStyle = g.strokeStyle = '#000'
    const rand = seeded(117)
    const dot = (x: number, y: number, r: number, alpha: number) => {
      g.globalAlpha = alpha
      g.beginPath()
      g.arc(x, y, r, 0, Math.PI * 2)
      g.fill()
    }

    for (const path of strokes) {
      const length = path.getTotalLength()
      // Ruido lento para que el grosor y el borde no sean parejos
      const phase = rand() * 9
      for (let s = 0; s <= length; s += 1.2) {
        const p = path.getPointAtLength(s)
        const before = path.getPointAtLength(Math.max(0, s - 7))
        const after = path.getPointAtLength(Math.min(length, s + 7))
        const angle = Math.atan2(after.y - before.y, after.x - before.x)
        const turn = Math.abs(Math.atan2(Math.sin(angle - Math.atan2(p.y - before.y, p.x - before.x)), Math.cos(angle - Math.atan2(p.y - before.y, p.x - before.x))))
        // Donde la mano se detiene (arranque, remate, vuelta) cae más pintura
        const dwell = Math.max(0, 1 - Math.min(s, length - s) / 22) + Math.min(1, turn * 2)
        const noise = Math.sin(s * 0.11 + phase) * 0.6 + Math.sin(s * 0.047 + phase * 2) * 0.4
        const width = k * (17 * (0.82 + 0.34 * Math.abs(Math.sin(angle + 0.7))) + noise * 1.6 + Math.min(1, dwell) * 2.5)
        dot(p.x, p.y, width / 2, 1)
        // Difuminado angosto: halos muy tenues que se acumulan
        const spread = k * (1 + Math.max(0, Math.sin(s * 0.063 + phase * 3)) * 2.6)
        dot(p.x + (rand() - 0.5) * spread * 2, p.y + (rand() - 0.5) * spread * 2, width / 2 + rand() * spread, 0.07)
        const flecks = rand() < 0.22 + dwell * 0.75 ? 1 + Math.floor(dwell * 2 * rand()) : 0
        for (let i = 0; i < flecks; i++) {
          const away = width / 2 + k * (1.5 + rand() ** 2 * (7 + dwell * 9))
          const around = rand() * Math.PI * 2
          dot(p.x + Math.cos(around) * away, p.y + Math.sin(around) * away, k * (0.5 + rand() ** 3 * 1.9), 0.55 + rand() * 0.45)
        }
      }
    }

    // Escurridos: se afinan al bajar y terminan en gota
    g.globalAlpha = 1
    for (const path of drips) {
      const top = path.getPointAtLength(0)
      const end = path.getPointAtLength(path.getTotalLength())
      const len = end.y - top.y
      g.beginPath()
      g.moveTo(top.x - 7, top.y)
      g.bezierCurveTo(top.x - 2.5, top.y + len * 0.2, top.x - 2.2, top.y + len * 0.6, end.x - 1.6, end.y)
      g.lineTo(end.x + 1.6, end.y)
      g.bezierCurveTo(top.x + 2.6, top.y + len * 0.55, top.x + 2.5, top.y + len * 0.2, top.x + 7, top.y)
      g.fill()
      dot(end.x, end.y, 3.8, 1)
    }

    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-in'
    g.fillStyle = color
    g.fillRect(x, y, w, h)
    canvas.toBlob((blob) => (blob ? done(URL.createObjectURL(blob)) : fail(new Error('toBlob'))))
  })
  cache.set(key, made)
  return made
}
