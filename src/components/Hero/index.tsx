import { motion, type Variants } from 'motion/react'
import { useContext } from 'react'
import { Link, useLocation } from 'react-router'
import { useT } from '../../i18n/context'
import { localePath } from '../../i18n/localePath'
import { easeOutExpo, reducedTransition, useReducedMotionSafe } from '../../styles/motion'
import { useIntroPhase } from '../Intro/introStore'
import { OpenProjectContext } from '../ProjectView/context'
import Tag from '../Tag'
import styles from './Hero.module.css'

export default function Hero() {
  const { t, lang } = useT()
  const location = useLocation()
  const phase = useIntroPhase()
  const reduced = useReducedMotionSafe()
  // Con un proyecto abierto, su título es el h1 de la página.
  const Name = useContext(OpenProjectContext) ? 'p' : 'h1'

  const enter: Variants = {
    hidden: { y: reduced ? 0 : 18 },
    show: { y: 0, transition: reduced ? reducedTransition : { duration: 0.8, ease: easeOutExpo, delay: 0.1 } },
  }

  return (
    <section id="inicio" className={styles.hero}>
      <motion.div className={styles.inner} variants={enter} initial="hidden" animate={phase === 'type' ? 'hidden' : 'show'}>
        <Name className={styles.name}>{t.hero.name}</Name>
        <p className={styles.role}>{t.hero.role}</p>
        <Link to={localePath(lang, '/p/eclipse-rojo')} state={{ backgroundLocation: location }} className={styles.award}>
          {t.eclipseRojo.award}
        </Link>
        <div className={styles.actions}>
          <a href="#proyectos" className={styles.primary}>
            {t.hero.ctaProjects}
          </a>
          <a href="#contacto" className={styles.secondary}>
            {t.hero.ctaContact}
          </a>
        </div>
        <p className={styles.where}>
          <span>{t.hero.location}</span> <span>{t.hero.about}</span>
        </p>
      </motion.div>
      <Tag />
    </section>
  )
}
