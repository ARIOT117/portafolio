import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LangProvider } from '../../i18n/LangProvider'
import CaseLayout from '../layouts/CaseLayout'
import { getProject } from '../../content/projects'

beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  })) as unknown as typeof window.matchMedia
})
beforeEach(() => window.localStorage.setItem('lang', 'es'))

const renderCase = (slug: string) =>
  render(
    <MemoryRouter>
      <LangProvider>
        <CaseLayout project={getProject(slug)!} />
      </LangProvider>
    </MemoryRouter>,
  )

describe('auditoría del portafolio', () => {
  it('está en el caso de Lanza Proof con cifras, corrida y condiciones', () => {
    renderCase('lanza-proof')
    expect(screen.getByRole('heading', { name: 'Este portafolio, revisado con Lanza Proof' })).toBeInTheDocument()
    expect(screen.getByText('91 → 96')).toBeInTheDocument()
    expect(screen.getByText(/Corrida 971e01 · 2026-12-25 · commit 1f770c1/)).toBeInTheDocument()
    expect(screen.getByText(/Medianas de 5 corridas sobre el sitio publicado/)).toBeInTheDocument()
  })

  it('no sale en los otros casos', () => {
    renderCase('lanza')
    expect(screen.queryByRole('heading', { name: /revisado con Lanza Proof/ })).not.toBeInTheDocument()
  })
})
