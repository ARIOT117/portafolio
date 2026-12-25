import { Link, useLocation } from 'react-router'
import { profile, skills } from '../../content/home'
import { getProject, type ProjectSlug } from '../../content/projects'
import { useProjectText } from '../../content/useProjectText'
import { useT } from '../../i18n/context'
import { localePath } from '../../i18n/localePath'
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
    <section id="perfil" className={styles.root} aria-labelledby="perfil-titulo">
      <div className={styles.inner}>
        <h2 id="perfil-titulo" className={styles.title}>
          {profile.title[lang]}
        </h2>
        <div className={styles.intro}>
          <p className={styles.lead}>{profile.lead[lang]}</p>
          <p className={styles.body}>{profile.body[lang]}</p>
        </div>
        <ul className={styles.list}>
          {skills.map((s) => (
            <li key={s.name.es} className={styles.row}>
              <h3 className={styles.name}>{s.name[lang]}</h3>
              <p className={styles.proof}>{s.proof[lang]}</p>
              <ul className={styles.projects}>
                {s.projects.map((slug) => (
                  <li key={slug}>
                    <ProjectLink slug={slug} />
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
