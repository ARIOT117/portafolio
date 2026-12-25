import type { Bi } from '../../content/cases'
import { Build } from '../motion/ScrollScene'
import s from './case.module.css'
import { Section, useL } from './shared'

export type DecisionItem = { title: string; why: string }

/** Lista editorial; también la usa CaseNotes. */
export function DecisionList({ items, level = 3 }: { items: DecisionItem[]; level?: 3 | 4 }) {
  const H = level === 3 ? 'h3' : 'h4'
  return (
    <ul className={s.decisions}>
      {items.map((d, i) => (
        <Build as="li" i={i} key={d.title}>
          <H className={s.h3}>{d.title}</H>
          <p className={s.p}>{d.why}</p>
        </Build>
      ))}
    </ul>
  )
}

export default function Decisions({ items }: { items: Bi<DecisionItem[]> }) {
  const { lang, l } = useL()
  return (
    <Section id="caso-decisiones" title={l.decisions}>
      <DecisionList items={items[lang]} />
    </Section>
  )
}
