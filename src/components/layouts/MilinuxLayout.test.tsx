import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { caseStudies } from '../../content/cases'
import { getProject } from '../../content/projects'
import { LangProvider } from '../../i18n/LangProvider'
import MilinuxLayout from './MilinuxLayout'

const study = caseStudies.milinux!

function renderPage() {
  window.localStorage.setItem('lang', 'es')
  return render(
    <MemoryRouter>
      <LangProvider>
        <MilinuxLayout project={getProject('milinux')!} />
      </LangProvider>
    </MemoryRouter>,
  )
}

afterEach(() => vi.useRealTimers())

describe('MilinuxLayout', () => {
  it('saludar cambia a la pose hola con su frase, rota y vuelve a la mudanza', () => {
    vi.useFakeTimers()
    const { container } = renderPage()
    const hero = () => container.querySelector('section[aria-label="Lin"] [data-pose]')
    const say = screen.getByRole('button', { name: 'Saludar a Lin' })
    expect(hero()).toHaveAttribute('data-pose', 'mudanza')
    for (const text of ['Me creó Christian Estrada', 'elegir una distro', 'La mudanza de Diego', 'versión de prueba privada', 'Me creó']) {
      fireEvent.click(say)
      expect(screen.getByRole('status')).toHaveTextContent(text)
      expect(hero()).toHaveAttribute('data-pose', 'hola')
    }
    act(() => void vi.advanceTimersByTime(5000))
    expect(screen.getByRole('status')).toHaveTextContent('')
    expect(hero()).toHaveAttribute('data-pose', 'mudanza')
  })

  it('pausar marca la página completa', () => {
    const { container } = renderPage()
    const pause = screen.getByRole('button', { name: 'Pausar a Lin' })
    expect(pause).toHaveAttribute('aria-pressed', 'false')
    fireEvent.click(pause)
    expect(pause).toHaveAttribute('aria-pressed', 'true')
    expect(container.firstElementChild).toHaveAttribute('data-paused', 'true')
    expect(container.querySelectorAll('[data-pose]')).toHaveLength(4)
  })

  it('con movimiento reducido los sprites no se animan', async () => {
    const { readFileSync } = await vi.importActual<{ readFileSync: (p: string, e: 'utf8') => string }>('node:fs')
    const css = readFileSync('src/components/Lin/Lin.module.css', 'utf8')
    expect(css).toMatch(/prefers-reduced-motion: reduce\)\s*{\s*\.lin\s*{\s*animation: none/)
  })

  it('muestra créditos, cifras con su condición y todos los límites', () => {
    const { container } = renderPage()
    expect(screen.getByText(/La plataforma Mi Linux, Lin y la marca son de Christian Estrada/)).toBeInTheDocument()
    expect(screen.getByText(/esta versión de Lin todavía no es la final/)).toBeInTheDocument()
    for (const f of study.facts) expect(screen.getByText(f.source.es)).toBeInTheDocument()
    expect(container.querySelectorAll('#caso-limites li')).toHaveLength(study.limitations.es.length)
    expect(container.querySelectorAll('#caso-decisiones > ul > li')).toHaveLength(study.decisions.es.length)
  })
})
