import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LangProvider } from '../../i18n/LangProvider'
import { resetIntroForTests } from '../Intro/introStore'
import Footer from '../Footer'
import LinGate, { LIN_DELAY_MS } from './LinGate'

const m = vi.hoisted(() => ({ reduced: false }))
vi.mock('../../styles/motion', () => ({ useReducedMotionSafe: () => m.reduced }))
vi.mock('./Lin', async () => {
  const { useEffect } = await import('react')
  const { markLinCrossed } = await import('./linPrefs')
  return {
    default: ({ onDone }: { onDone: () => void }) => {
      useEffect(() => markLinCrossed(), [])
      return <button onClick={onDone}>lin</button>
    },
  }
})

function mount(projectOpen = false) {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] })
  return render(
    <MemoryRouter>
      <LangProvider>
        <LinGate projectOpen={projectOpen} />
      </LangProvider>
    </MemoryRouter>,
  )
}

/** Deja pasar el retraso de Lin (timers falsos desde mount) y vuelve a los reales para el import diferido. */
async function wait() {
  await act(async () => {
    vi.advanceTimersByTime(LIN_DELAY_MS)
  })
  vi.useRealTimers()
}

beforeEach(() => {
  m.reduced = false
  window.localStorage.clear()
  window.sessionStorage.clear()
  window.sessionStorage.setItem('intro-seen', '1')
  resetIntroForTests()
})

describe('LinGate', () => {
  it('no se monta ni cruza con movimiento reducido', async () => {
    m.reduced = true
    mount()
    await wait()
    expect(screen.queryByText('lin')).not.toBeInTheDocument()
    expect(window.sessionStorage.getItem('lin-crossed')).toBeNull()
  })

  it('cruza una sola vez por sesión', async () => {
    const first = mount()
    await wait()
    expect(await screen.findByText('lin')).toBeInTheDocument()
    first.unmount()
    mount()
    await wait()
    expect(screen.queryByText('lin')).not.toBeInTheDocument()
  })

  it('no sale si Lin está oculto o hay un proyecto abierto', async () => {
    window.localStorage.setItem('lin-hidden', '1')
    mount()
    await wait()
    expect(screen.queryByText('lin')).not.toBeInTheDocument()
    window.localStorage.clear()
    mount(true)
    await wait()
    expect(screen.queryByText('lin')).not.toBeInTheDocument()
  })

  it('se desmonta cuando termina el cruce', async () => {
    mount()
    await wait()
    fireEvent.click(await screen.findByText('lin'))
    expect(screen.queryByText('lin')).not.toBeInTheDocument()
  })

  it('si sessionStorage y localStorage lanzan, la página no se rompe y Lin no sale', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('bloqueado')
    })
    render(
      <MemoryRouter>
        <LangProvider>
          <LinGate projectOpen={false} />
          <Footer />
        </LangProvider>
      </MemoryRouter>,
    )
    fireEvent.click(screen.getByRole('button', { name: 'Ocultar a Lin' }))
    expect(screen.getByRole('button', { name: 'Mostrar a Lin' })).toBeInTheDocument()
    expect(screen.queryByText('lin')).not.toBeInTheDocument()
    vi.restoreAllMocks()
  })

  it('si se activa «reducir movimiento» a medio cruce, Lin se va', async () => {
    const { rerender } = mount()
    await wait()
    expect(await screen.findByText('lin')).toBeInTheDocument()
    m.reduced = true
    rerender(
      <MemoryRouter>
        <LangProvider>
          <LinGate projectOpen={false} />
        </LangProvider>
      </MemoryRouter>,
    )
    expect(screen.queryByText('lin')).not.toBeInTheDocument()
  })
})
