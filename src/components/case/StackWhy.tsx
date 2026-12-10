import type { CaseStudy } from '../../content/cases'
import { Build } from '../motion/ScrollScene'
import s from './case.module.css'
import { Section, useL } from './shared'

export default function StackWhy({ items }: { items: CaseStudy['stack'] }) {
  const { lang, l } = useL()
  return (
    <Section id="caso-stack" title={l.stack}>
      <dl className={s.stack}>
        {items[lang].map((t, i) => (
          <Build i={i} key={t.name}>
            <dt>{t.name}</dt>
            <dd className={s.p}>{t.why}</dd>
          </Build>
        ))}
      </dl>
    </Section>
  )
}
