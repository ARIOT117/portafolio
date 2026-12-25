import { caseNotes } from '../../content/cases'
import { getProject, type ProjectSlug } from '../../content/projects'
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
      <CaseSheet data={n} project={getProject(slug)!} />
      <Build as="div" i={1} className={s.notesBody}>
        <h3 className={s.h3}>{l.decisions}</h3>
        <DecisionList items={n.decisions[lang].slice(0, 2)} level={4} />
        <h3 className={s.h3}>{l.evidence}</h3>
        <LimitList items={n.evidence[lang]} />
        <h3 className={s.h3}>{l.limits}</h3>
        <LimitList items={n.limitations[lang]} />
      </Build>
    </Section>
  )
}
