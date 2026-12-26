import { projects } from '../../content/projects'

export const N = projects.length
export const STEP = 360 / N

/** Grados por segundo del giro, que no se detiene. */
export const CRUISE = 7

/** Orden de la persona: llega a `to` sumando `dist` grados al giro, frenando en `dur` segundos. */
export interface Move {
  to: number
  dist: number
  time: number
  dur: number
  done: number
  /** Al terminar. Si otra orden o un arrastre la reemplazan, no corre. */
  then?: () => void
}

/** Diferencia angular en (-180, 180]. */
export const wrap180 = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180

/** Ángulo equivalente de la pantalla i más cercano al actual: el camino más corto, sin dar la vuelta larga. */
export const nearestTo = (angle: number, i: number) => i * STEP + 360 * Math.round((angle - i * STEP) / 360)

/** Índice de la pantalla que queda al frente con el anillo girado `angle` grados. */
export const frontIndex = (angle: number) => ((Math.round(angle / STEP) % N) + N) % N

/**
 * Grados que un movimiento de `dur` segundos debe sumar para que `target` quede al frente, contando
 * lo que el giro avanza mientras tanto. Un destino que está adelante nunca hace retroceder.
 */
export function glide(angle: number, target: number, dur: number, rate: number) {
  const dist = target - angle - CRUISE * rate * dur
  return target >= angle && dist < 0 ? 0 : dist
}

/** Grados que avanza el anillo en `dt` segundos: el giro más la parte del movimiento en curso (ease-out). */
export function advance(move: Move | null, rate: number, dt: number) {
  let inc = CRUISE * rate * dt
  if (move) {
    move.time += dt
    const done = 1 - (1 - Math.min(1, move.time / move.dur)) ** 3
    inc += move.dist * (done - move.done)
    move.done = done
  }
  return inc
}

/**
 * Ángulo que se muestra para la fase `angle`: el anillo pasa a (1 - amount) de la velocidad con una
 * pantalla centrada y a (1 + amount) entre dos. Los múltiplos de STEP no se mueven y la media es la
 * misma, así que destinos y duración por proyecto no cambian.
 */
export const dwell = (angle: number, amount: number) => angle - ((amount * STEP) / (2 * Math.PI)) * Math.sin((2 * Math.PI * angle) / STEP)

/** Inversa de `dwell`, para que el arrastre siga al dedo 1:1. Converge porque amount < 1. */
export function undwell(shown: number, amount: number) {
  let angle = shown
  for (let i = 0; i < 30; i++) angle = shown + angle - dwell(angle, amount)
  return angle
}
