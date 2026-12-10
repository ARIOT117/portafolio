import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LangProvider } from '../../i18n/LangProvider'
import Method from './index'

beforeEach(() => window.localStorage.setItem('lang', 'es'))

const audit = {
  runId: 'r1',
  date: '2026-12-01',
  commit: 'abc123',
  facts: [{ value: '100', label: { es: 'Accesibilidad', en: 'Accessibility' } }],
}

const renderMethod = (a?: typeof audit | null) =>
  render(
    <MemoryRouter>
      <LangProvider>
        <Method audit={a} />
      </LangProvider>
    </MemoryRouter>,
  )

describe('Method', () => {
  it('muestra 5 pasos y oculta la auditoría sin datos', () => {
    renderMethod(null)
    expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(5)
    expect(screen.queryByText(/Lanza Proof/)).not.toBeInTheDocument()
  })

  it('con auditoría muestra cifras y la línea de corrida', () => {
    renderMethod(audit)
    expect(screen.getByText('100')).toBeInTheDocument()
    expect(screen.getByText(/Corrida r1 · 2026-12-01 · commit abc123/)).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /Lanza Proof/ })).toBeInTheDocument()
  })
})
