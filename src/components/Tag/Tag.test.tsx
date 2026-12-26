import { act, cleanup, fireEvent, render } from '@testing-library/react'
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
      // jsdom se presenta como Safari: solo la imagen
      expect(container.querySelector('video')).toBeNull()
      expect(container.querySelector('img')).not.toBeNull()
    } finally {
      vi.useRealTimers()
      vi.unstubAllGlobals()
    }
  })

  describe('muñeco grabado', () => {
    const play = vi.fn<() => Promise<void>>()
    const pause = vi.fn()

    beforeEach(() => {
      vi.useFakeTimers({ toFake: ['requestAnimationFrame', 'cancelAnimationFrame', 'performance'] })
      vi.stubGlobal('IntersectionObserver', undefined)
      vi.spyOn(navigator, 'vendor', 'get').mockReturnValue('Google Inc.')
      play.mockReset().mockResolvedValue()
      vi.spyOn(HTMLMediaElement.prototype, 'play').mockImplementation(play)
      vi.spyOn(HTMLMediaElement.prototype, 'pause').mockImplementation(pause)
    })
    afterEach(() => {
      // Desmontar antes de quitar los dobles: jsdom no implementa pause()
      cleanup()
      vi.useRealTimers()
      vi.unstubAllGlobals()
      vi.restoreAllMocks()
    })

    // Cada carga de página empieza la coreografía desde cero
    const fresh = async () => {
      vi.resetModules()
      const { default: Fresh } = await import('.')
      const intro = await import('../Intro/introStore')
      intro.resetIntroForTests()
      return Fresh
    }
    const offset = (el: Element) => el.querySelector<SVGPathElement>('[data-stroke]')!.style.strokeDashoffset

    it('la firma sigue el reloj del video y al volver a montar arranca donde iba', async () => {
      const Fresh = await fresh()
      const first = render(<Fresh />)
      const video = first.container.querySelector('video')!
      expect(video.muted).toBe(true)
      expect(play).toHaveBeenCalled()
      vi.advanceTimersByTime(3000)
      expect(offset(first.container)).toBe('1')
      video.currentTime = 3
      vi.advanceTimersByTime(100)
      expect(offset(first.container)).toBe('0')
      first.unmount()
      expect(first.container.querySelector('video')).toBeNull()

      const { container } = render(<Fresh />)
      expect(container.querySelector('video')!.currentTime).toBe(3)
      act(() => void container.querySelector('video')!.dispatchEvent(new Event('ended')))
      for (const stroke of container.querySelectorAll<SVGPathElement>('[data-stroke]')) {
        expect(stroke.style.strokeDashoffset).toBe('0')
      }
    })

    it.each([
      ['falla el video', () => {}],
      ['play() se rechaza', () => play.mockRejectedValue(new DOMException('', 'NotAllowedError'))],
    ])('si %s queda la imagen y la firma se pinta sola', async (name, arrange) => {
      arrange()
      const Fresh = await fresh()
      const { container } = render(<Fresh />)
      if (name === 'falla el video') fireEvent.error(container.querySelector('video')!)
      await act(async () => {})
      expect(container.querySelector('video')).toBeNull()
      expect(container.querySelector('img')).not.toBeNull()
      vi.advanceTimersByTime(T.end * 1000 + 1000)
      expect(offset(container)).toBe('0')
    })
  })
})
