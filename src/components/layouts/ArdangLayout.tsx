import '@fontsource/ibm-plex-mono/latin-400.css'
import '@fontsource/ibm-plex-mono/latin-500.css'
import type { Project } from '../../content/projects'
import CaseFlow from '../case/CaseFlow'
import ProjectBasics, { ProjectClosing } from './ProjectBasics'
import styles from './ArdangLayout.module.css'

export default function ArdangLayout({ project }: { project: Project }) {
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
