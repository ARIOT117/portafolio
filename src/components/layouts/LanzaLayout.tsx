import type { Project } from '../../content/projects'
import CaseFlow from '../case/CaseFlow'
import ProjectBasics, { ProjectClosing } from './ProjectBasics'
import styles from './LanzaLayout.module.css'

export default function LanzaLayout({ project }: { project: Project }) {
  return (
    <div className={styles.root}>
      <ProjectBasics project={project} tone="dark" className={styles.pb} />
      <CaseFlow slug={project.slug} />
      <div className={styles.closing}>
        <ProjectClosing project={project} />
      </div>
    </div>
  )
}
