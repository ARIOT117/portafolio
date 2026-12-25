import { Link, useLocation } from 'react-router'
import { caseMeta } from '../../content/caseMeta'
import { projects, type Project } from '../../content/projects'
import { useProjectText } from '../../content/useProjectText'
import { useT } from '../../i18n/context'
import { localePath } from '../../i18n/localePath'
import { preloadLayout } from '../layouts'
import styles from './ProjectIndex.module.css'

function Row({ project }: { project: Project }) {
  const { lang } = useT()
  const text = useProjectText(project)
  const location = useLocation()
  const meta = caseMeta[project.slug]
  return (
    <li>
      <Link
        to={localePath(lang, `/p/${project.slug}`)}
        state={{ backgroundLocation: location }}
        className={styles.row}
        onPointerEnter={() => preloadLayout(project.slug)}
        onFocus={() => preloadLayout(project.slug)}
      >
        <span className={styles.name}>{text.name}</span>
        <span>{meta.type[lang]}</span>
        <span>{meta.status.label[lang]}</span>
      </Link>
    </li>
  )
}

export default function ProjectIndex() {
  const { t } = useT()
  return (
    <ul className={styles.list} aria-label={t.projects.list}>
      {projects.map((p) => (
        <Row key={p.slug} project={p} />
      ))}
    </ul>
  )
}
