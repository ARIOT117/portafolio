import type { CaseStudy } from '../../content/cases'
import { Build } from '../motion/ScrollScene'
import s from './case.module.css'
import { Section, useL } from './shared'

export default function Challenges({ items }: { items: CaseStudy['challenges'] }) {
  const { lang, l } = useL()
  return (
    <Section id="caso-desafios" title={l.challenges}>
      <ul className={s.challenges}>
        {items[lang].map((c, i) => (
          <Build as="li" i={i} key={c.challenge}>
            <h3 className={s.h3}>{c.challenge}</h3>
            <p className={s.p}>{c.solution}</p>
          </Build>
        ))}
      </ul>
    </Section>
  )
}
