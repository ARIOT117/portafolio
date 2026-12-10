import type { Bi } from '../../content/cases'
import { Build } from '../motion/ScrollScene'
import s from './case.module.css'
import { Section, useL } from './shared'

/** Lista con cuadro hueco; también la usa CaseNotes. */
export function LimitList({ items }: { items: string[] }) {
  return (
    <ul className={s.limits}>
      {items.map((t, i) => (
        <Build as="li" i={i} key={t}>{t}</Build>
      ))}
    </ul>
  )
}

export default function Limitations({ items }: { items: Bi<string[]> }) {
  const { lang, l } = useL()
  return (
    <Section id="caso-limites" title={l.limits}>
      <LimitList items={items[lang]} />
    </Section>
  )
}
