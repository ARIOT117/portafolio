import { render } from '@testing-library/react'
import { resetIntroForTests } from '../Intro/introStore'
import Tag from '.'
import { T } from './reveal'
import { STROKES } from './tagPaths'

describe('Tag', () => {
  beforeEach(() => {
    window.sessionStorage.setItem('intro-seen', '1')
    resetIntroForTests()
  })

  it('es decorativo y sin WebGL la firma se pinta sola', () => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
    vi.stubGlobal('IntersectionObserver', undefined)
    try {
      const first = render(<Tag />)
      vi.advanceTimersByTime(1000)
      const started = first.container.querySelector<SVGPathElement>('[data-stroke]')!.style.strokeDashoffset
      expect(Number(started)).toBeLessThan(1)
      first.unmount()
      // Abrir un proyecto a media firma y volver: sigue donde iba
      const { container } = render(<Tag />)
      expect(container.querySelector<SVGPathElement>('[data-stroke]')!.style.strokeDashoffset).toBe(started)
      expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
      const strokes = [...container.querySelectorAll<SVGPathElement>('[data-stroke]')]
      expect(strokes).toHaveLength(STROKES.length)
      expect(strokes.at(-1)!.style.visibility).toBe('hidden')
      vi.advanceTimersByTime(T.end * 1000 + 1000)
      for (const stroke of strokes) expect(stroke.style.strokeDashoffset).toBe('0')
      expect(container.querySelector('canvas')).toBeNull()
    } finally {
      vi.useRealTimers()
      vi.unstubAllGlobals()
    }
  })
})
