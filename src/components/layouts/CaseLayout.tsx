import { lazy, Suspense } from 'react'
import type { Project } from '../../content/projects'
import CaseFlow from '../case/CaseFlow'
import ProjectBasics, { ProjectClosing } from './ProjectBasics'
import styles from './CaseLayout.module.css'

/** Lin va en su propio chunk: solo el caso de Mi Linux lo descarga. */
const LinGreeting = lazy(() => import('../Lin/LinGreeting'))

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
      {project.slug === 'milinux' && (
        <Suspense fallback={null}>
          <LinGreeting />
        </Suspense>
      )}
      <CaseFlow slug={project.slug} marks={marks} />
      <div className={styles.closing}>
        <ProjectClosing project={project} />
      </div>
    </div>
  )
}
