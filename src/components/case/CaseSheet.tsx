import type { ReactNode } from 'react'
import type { CaseNotes, CaseStudy } from '../../content/cases'
import type { Project } from '../../content/projects'
import { useProjectText } from '../../content/useProjectText'
import { useT } from '../../i18n/context'
import { Build } from '../motion/ScrollScene'
import s from './case.module.css'
import { useL } from './shared'

type SheetData = Pick<CaseStudy | CaseNotes, 'status' | 'type' | 'year' | 'code'>

function Row({ k, children }: { k: string; children: ReactNode }) {
  return (
    <>
      <dt>{k}</dt>
      <dd>{children}</dd>
    </>
  )
}

function ProjectRows({ project }: { project: Project }) {
  const { t } = useT()
  const { l } = useL()
  const text = useProjectText(project)
  return (
    <>
      <Row k={t.projects.role}>
        {text.role.map((r) => (
          <span key={r}>{r}</span>
        ))}
      </Row>
      <Row k={t.projects.stack}>{project.stack.join(', ')}</Row>
      {project.team && <Row k={t.projects.team}>{project.team}</Row>}
      {text.credits && <Row k={l.credits}>{text.credits}</Row>}
    </>
  )
}

/** Ficha del proyecto en texto: estado, tipo, año, código, rol y stack. */
export default function CaseSheet({ data, project }: { data: SheetData; project: Project }) {
  const { lang, l } = useL()
  return (
    <Build>
      <dl className={s.sheet}>
        <Row k={l.status}>
          <strong>{data.status.label[lang]}</strong>
          <span>{data.status.detail[lang]}</span>
        </Row>
        <Row k={l.type}>{data.type[lang]}</Row>
        <Row k={l.year}>{data.year}</Row>
        <Row k={l.code}>{data.code[lang]}</Row>
        <ProjectRows project={project} />
      </dl>
    </Build>
  )
}
