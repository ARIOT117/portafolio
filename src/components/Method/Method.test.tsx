import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LangProvider } from '../../i18n/LangProvider'
import Method from './index'

beforeEach(() => window.localStorage.setItem('lang', 'es'))

describe('Method', () => {
  it('muestra 3 líneas, sin numeración ni bloque de auditoría', () => {
    render(
      <MemoryRouter>
        <LangProvider>
          <Method />
        </LangProvider>
      </MemoryRouter>,
    )
    expect(screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent)).toEqual([
      'Leer antes de tocar',
      'Pruebas que intentan romperlo',
      'Entrega con evidencia',
    ])
    expect(screen.queryByText(/Lanza Proof/)).not.toBeInTheDocument()
  })
})
