import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LangProvider } from '../../i18n/LangProvider'
import Nav from './index'

beforeEach(() => window.localStorage.setItem('lang', 'es'))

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
})
