import type { Project } from '../../content/projects'
import CaseFlow from '../case/CaseFlow'
import ProjectBasics, { ProjectClosing } from './ProjectBasics'
import styles from './LanzaProofLayout.module.css'

export default function LanzaProofLayout({ project }: { project: Project }) {
  return (
    <div className={styles.root}>
      <ProjectBasics project={project} tone="light" className={styles.pb} />
      <CaseFlow slug={project.slug} marks />
      <div className={styles.closing}>
        <ProjectClosing project={project} />
      </div>
    </div>
  )
}
