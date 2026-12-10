import { method, qualityAudit, type QualityAudit } from '../../content/home'
import { useT } from '../../i18n/context'
import { Build, ScrollScene } from '../motion/ScrollScene'
import styles from './Method.module.css'

const RUN = { es: 'Corrida', en: 'Run' }

export default function Method({ audit = qualityAudit }: { audit?: QualityAudit | null }) {
  const { lang } = useT()
  return (
    <ScrollScene as="section" id="metodo" className={styles.root} aria-labelledby="metodo-titulo">
      <div className={styles.inner}>
        <Build as="h2" id="metodo-titulo" className={styles.title}>
          {method.title[lang]}
        </Build>
        <Build as="p" i={1} className={styles.lead}>
          {method.lead[lang]}
        </Build>

        <div className={styles.steps}>
          <Build line aria-hidden className={styles.rule} />
          <ol className={styles.list}>
            {method.steps.map((s, i) => (
              <Build as="li" key={s.title.es} i={Math.min(i, 5)} blur={false} className={styles.step}>
                <span className={`mono ${styles.num}`}>{String(i + 1).padStart(2, '0')}</span>
                <h3 className={styles.stepTitle}>{s.title[lang]}</h3>
                <p className={styles.text}>{s.text[lang]}</p>
              </Build>
            ))}
          </ol>
        </div>

        {audit && (
          <Build as="div" className={styles.audit}>
            <h3 className={styles.auditTitle}>{method.auditTitle[lang]}</h3>
            <ul className={styles.facts}>
              {audit.facts.map((f) => (
                <li key={f.label.es}>
                  <span className={styles.value}>{f.value}</span>
                  <span className={styles.factLabel}>{f.label[lang]}</span>
                </li>
              ))}
            </ul>
            <p className={`mono ${styles.run}`}>
              {RUN[lang]} {audit.runId} · {audit.date} · commit {audit.commit}
            </p>
            <p className={styles.note}>{method.auditNote[lang]}</p>
          </Build>
        )}
      </div>
    </ScrollScene>
  )
}
