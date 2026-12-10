import { render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { skills } from '../../content/home'
import { LangProvider } from '../../i18n/LangProvider'
import Profile from './index'

beforeEach(() => window.localStorage.setItem('lang', 'es'))

describe('Profile', () => {
  it('muestra las 9 competencias con enlaces a sus proyectos', () => {
    render(
      <MemoryRouter>
        <LangProvider>
          <Profile />
        </LangProvider>
      </MemoryRouter>,
    )
    expect(screen.getByRole('heading', { level: 2, name: 'Perfil' })).toBeInTheDocument()
    const rows = screen.getAllByRole('listitem').filter((li) => li.querySelector('ul'))
    expect(rows).toHaveLength(9)
    rows.forEach((row, i) => {
      const links = within(row).getAllByRole('link')
      expect(links.map((a) => a.getAttribute('href'))).toEqual(skills[i]!.projects.map((s) => `/p/${s}`))
    })
  })
})
