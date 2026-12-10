import type { Bi } from '../../content/cases'
import { Build } from '../motion/ScrollScene'
import s from './case.module.css'
import { Section, useL } from './shared'

export type DecisionItem = { title: string; why: string }

/** Lista numerada editorial; también la usa CaseNotes. */
export function DecisionList({ items }: { items: DecisionItem[] }) {
  return (
    <ol className={s.decisions}>
      {items.map((d, i) => (
        <Build as="li" i={i} key={d.title}>
          <span className={s.num}>{String(i + 1).padStart(2, '0')}</span>
          <div>
            <h3 className={s.h3}>{d.title}</h3>
            <p className={s.p}>{d.why}</p>
          </div>
        </Build>
      ))}
    </ol>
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
