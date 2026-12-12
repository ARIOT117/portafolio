import { act, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LangProvider } from '../../i18n/LangProvider'
import { resetIntroForTests } from '../Intro/introStore'
import LinGate, { LIN_DELAY_MS } from './LinGate'

const m = vi.hoisted(() => ({ reduced: false }))
vi.mock('../../styles/motion', () => ({ useReducedMotionSafe: () => m.reduced }))
vi.mock('./Lin', () => ({ default: () => <button>lin</button> }))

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
})
