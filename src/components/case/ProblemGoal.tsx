import type { CaseStudy } from '../../content/cases'
import { Build, ScrollScene } from '../motion/ScrollScene'
import s from './case.module.css'
import { cx, useL } from './shared'

export default function ProblemGoal({ study }: { study: CaseStudy }) {
  const { lang, l } = useL()
  return (
    <ScrollScene as="section" id="caso-problema" className={cx(s.sec, s.pg)}>
      <Build as="div">
        <h2 className={s.h2}>{l.problem}</h2>
        <p className={s.p}>{study.problem[lang]}</p>
      </Build>
      <Build as="div" i={1}>
        <h2 className={s.h2}>{l.goal}</h2>
        <p className={s.p}>{study.goal[lang]}</p>
      </Build>
      <Build as="div" i={2} className={s.part}>
        <h2 className={s.label}>{l.part}</h2>
        <p className={s.p}>{study.participation[lang]}</p>
      </Build>
    </ScrollScene>
  )
}
