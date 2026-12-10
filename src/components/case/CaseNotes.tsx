import { caseNotes } from '../../content/cases'
import type { ProjectSlug } from '../../content/projects'
import { Build } from '../motion/ScrollScene'
import CaseSheet from './CaseSheet'
import { DecisionList } from './Decisions'
import { LimitList } from './Limitations'
import s from './case.module.css'
import { Section, useL } from './shared'

/** «Ficha técnica» compacta de los proyectos que ya tenían su vista propia. */
export default function CaseNotes({ slug, tone = 'light' }: { slug: ProjectSlug; tone?: 'light' | 'dark' }) {
  const { lang, l } = useL()
  const n = caseNotes[slug]
  if (!n) return null
  return (
    <Section id="ficha-tecnica" title={l.sheet} tone={tone} className={s.notes}>
      <CaseSheet data={n} />
      <Build as="div" i={1}>
        <h3 className={s.label}>{l.decisions}</h3>
        <DecisionList items={n.decisions[lang].slice(0, 2)} />
      </Build>
      <Build as="div" i={2}>
        <h3 className={s.label}>{l.evidence}</h3>
        <LimitList items={n.evidence[lang]} />
      </Build>
      <Build as="div" i={3}>
        <h3 className={s.label}>{l.limits}</h3>
        <LimitList items={n.limitations[lang]} />
      </Build>
    </Section>
  )
}
