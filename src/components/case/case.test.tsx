import { render, screen } from '@testing-library/react'
import type { ComponentType } from 'react'
import { MemoryRouter } from 'react-router'
import { caseNotes, caseStudies } from '../../content/cases'
import { getProject, type Project, type ProjectSlug } from '../../content/projects'
import { LangProvider } from '../../i18n/LangProvider'
import CaseLayout from '../layouts/CaseLayout'
import CaseNotes from './CaseNotes'

/** Claves = archivos reales bajo public/ (Vite resuelve el glob al compilar). */
const publicImages = Object.keys(import.meta.glob('/public/projects/**/*.webp'))

const layoutOf: Record<string, ComponentType<{ project: Project }>> = {
  ardang: CaseLayout,
  'lanza-proof': CaseLayout,
  lanza: CaseLayout,
}

function renderIn(node: React.ReactNode) {
  window.localStorage.setItem('lang', 'es')
  return render(
    <MemoryRouter>
      <LangProvider>{node}</LangProvider>
    </MemoryRouter>,
  )
}

beforeEach(() => window.localStorage.clear())

// Mi Linux tiene landing propia: se prueba en layouts/MilinuxLayout.test.tsx
describe.each(Object.entries(caseStudies).filter(([slug]) => slug !== 'milinux'))('caso %s', (slug, study) => {
  it('pinta todas sus secciones', () => {
    const { container } = renderIn(<>{(() => { const L = layoutOf[slug]!; return <L project={getProject(slug)!} /> })()}</>)
    expect(screen.getByRole('heading', { name: 'El problema' })).toBeInTheDocument()
    expect(container.querySelectorAll('#caso-decisiones li')).toHaveLength(study!.decisions.es.length)
    if (study!.architecture) {
      const fig = container.querySelector('#caso-arquitectura figure')!
      expect(fig.querySelector('figcaption')).toHaveTextContent(study!.architecture.title.es)
      expect(fig.querySelectorAll('ol li')).toHaveLength(study!.architecture.layers.length)
    }
    for (const f of study!.facts) expect(screen.getByText(f.source.es)).toBeInTheDocument()
    expect(container.querySelectorAll('#caso-limites li')).toHaveLength(study!.limitations.es.length)
  })

  it('cada imagen existe en public/ y declara su tamaño', () => {
    for (const m of study!.media) {
      expect(publicImages, m.src).toContain(`/public${m.src}`)
      expect(m.width).toBeGreaterThan(0)
      expect(m.height).toBeGreaterThan(0)
    }
  })
})

describe('CaseNotes', () => {
  it.each(Object.keys(caseNotes) as ProjectSlug[])('muestra la ficha de %s', (slug) => {
    renderIn(<CaseNotes slug={slug} />)
    expect(screen.getByRole('heading', { name: 'Ficha técnica' })).toBeInTheDocument()
    expect(screen.getByText('Estado')).toBeInTheDocument()
  })

  it.each([
    ['es', 'Proyecto mío de principio a fin. Ideas, QA y propuestas de diseño: Irvin Chavez y Diego Soto.'],
    ['en', 'My project end to end. Ideas, QA and design proposals: Irvin Chavez and Diego Soto.'],
  ])('muestra los créditos de Gym Zong en %s', (lang, credits) => {
    window.localStorage.setItem('lang', lang)
    render(
      <MemoryRouter initialEntries={[lang === 'en' ? '/en' : '/']}>
        <LangProvider>
          <CaseNotes slug="gym-zong" />
        </LangProvider>
      </MemoryRouter>,
    )
    expect(screen.getByText(credits)).toBeInTheDocument()
  })
})
