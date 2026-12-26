import { advance, CRUISE, dwell, frontIndex, glide, N, nearestTo, STEP, undwell } from './ringMath'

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

  it('sin orden gira a velocidad constante y en pausa no se mueve', () => {
    expect(advance(null, 1, 0.1)).toBeCloseTo(CRUISE * 0.1)
    expect(advance(null, 0, 0.1)).toBe(0)
  })

  const run = (from: number, to: number, rate: number) => {
    const move = { to, dist: glide(from, to, 0.8, rate), time: 0, dur: 0.8, done: 0 }
    const steps: number[] = []
    for (let i = 0; i < 50; i++) steps.push(advance(move, rate, 0.016))
    return { end: from + steps.reduce((a, b) => a + b, 0), steps }
  }

  it('hacia adelante nunca se detiene y deja la pantalla pedida al frente', () => {
    for (const from of [0, 13, -19]) {
      const { end, steps } = run(from, STEP * 2, 1)
      expect(end).toBeCloseTo(STEP * 2)
      expect(Math.min(...steps)).toBeGreaterThan(0)
    }
  })

  it('hacia atrás llega al destino y termina girando otra vez hacia adelante', () => {
    const { end, steps } = run(5, -STEP, 1)
    expect(end).toBeCloseTo(-STEP)
    expect(steps.at(-1)).toBeCloseTo(CRUISE * 0.016)
  })

  it('en pausa llega exacto, y un destino apenas adelante no hace retroceder', () => {
    expect(run(7, STEP, 0).end).toBeCloseTo(STEP)
    const near = run(STEP - 1, STEP, 1)
    expect(Math.min(...near.steps)).toBeGreaterThan(0)
    expect(frontIndex(near.end)).toBe(1)
  })

  it('en angosto frena con la pantalla centrada y corre entre dos, sin detenerse ni mover los destinos', () => {
    const speed = (angle: number) => (dwell(angle + 0.01, 0.6) - dwell(angle - 0.01, 0.6)) / 0.02
    expect(speed(0)).toBeCloseTo(0.4, 3)
    expect(speed(STEP / 2)).toBeCloseTo(1.6, 3)
    for (let a = 0; a < STEP; a += 0.5) expect(speed(a)).toBeGreaterThan(0)
    for (const a of [0, STEP, -STEP * 2, STEP * 1.5]) expect(dwell(a, 0.6)).toBeCloseTo(a)
    expect(undwell(dwell(13, 0.6), 0.6)).toBeCloseTo(13)
  })
})
