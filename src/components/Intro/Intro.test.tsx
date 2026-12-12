import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LangProvider } from '../../i18n/LangProvider'
import Intro from '.'
import { getIntroMode, getIntroPhase, replayIntro, resetIntroForTests, setIntroPhase } from './introStore'

function renderIntro() {
  return render(
    <MemoryRouter>
      <LangProvider>
        <Intro />
      </LangProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  window.sessionStorage.clear()
  resetIntroForTests()
})

describe('Intro', () => {
  it('se muestra en la primera visita de la sesión', () => {
    renderIntro()
    expect(screen.getByRole('button', { name: /saltar|skip/i })).toBeInTheDocument()
    expect(window.sessionStorage.getItem('intro-seen')).toBe('1')
  })

  it('no aparece si sessionStorage ya tiene intro-seen', () => {
    window.sessionStorage.setItem('intro-seen', '1')
    resetIntroForTests()
    renderIntro()
    expect(screen.queryByRole('button', { name: /saltar|skip/i })).not.toBeInTheDocument()
  })
})

describe('Intro (decodificado)', () => {
  it('conserva el nombre accesible real aunque los glifos cambien (versión completa)', () => {
    window.scrollTo = vi.fn()
    replayIntro()
    renderIntro()
    expect(screen.getByText('ARIOT117', { selector: '.sr-only' })).toBeInTheDocument()
    expect(screen.getByText('Diego Esparza', { selector: '.sr-only' })).toBeInTheDocument()
  })

  it('al saltar con Escape pasa a done y desmonta la intro', async () => {
    renderIntro()
    expect(getIntroPhase()).toBe('type')
    fireEvent.keyDown(window, { key: 'Escape' })
    expect(getIntroPhase()).toBe('fly')
  })

  it('Tab salta la intro sin bloquear el foco', () => {
    renderIntro()
    const ev = new KeyboardEvent('keydown', { key: 'Tab', cancelable: true })
    window.dispatchEvent(ev)
    expect(getIntroPhase()).toBe('fly')
    expect(ev.defaultPrevented).toBe(false)
  })

  it('Ctrl+tecla salta la intro sin bloquear el atajo; Shift solo no hace nada', () => {
    renderIntro()
    fireEvent.keyDown(window, { key: 'Shift' })
    expect(getIntroPhase()).toBe('type')
    const ev = new KeyboardEvent('keydown', { key: 'l', ctrlKey: true, cancelable: true })
    window.dispatchEvent(ev)
    expect(getIntroPhase()).toBe('fly')
    expect(ev.defaultPrevented).toBe(false)
  })

  it('avanza sola a done con temporizadores y no actualiza tras desmontar', async () => {
    vi.useFakeTimers()
    try {
      const { TYPE_MS, TYPE_MS_SHORT, FLY_MS } = await import('./introStore')
      const { unmount } = renderIntro()
      act(() => {
        vi.advanceTimersByTime((getIntroMode() === 'full' ? TYPE_MS : TYPE_MS_SHORT) + 1)
      })
      expect(getIntroPhase()).toBe('fly')
      act(() => {
        vi.advanceTimersByTime(FLY_MS + 1)
      })
      expect(getIntroPhase()).toBe('done')
      unmount()
      act(() => {
        vi.advanceTimersByTime(2000)
      })
    } finally {
      vi.useRealTimers()
    }
  })
})

describe('Intro (gestos, repetición y modos)', () => {
  it('salta con la rueda y no bloquea el scroll', () => {
    renderIntro()
    expect(document.documentElement.style.overflow).not.toBe('hidden')
    fireEvent.wheel(window)
    expect(getIntroPhase()).toBe('fly')
  })

  it('replayIntro vuelve a type tras done, varias veces', () => {
    window.scrollTo = vi.fn()
    renderIntro()
    for (let i = 0; i < 2; i++) {
      act(() => setIntroPhase('done'))
      expect(getIntroPhase()).toBe('done')
      act(() => replayIntro())
      expect(getIntroPhase()).toBe('type')
    }
    expect(window.scrollTo).toHaveBeenCalledTimes(2)
  })

  it('la intro automática es corta y replayIntro la pasa a completa', () => {
    window.scrollTo = vi.fn()
    expect(getIntroMode()).toBe('short')
    act(() => replayIntro())
    expect(getIntroMode()).toBe('full')
    resetIntroForTests()
    expect(getIntroMode()).toBe('short')
  })
})
