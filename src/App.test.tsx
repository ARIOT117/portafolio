import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from './App'
import { resetIntroForTests } from './components/Intro/introStore'
import { LangProvider } from './i18n/LangProvider'

const folder = (slug: string) => document.querySelector<HTMLElement>(`[data-folder-slug="${slug}"]`)!

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <LangProvider>
        <App />
      </LangProvider>
    </MemoryRouter>,
  )
}

beforeAll(() => {
  // jsdom no trae matchMedia ni IntersectionObserver. Se simula reduced motion.
  window.matchMedia = ((query: string) => ({
    matches: query.includes('reduce'),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia
  class IO {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return []
    }
  }
  window.IntersectionObserver = IO as unknown as typeof IntersectionObserver
  window.HTMLElement.prototype.scrollIntoView = () => {}
})

beforeEach(() => {
  window.localStorage.setItem('lang', 'es')
  window.sessionStorage.setItem('intro-seen', '1')
  resetIntroForTests()
})

describe('Lin', () => {
  it('la home no monta a Lin ni su control', () => {
    renderAt('/')
    expect(screen.queryByText(/Lin\b/, { selector: 'button' })).not.toBeInTheDocument()
    expect(document.querySelector('[data-testid="lin-crossing"]')).toBeNull()
  })
})

const isFront = (slug: string) => folder(slug).hasAttribute('data-front')
/** La primera pulsación en una pantalla lateral la trae al frente; la segunda abre. */
function openFromRing(slug: string) {
  if (!isFront(slug)) fireEvent.click(folder(slug))
  fireEvent.click(folder(slug))
}

describe('carrusel y vista de proyecto', () => {
  // Es la primera en cargar los chunks diferidos (visor y layout): bajo carga tarda más que el 1 s por defecto.
  it('un clic en la pantalla lateral la trae al frente; otro abre su diálogo', async () => {
    renderAt('/')
    fireEvent.click(folder('gym-zong'))
    expect(isFront('gym-zong')).toBe(true)
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    fireEvent.click(folder('gym-zong'))
    const dialog = await screen.findByRole('dialog', { name: 'Gym Zong' }, { timeout: 8000 })
    expect(dialog).toHaveAttribute('aria-modal', 'true')
  }, 12000)

  it('Escape cierra la vista', async () => {
    renderAt('/')
    openFromRing('catstore')
    await screen.findByRole('dialog')
    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('al cerrar queda el mismo proyecto al frente, con el foco en él', async () => {
    renderAt('/')
    openFromRing('imoney')
    await screen.findByRole('dialog')
    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(isFront('imoney')).toBe(true)
    expect(folder('imoney')).toHaveFocus()
  })

  it('las flechas del carrusel cambian el pie y «Ver proyecto» abre ese proyecto', async () => {
    renderAt('/')
    fireEvent.click(screen.getByRole('button', { name: 'Proyecto siguiente' }))
    expect(isFront('lanza-proof')).toBe(true)
    fireEvent.click(await screen.findByRole('link', { name: 'Ver proyecto' }))
    expect(await screen.findByRole('dialog', { name: 'Lanza Proof' })).toBeInTheDocument()
  })

  it('Escape con un visor de imagen abierto no cierra el proyecto', async () => {
    renderAt('/')
    openFromRing('catstore')
    const dialog = await screen.findByRole('dialog')
    const lightbox = document.createElement('dialog')
    lightbox.setAttribute('open', '')
    dialog.appendChild(lightbox)
    fireEvent.keyDown(window, { key: 'Escape' })
    await new Promise((r) => setTimeout(r, 400))
    expect(dialog).toBeInTheDocument()
    lightbox.remove()
    fireEvent.keyDown(window, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })

  it('entrar directo a /p/catstore muestra la vista', async () => {
    renderAt('/p/catstore')
    expect(await screen.findByRole('dialog', { name: 'CATSTORE · Snacks and Cats' })).toBeInTheDocument()
    // La home queda montada debajo
    expect(folder('gym-zong')).toBeInTheDocument()
  })

  it('/en/p/ardang abre el diálogo en inglés, con <html lang> y un solo h1', async () => {
    renderAt('/en/p/ardang')
    const dialog = await screen.findByRole('dialog', { name: 'ARDANG' })
    expect(document.documentElement.lang).toBe('en')
    expect(within(dialog).getByRole('button', { name: 'Back to projects' })).toBeInTheDocument()
    expect(document.querySelectorAll('h1')).toHaveLength(1)
  })

  it('la home tiene un solo h1 y /en está en inglés', () => {
    renderAt('/en')
    expect(document.querySelectorAll('h1')).toHaveLength(1)
    expect(document.documentElement.lang).toBe('en')
    expect(screen.getByText('See projects')).toBeInTheDocument()
  })

  it('cambiar ES a EN en /p/ardang va a /en/p/ardang con el diálogo abierto', async () => {
    renderAt('/p/ardang')
    const dialog = await screen.findByRole('dialog')
    fireEvent.click(within(dialog).getByRole('button', { name: /^EN/ }))
    const en = await screen.findByRole('dialog', { name: 'ARDANG' })
    expect(within(en).getByRole('button', { name: /^EN/ })).toHaveAttribute('aria-pressed', 'true')
    expect(document.documentElement.lang).toBe('en')
  })

  it('un slug inválido muestra el aviso y un enlace a la home', async () => {
    renderAt('/p/no-existe')
    expect(await screen.findByText('No encontré ese proyecto.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: 'Ir al inicio' }).some((a) => a.getAttribute('href') === '/')).toBe(true)
  })

  it.each(['eclipse-rojo', 'gym-zong', 'apigym', 'imoney', 'catstore'])(
    'los enlaces externos de %s abren en pestaña nueva con rel seguro',
    async (slug) => {
      renderAt(`/p/${slug}`)
      const dialog = await screen.findByRole('dialog')
      // Solo los enlaces que salen del sitio; «Siguiente proyecto» es interno.
      // El layout carga diferido: se espera a que aparezcan los enlaces.
      const links = (await within(dialog).findAllByRole('link'))
        .filter((a) => /^https?:\/\//.test(a.getAttribute('href') ?? ''))
      expect(links.length).toBeGreaterThan(0)
      for (const a of links) {
        expect(a).toHaveAttribute('target', '_blank')
        expect(a).toHaveAttribute('rel', 'noopener noreferrer')
        expect(a.getAttribute('href')).toMatch(/^https:\/\//)
      }
    },
  )

  it('Eclipse Rojo muestra el premio', async () => {
    renderAt('/p/eclipse-rojo')
    expect((await screen.findAllByText(/1er lugar local/)).length).toBeGreaterThan(0)
  })

  it('iMoney muestra mi rol, enlaza solo la demo y marca el repositorio como privado', async () => {
    renderAt('/p/imoney')
    const dialog = await screen.findByRole('dialog', { name: 'iMoney' })
    expect(within(dialog).getByText('Programé la lectura de tickets con IA, con revisión antes de guardar')).toBeInTheDocument()
    expect(
      within(dialog).getByText('Programé los gastos hormiga, el alcance del dinero, los cambios de precio y dividir cuentas'),
    ).toBeInTheDocument()
    expect(within(dialog).getByText('Equipo: Adrian Robles, Jesús Castellanos y Diego Esparza')).toBeInTheDocument()
    const external = within(dialog)
      .getAllByRole('link')
      .filter((a) => /^https?:\/\//.test(a.getAttribute('href') ?? ''))
    expect(external.length).toBeGreaterThan(0)
    for (const a of external) expect(a).toHaveAttribute('href', 'https://imoney-demo.vercel.app')
    expect(within(dialog).queryByRole('link', { name: /github/i })).not.toBeInTheDocument()
    expect(within(dialog).getAllByText(/Repositorio privado/).length).toBeGreaterThan(0)
  })
})
