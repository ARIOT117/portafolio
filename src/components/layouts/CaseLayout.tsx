import type { Project } from '../../content/projects'
import CaseFlow from '../case/CaseFlow'
import ProjectBasics, { ProjectClosing } from './ProjectBasics'
import LinGreeting from '../Lin/LinGreeting'
import styles from './CaseLayout.module.css'

/** Tono de la ficha y marcas del diagrama por caso; los colores viven en CaseLayout.module.css. */
const CASES = {
  ardang: { tone: 'dark', marks: false },
  'lanza-proof': { tone: 'light', marks: true },
  lanza: { tone: 'dark', marks: false },
  milinux: { tone: 'dark', marks: false },
} as const

export default function CaseLayout({ project }: { project: Project }) {
  const { tone, marks } = CASES[project.slug as keyof typeof CASES]
  return (
    <div className={styles.root} data-case={project.slug}>
      <ProjectBasics project={project} tone={tone} className={styles.pb} />
      {project.slug === 'milinux' && <LinGreeting />}
      <CaseFlow slug={project.slug} marks={marks} />
      <div className={styles.closing}>
        <ProjectClosing project={project} />
      </div>
    </div>
  )
}
