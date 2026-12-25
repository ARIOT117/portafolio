import { cyclePose, DRIFT, frontIndex, MOVE_S, N, nearestTo, REST_S, STEP } from './ringMath'

describe('anillo', () => {
  it('calcula la pantalla al frente a partir del ángulo', () => {
    expect(frontIndex(0)).toBe(0)
    expect(frontIndex(STEP * 3 + 5)).toBe(3)
    expect(frontIndex(-STEP)).toBe(N - 1)
    expect(frontIndex(STEP * N * 2 + STEP * 2)).toBe(2)
  })

  it('trae una pantalla por el camino más corto', () => {
    expect(nearestTo(0, N - 1)).toBe(-STEP)
    expect(nearestTo(0, 1)).toBe(STEP)
    expect(nearestTo(STEP * (N - 1), 0)).toBe(STEP * N)
  })

  it('el ciclo automático avanza siempre, sin saltos, y empalma con el siguiente', () => {
    expect(cyclePose(0, REST_S / 2)).toBeCloseTo(0)
    expect(cyclePose(0, REST_S + MOVE_S)).toBeCloseTo(STEP - DRIFT)
    expect(cyclePose(0, REST_S + MOVE_S)).toBeCloseTo(cyclePose(STEP, 0))
    let prev = cyclePose(0, 0)
    for (let t = 0.016; t <= REST_S + MOVE_S; t += 0.016) {
      const a = cyclePose(0, t)
      expect(a).toBeGreaterThan(prev)
      expect(a - prev).toBeLessThan(1)
      prev = a
    }
  })
})
