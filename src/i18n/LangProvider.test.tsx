import { act, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { LangProvider } from './LangProvider'
import { useT } from './context'
import { langOfPath, localePath, stripLocale } from './localePath'

function Probe() {
  const { t, lang, setLang } = useT()
  const location = useLocation()
  return (
    <>
      <p data-testid="lang">{lang}</p>
      <p data-testid="text">{t.hero.ctaProjects}</p>
      <p data-testid="url">{location.pathname + location.hash}</p>
      <p data-testid="bg">{(location.state as { backgroundLocation?: { pathname: string } } | null)?.backgroundLocation?.pathname}</p>
      <button onClick={() => setLang(lang === 'es' ? 'en' : 'es')}>toggle</button>
    </>
  )
}

function renderAt(entry: string | { pathname: string; hash?: string; state?: unknown }) {
  render(
    <MemoryRouter initialEntries={[entry]}>
      <LangProvider>
        <Probe />
      </LangProvider>
    </MemoryRouter>,
  )
}

describe('localePath', () => {
  it('español sin prefijo, inglés bajo /en', () => {
    expect(localePath('es', '/')).toBe('/')
    expect(localePath('es', '/p/ardang')).toBe('/p/ardang')
    expect(localePath('en', '/')).toBe('/en')
    expect(localePath('en', '/p/ardang')).toBe('/en/p/ardang')
  })

  it('stripLocale y langOfPath hacen el camino inverso', () => {
    expect(stripLocale('/en')).toBe('/')
    expect(stripLocale('/en/p/ardang')).toBe('/p/ardang')
    expect(stripLocale('/p/ardang')).toBe('/p/ardang')
    expect(langOfPath('/en')).toBe('en')
    expect(langOfPath('/p/ardang')).toBe('es')
    expect(langOfPath('/entrada')).toBe('es')
  })
})

describe('i18n', () => {
  it('/ es español y /en es inglés, con <html lang>', () => {
    renderAt('/en')
    expect(screen.getByTestId('text')).toHaveTextContent('See projects')
    expect(document.documentElement.lang).toBe('en')
  })

  it('sin prefijo se queda en español', () => {
    renderAt('/')
    expect(screen.getByTestId('text')).toHaveTextContent('Ver proyectos')
    expect(document.documentElement.lang).toBe('es')
  })

  it('setLang conserva la ruta, el hash y el fondo del diálogo', () => {
    renderAt({
      pathname: '/p/ardang',
      hash: '#x',
      state: { backgroundLocation: { pathname: '/', search: '', hash: '#proyectos', state: null, key: 'k' } },
    })
    act(() => screen.getByText('toggle').click())
    expect(screen.getByTestId('url')).toHaveTextContent('/en/p/ardang#x')
    expect(screen.getByTestId('bg')).toHaveTextContent('/en')
    expect(screen.getByTestId('lang')).toHaveTextContent('en')
    act(() => screen.getByText('toggle').click())
    expect(screen.getByTestId('url')).toHaveTextContent('/p/ardang#x')
    expect(screen.getByTestId('bg')).toHaveTextContent('/')
  })
})
