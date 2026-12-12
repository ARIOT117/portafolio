import { useState } from 'react'
import happy from '../../assets/lin/happy.svg'
import idle from '../../assets/lin/idle.svg'
import { useT } from '../../i18n/context'
import { useReducedMotionSafe } from '../../styles/motion'
import styles from './LinGreeting.module.css'

/** Lin estático en el caso de Mi Linux: el botón lo hace dar un saltito (sin movimiento reducido) y saludar. */
export default function LinGreeting() {
  const { t } = useT()
  const reduced = useReducedMotionSafe()
  const [hi, setHi] = useState(false)
  return (
    <div className={styles.root}>
      <img
        className={styles.lin}
        data-hop={hi && !reduced ? '' : undefined}
        src={hi ? happy : idle}
        alt=""
        aria-hidden
        width={220}
        height={250}
        draggable={false}
      />
      <div className={styles.body}>
        <button type="button" className={styles.say} onClick={() => setHi(true)}>
          {t.lin.say}
        </button>
        <p role="status" className={styles.text}>
          {hi ? t.lin.greeting : ''}
        </p>
      </div>
    </div>
  )
}
