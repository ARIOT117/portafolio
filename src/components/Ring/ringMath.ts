import { projects } from '../../content/projects'

export const N = projects.length
export const STEP = 360 / N

/** Grados de deriva a cada lado del frente durante el reposo. */
export const DRIFT = 3.5
/** Segundos de reposo vivo y de avance al siguiente. */
export const REST_S = 3.8
export const MOVE_S = 1.35
const DRIFT_V = (2 * DRIFT) / REST_S

/** Diferencia angular en (-180, 180]. */
export const wrap180 = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180

/** Ángulo equivalente de la pantalla i más cercano al actual: el camino más corto, sin dar la vuelta larga. */
export const nearestTo = (angle: number, i: number) => i * STEP + 360 * Math.round((angle - i * STEP) / 360)

/** Índice de la pantalla que queda al frente con el anillo girado `angle` grados. */
export const frontIndex = (angle: number) => ((Math.round(angle / STEP) % N) + N) % N

const smooth = (u: number) => u * u * u * (u * (6 * u - 15) + 10)

/**
 * Ángulo del ciclo automático en el segundo `t`: deriva lenta alrededor de `base` y luego avance
 * al siguiente. La velocidad es continua en los empalmes, así que nunca frena en seco.
 */
export function cyclePose(base: number, t: number) {
  if (t <= REST_S) return base + DRIFT * ((2 * t) / REST_S - 1)
  const s = t - REST_S
  return base + DRIFT + DRIFT_V * s + (STEP - 2 * DRIFT - DRIFT_V * MOVE_S) * smooth(s / MOVE_S)
}
