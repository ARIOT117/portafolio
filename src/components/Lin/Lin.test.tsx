import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LangProvider } from '../../i18n/LangProvider'
import Footer from '../Footer'
import Lin from './Lin'

function renderAt(path: string, node: React.ReactNode) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LangProvider>{node}</LangProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => window.localStorage.clear())

describe('Lin', () => {
  it.each([
    ['/', 'Ver el caso', '/p/milinux'],
    ['/en', 'See the case', '/en/p/milinux'],
  ])('el globo en %s enlaza al caso en su idioma', (path, label, href) => {
    renderAt(path, <Lin onDone={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: /Lin/ }))
    expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', href)
  })

  it('Escape cierra el globo', () => {
    renderAt('/', <Lin onDone={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: /Lin/ }))
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })
})

describe('control de Lin en el Footer', () => {
  it('guarda la preferencia en localStorage', () => {
    renderAt('/', <Footer />)
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar a Lin' }))
    expect(window.localStorage.getItem('lin-hidden')).toBe('1')
    fireEvent.click(screen.getByRole('button', { name: 'Mostrar a Lin' }))
    expect(window.localStorage.getItem('lin-hidden')).toBeNull()
  })
})
