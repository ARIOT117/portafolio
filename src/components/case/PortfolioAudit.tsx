import { method, qualityAudit, type QualityAudit } from '../../content/home'
import s from './case.module.css'
import a from './PortfolioAudit.module.css'
import { cx, useL } from './shared'

const RUN = { es: 'Corrida', en: 'Run' }

/** Resultado de la auditoría de este portafolio; va en el caso de Lanza Proof. */
export default function PortfolioAudit({ audit = qualityAudit }: { audit?: QualityAudit | null }) {
  const { lang } = useL()
  if (!audit) return null
  return (
    <section className={cx(s.sec, a.audit)} aria-labelledby="auditoria-h">
      <h2 id="auditoria-h" className={s.h2}>{method.auditTitle[lang]}</h2>
      <ul className={a.facts}>
        {audit.facts.map((f) => (
          <li key={f.label.es}>
            <span className={a.value}>{f.value}</span>
            <span className={a.label}>{f.label[lang]}</span>
          </li>
        ))}
      </ul>
      <p className={`mono ${a.run}`}>
        {RUN[lang]} {audit.runId} · {audit.date} · commit {audit.commit}
      </p>
      <p className={a.note}>{method.auditNote[lang]}</p>
    </section>
  )
}
