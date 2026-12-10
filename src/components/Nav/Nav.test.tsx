import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LangProvider } from '../../i18n/LangProvider'
import Nav from './index'

const RealIO = window.IntersectionObserver

beforeEach(() => window.localStorage.setItem('lang', 'es'))
afterEach(() => {
  window.IntersectionObserver = RealIO
  document.getElementById('perfil')?.remove()
})

describe('Nav', () => {
  it('enlaza Perfil y Método', () => {
    render(
      <MemoryRouter>
        <LangProvider>
          <Nav />
        </LangProvider>
      </MemoryRouter>,
    )
    expect(screen.getByText('Perfil').closest('a')).toHaveAttribute('href', '/#perfil')
    expect(screen.getByText('Método').closest('a')).toHaveAttribute('href', '/#metodo')
  })

  it('aria-current sigue a la sección activa y se limpia al salir de todas', () => {
    let cb!: IntersectionObserverCallback
    window.IntersectionObserver = class {
      constructor(c: IntersectionObserverCallback) {
        cb = c
      }
      observe() {}
      disconnect() {}
    } as unknown as typeof IntersectionObserver
    const sec = document.createElement('section')
    sec.id = 'perfil'
    document.body.append(sec)
    render(
      <MemoryRouter>
        <LangProvider>
          <Nav />
        </LangProvider>
      </MemoryRouter>,
    )
    const link = screen.getByText('Perfil').closest('a')!
    const entry = (isIntersecting: boolean) => [{ isIntersecting, target: sec }] as unknown as IntersectionObserverEntry[]
    act(() => cb(entry(true), {} as IntersectionObserver))
    expect(link).toHaveAttribute('aria-current', 'location')
    act(() => cb(entry(false), {} as IntersectionObserver))
    expect(link).not.toHaveAttribute('aria-current')
  })
})
