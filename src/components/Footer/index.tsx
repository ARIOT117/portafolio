import { useT } from '../../i18n/context'
import { useReducedMotionSafe } from '../../styles/motion'
import { replayIntro } from '../Intro/introStore'
import { setLinVisible, useLinVisible } from '../Lin/linPrefs'
import styles from './Footer.module.css'

const replayLabel = { es: 'Ver la intro otra vez', en: 'Replay intro' }

export default function Footer() {
  const { t, lang } = useT()
  const reduced = useReducedMotionSafe()
  const linVisible = useLinVisible()
  return (
    <footer className={styles.root}>
      <div className={styles.inner}>
        <p>{t.footer.copyright}</p>
        <p>{t.footer.built}</p>
        <button type="button" className={styles.replay} title={t.lin.toggleHint} onClick={() => setLinVisible(!linVisible)}>
          {linVisible ? t.lin.hide : t.lin.show}
        </button>
        {!reduced && (
          <button type="button" className={styles.replay} onClick={replayIntro}>
            <svg aria-hidden width="12" height="12" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2.5 8a5.5 5.5 0 1 0 1.8-4.1M2.5 2.5v3h3" />
            </svg>
            {replayLabel[lang]}
          </button>
        )}
      </div>
    </footer>
  )
}
