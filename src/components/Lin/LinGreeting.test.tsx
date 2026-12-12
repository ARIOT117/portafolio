import { act, fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { LangProvider } from '../../i18n/LangProvider'
import LinGreeting from './LinGreeting'

let reduced = false
vi.mock('../../styles/motion', async (orig) => ({
  ...(await orig<object>()),
  useReducedMotionSafe: () => reduced,
}))

function renderLin() {
  return render(
    <MemoryRouter>
      <LangProvider>
        <LinGreeting />
      </LangProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => {
  reduced = false
  window.sessionStorage.clear()
  vi.useFakeTimers()
})
afterEach(() => vi.useRealTimers())

describe('LinGreeting', () => {
  it('saludar es repetible y rota las cuatro frases y reacciones', () => {
    const { container } = renderLin()
    const status = screen.getByRole('status')
    expect(status).toHaveTextContent('')
    const say = screen.getByRole('button', { name: 'Saludar a Lin' })
    const expected: [string, string][] = [
      ['Me creó Christian Estrada', 'wave'],
      ['elegir una distro', 'think'],
      ['La mudanza de Diego', 'cheer'],
      ['versión de prueba privada', 'dizzy'],
      ['Me creó Christian Estrada', 'wave'],
    ]
    for (const [text, anim] of expected) {
      fireEvent.click(say)
      expect(status).toHaveTextContent(text)
      expect(container.querySelector('svg')).toHaveAttribute('data-anim', anim)
    }
  })

  it('pausar pone aria-pressed y detiene las animaciones', () => {
    const { container } = renderLin()
    const pause = screen.getByRole('button', { name: 'Pausar a Lin' })
    expect(pause).toHaveAttribute('aria-pressed', 'false')
    expect(container.querySelector('svg')).toHaveAttribute('data-anim', 'idle')
    fireEvent.click(pause)
    const resume = screen.getByRole('button', { name: 'Reanudar a Lin' })
    expect(resume).toHaveAttribute('aria-pressed', 'true')
    expect(container.querySelector('svg')).toHaveAttribute('data-anim', 'still')
  })

  it('cruza una vez por sesión tras 1.5 s', () => {
    const first = renderLin()
    act(() => void vi.advanceTimersByTime(1600))
    expect(screen.getByTestId('lin-crossing')).toHaveAttribute('aria-hidden', 'true')
    first.unmount()
    renderLin()
    act(() => void vi.advanceTimersByTime(1600))
    expect(screen.queryByTestId('lin-crossing')).not.toBeInTheDocument()
  })

  it('con movimiento reducido no cruza y los botones solo cambian estado y frase', () => {
    reduced = true
    const { container } = renderLin()
    act(() => void vi.advanceTimersByTime(3000))
    expect(screen.queryByTestId('lin-crossing')).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Saludar a Lin' }))
    expect(screen.getByRole('status')).toHaveTextContent('Me creó Christian Estrada')
    expect(container.querySelector('svg')).toHaveAttribute('data-anim', 'still')
    expect(container.querySelector('svg')).toHaveAttribute('data-mood', 'happy')
  })

  it('pausado no cruza', () => {
    renderLin()
    fireEvent.click(screen.getByRole('button', { name: 'Pausar a Lin' }))
    act(() => void vi.advanceTimersByTime(3000))
    expect(screen.queryByTestId('lin-crossing')).not.toBeInTheDocument()
  })
})
