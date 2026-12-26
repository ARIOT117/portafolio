import { act, render } from '@testing-library/react'
import Signature from './Signature'

describe('Signature', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('es decorativa y sin IntersectionObserver queda completa', () => {
    vi.stubGlobal('IntersectionObserver', undefined)
    const { container } = render(<Signature />)
    expect(container.firstChild).toHaveAttribute('aria-hidden', 'true')
    expect(container.firstChild).not.toHaveAttribute('data-paint')
  })

  it('espera a verse, se pinta una vez y al volver a montar ya está completa', () => {
    let notify!: (ratio: number) => void
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(callback: IntersectionObserverCallback) {
          notify = (ratio) =>
            callback([{ isIntersecting: ratio > 0, intersectionRatio: ratio } as IntersectionObserverEntry], this as never)
        }
        observe() {}
        disconnect() {}
      },
    )
    const first = render(<Signature />)
    act(() => notify(0.1))
    expect(first.container.firstChild).toHaveAttribute('data-paint', 'wait')
    act(() => notify(0.5))
    expect(first.container.firstChild).toHaveAttribute('data-paint', 'draw')
    first.unmount()
    expect(render(<Signature />).container.firstChild).not.toHaveAttribute('data-paint')
  })
})
