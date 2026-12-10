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
            <div>
              <p className={s.label}>{l.challenge}</p>
              <p className={s.p}>{c.challenge}</p>
            </div>
            <span className={s.arrow} aria-hidden>→</span>
            <div>
              <p className={s.label}>{l.solution}</p>
              <p className={s.p}>{c.solution}</p>
            </div>
          </Build>
        ))}
      </ul>
    </Section>
  )
}
