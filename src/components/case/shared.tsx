import { useEffect, useState, type ReactNode, type RefObject } from 'react'
import { useT } from '../../i18n/context'
import { Build, ScrollScene } from '../motion/ScrollScene'
import s from './case.module.css'

export const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ')

const L = {
  es: {
    status: 'Estado', type: 'Tipo', year: 'Año', code: 'Código',
    problem: 'El problema', goal: 'El objetivo', part: 'Mi participación',
    decisions: 'Decisiones', architecture: 'Arquitectura', layer: 'Capa',
    challenges: 'Desafíos y soluciones', challenge: 'Desafío', solution: 'Solución',
    stack: 'Stack y por qué', facts: 'Resultados verificables', tested: 'Cómo se probó',
    gallery: 'Galería', limits: 'Límites conocidos', sheet: 'Ficha técnica', evidence: 'Evidencia',
    ai: 'Ilustración generada con IA', enlarge: 'Ampliar imagen', close: 'Cerrar',
  },
  en: {
    status: 'Status', type: 'Type', year: 'Year', code: 'Code',
    problem: 'The problem', goal: 'The goal', part: 'My part',
    decisions: 'Decisions', architecture: 'Architecture', layer: 'Layer',
    challenges: 'Challenges and solutions', challenge: 'Challenge', solution: 'Solution',
    stack: 'Stack and why', facts: 'Verifiable results', tested: 'How it was tested',
    gallery: 'Gallery', limits: 'Known limits', sheet: 'Technical sheet', evidence: 'Evidence',
    ai: 'AI-generated illustration', enlarge: 'Enlarge image', close: 'Close',
  },
}

/** Idioma activo y etiquetas de UI de las vistas de caso. */
export function useL() {
  const { lang } = useT()
  return { lang, l: L[lang] }
}

/** Sección con h2 y construcción por scroll. `id` es el ancla de la página. */
export function Section({ id, title, tone, wide, className, children }: { id: string; title: string; tone?: 'light' | 'dark'; wide?: boolean; className?: string; children: ReactNode }) {
  return (
    <ScrollScene as="section" erase={false} id={id} aria-labelledby={`${id}-h`} className={cx(s.sec, wide && s.wide, className)} data-tone={tone}>
      <Build as="h2" id={`${id}-h`} className={s.h2}>{title}</Build>
      {children}
    </ScrollScene>
  )
}

/** `true` cuando el elemento entra al visor (una sola vez). Sin IntersectionObserver ya es `true`. */
export function useSeen(ref: RefObject<HTMLElement | null>, threshold: number) {
  const [seen, setSeen] = useState(typeof IntersectionObserver === 'undefined')
  useEffect(() => {
    const el = ref.current
    if (seen || !el) return
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) setSeen(true)
    }, { threshold })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, seen, threshold])
  return seen
}
