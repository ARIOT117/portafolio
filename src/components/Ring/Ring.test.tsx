import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router'
import { LangProvider } from '../../i18n/LangProvider'
import Ring from '.'

beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('reduce'),
    media: query,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
  })) as unknown as typeof window.matchMedia
  window.IntersectionObserver = class {
    observe() {}
    disconnect() {}
  } as unknown as typeof IntersectionObserver
  window.PointerEvent = class extends MouseEvent {
    pointerId = 1
    pointerType = 'mouse'
  } as unknown as typeof PointerEvent
  HTMLElement.prototype.setPointerCapture = () => {}
})

function Path() {
  return <p data-testid="path">{useLocation().pathname}</p>
}

it('tras arrastrar, el clic del arrastre no abre y el primer Enter sí', () => {
  window.localStorage.setItem('lang', 'es')
  const { container } = render(
    <MemoryRouter>
      <LangProvider>
        <Ring />
        <Path />
      </LangProvider>
    </MemoryRouter>,
  )
  const faces = () => container.querySelectorAll<HTMLAnchorElement>('a[data-folder-slug]')
  const drag = () => {
    const face = faces()[0]!
    fireEvent.pointerDown(face, { clientX: 500, button: 0 })
    fireEvent.pointerMove(face, { clientX: 480 })
    fireEvent.pointerMove(face, { clientX: 300 })
    fireEvent.pointerUp(face, { clientX: 300 })
  }
  drag()
  const front = () => container.querySelector<HTMLAnchorElement>('a[data-front]')!
  fireEvent.click(front(), { detail: 1 })
  expect(screen.getByTestId('path')).toHaveTextContent(/^\/$/)
  drag()
  const slug = front().dataset.folderSlug
  fireEvent.click(front(), { detail: 0 }) // Enter
  expect(screen.getByTestId('path')).toHaveTextContent(`/p/${slug}`)
})
