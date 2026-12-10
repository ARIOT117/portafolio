import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { projects } from '../../content/projects'
import { LangProvider } from '../../i18n/LangProvider'
import { useT } from '../../i18n/context'
import ProjectIndex from './index'

function Switch() {
  const { setLang } = useT()
  return <button onClick={() => setLang('en')}>en</button>
}

function renderIndex() {
  return render(
    <MemoryRouter>
      <LangProvider>
        <Switch />
        <ProjectIndex />
      </LangProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => window.localStorage.setItem('lang', 'es'))

describe('ProjectIndex', () => {
  it('lista los proyectos en orden con enlace a /p/<slug>', () => {
    renderIndex()
    const rows = within(screen.getByRole('list', { name: 'Índice' })).getAllByRole('link')
    expect(rows).toHaveLength(projects.length)
    rows.forEach((a, i) => {
      expect(a).toHaveAttribute('href', `/p/${projects[i]!.slug}`)
      expect(a).toHaveTextContent(String(i + 1).padStart(2, '0'))
    })
  })

  it('muestra el estado y cambia al inglés', () => {
    renderIndex()
    expect(screen.getByText('En desarrollo · v2.0')).toBeInTheDocument()
    fireEvent.click(screen.getByText('en'))
    expect(screen.getByText('In development · v2.0')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Index' })).toBeInTheDocument()
  })
})
