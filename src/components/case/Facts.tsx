import type { CaseStudy } from '../../content/cases'
import { Build } from '../motion/ScrollScene'
import s from './case.module.css'
import { Section, useL } from './shared'

export default function Facts({ facts, testing }: { facts: CaseStudy['facts']; testing: CaseStudy['testing'] }) {
  const { lang, l } = useL()
  return (
    <Section id="caso-resultados" title={l.facts} wide>
      <ul className={s.facts}>
        {facts.map((f, i) => (
          <Build as="li" i={i} key={f.label.es}>
            <span className={s.value}>{f.value}</span>
            <span className={s.factLabel}>{f.label[lang]}</span>
            <span className={s.source}>{f.source[lang]}</span>
          </Build>
        ))}
      </ul>
      <Build as="div" i={facts.length}>
        <h3 className={s.label}>{l.tested}</h3>
        <p className={s.p}>{testing[lang]}</p>
      </Build>
    </Section>
  )
}
