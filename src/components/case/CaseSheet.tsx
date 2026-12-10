import type { CaseNotes, CaseStudy } from '../../content/cases'
import { Build } from '../motion/ScrollScene'
import s from './case.module.css'
import { useL } from './shared'

type SheetData = Pick<CaseStudy | CaseNotes, 'status' | 'type' | 'year' | 'code'>

/** Cajetín: bloque técnico de título con estado, tipo, año y código. */
export default function CaseSheet({ data }: { data: SheetData }) {
  const { lang, l } = useL()
  return (
    <Build className={s.sheet}>
      <dl className={s.cells}>
        <div className={s.cell}>
          <dt>{l.status}</dt>
          <dd>
            <span className={s.dot} data-kind={data.status.kind} aria-hidden />
            {data.status.label[lang]}
          </dd>
        </div>
        <div className={s.cell}>
          <dt>{l.type}</dt>
          <dd>{data.type[lang]}</dd>
        </div>
        <div className={s.cell}>
          <dt>{l.year}</dt>
          <dd>{data.year}</dd>
        </div>
        <div className={s.cell}>
          <dt>{l.code}</dt>
          <dd>{data.code[lang]}</dd>
        </div>
      </dl>
      <p className={s.detail}>{data.status.detail[lang]}</p>
    </Build>
  )
}
