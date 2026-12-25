import { method } from '../../content/home'
import { useT } from '../../i18n/context'
import styles from './Method.module.css'

export default function Method() {
  const { lang } = useT()
  return (
    <section id="metodo" className={styles.root} aria-labelledby="metodo-titulo">
      <div className={styles.inner}>
        <div>
          <h2 id="metodo-titulo" className={styles.title}>
            {method.title[lang]}
          </h2>
          <p className={styles.lead}>{method.lead[lang]}</p>
        </div>
        <ul className={styles.list}>
          {method.steps.map((s) => (
            <li key={s.title.es} className={styles.step}>
              <h3 className={styles.stepTitle}>{s.title[lang]}</h3>
              <p className={styles.text}>{s.text[lang]}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
