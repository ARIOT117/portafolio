import { Link, useLocation } from 'react-router'
import { profile, skills } from '../../content/home'
import { getProject, type ProjectSlug } from '../../content/projects'
import { useProjectText } from '../../content/useProjectText'
import { useT } from '../../i18n/context'
import { localePath } from '../../i18n/localePath'
import { Build, ScrollScene } from '../motion/ScrollScene'
import styles from './Profile.module.css'

function ProjectLink({ slug }: { slug: ProjectSlug }) {
  const location = useLocation()
  const { lang } = useT()
  const text = useProjectText(getProject(slug)!)
  return (
    <Link to={localePath(lang, `/p/${slug}`)} state={{ backgroundLocation: location }} className={styles.link}>
      {text.name}
    </Link>
  )
}

export default function Profile() {
  const { lang } = useT()
  return (
    <ScrollScene as="section" erase={false} id="perfil" className={styles.root} aria-labelledby="perfil-titulo">
      <div className={styles.inner}>
        <div className={styles.intro}>
          <Build as="h2" id="perfil-titulo" className={styles.title}>
            {profile.title[lang]}
          </Build>
          <Build as="p" i={1} className={styles.lead}>
            {profile.lead[lang]}
          </Build>
          <Build as="p" i={2} className={styles.body}>
            {profile.body[lang]}
          </Build>
        </div>
        <div className={styles.skills}>
          <Build as="header" className={styles.skillsHead}>
            <h3 className={`mono ${styles.label}`}>{profile.skillsTitle[lang]}</h3>
            <p className={styles.skillsLead}>{profile.skillsLead[lang]}</p>
          </Build>
          <ul className={styles.list}>
            {skills.map((s, i) => (
              <Build as="li" key={s.name.es} i={Math.min(i, 5)} blur={false} className={styles.row}>
                <p className={styles.name}>{s.name[lang]}</p>
                <p className={styles.proof}>{s.proof[lang]}</p>
                <ul className={styles.projects}>
                  {s.projects.map((slug) => (
                    <li key={slug}>
                      <ProjectLink slug={slug} />
                    </li>
                  ))}
                </ul>
              </Build>
            ))}
          </ul>
        </div>
      </div>
    </ScrollScene>
  )
}
