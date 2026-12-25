import type { Project } from '../../content/projects'
import { useProjectText } from '../../content/useProjectText'
import { caseStudies } from '../../content/cases'
import ArchitectureDiagram from '../case/ArchitectureDiagram'
import CaseSheet from '../case/CaseSheet'
import Challenges from '../case/Challenges'
import Decisions from '../case/Decisions'
import Facts from '../case/Facts'
import Gallery from '../case/Gallery'
import Limitations from '../case/Limitations'
import ProblemGoal from '../case/ProblemGoal'
import StackWhy from '../case/StackWhy'
import { Section, useL } from '../case/shared'
import caseStyles from '../case/case.module.css'
import CaseCover from './CaseCover'
import PortfolioAudit from '../case/PortfolioAudit'
import { ProjectClosing } from './ProjectBasics'
import styles from './CaseLayout.module.css'

/** ARDANG, Lanza y Lanza Proof: portada con el producto, ficha, resultados y lo técnico plegado. */
export default function CaseLayout({ project }: { project: Project }) {
  const { lang, l } = useL()
  const study = caseStudies[project.slug]!
  const { summary } = useProjectText(project)
  const [cover, ...rest] = study.media
  return (
    <div className={styles.root} data-case={project.slug}>
      <CaseCover project={project} media={cover!} className={styles.pb} />
      <div className={`${caseStyles.flow} ${caseStyles.study}`}>
        <Section id="caso-ficha" title={l.sheet}>
          <p className={`${caseStyles.p} ${caseStyles.summaryText}`}>{summary}</p>
          <CaseSheet data={study} project={project} />
        </Section>
        <Facts facts={study.facts} testing={study.testing} />
        <ProblemGoal study={study} />
        <Decisions items={study.decisions} />
        {/* El video de Lanza no sustituye a sus capturas: todas siguen en la galería */}
        <Gallery media={project.slug === 'lanza' ? study.media : rest} />
        <div className={caseStyles.sec}>
          <details className={caseStyles.details} key={lang}>
            <summary>{l.details}</summary>
            <div className={caseStyles.detailsBody}>
              {study.architecture && <ArchitectureDiagram diagram={study.architecture} />}
              <Challenges items={study.challenges} />
              <StackWhy items={study.stack} />
            </div>
          </details>
        </div>
        <Limitations items={study.limitations} />
        {project.slug === 'lanza-proof' && <PortfolioAudit />}
      </div>
      <div className={styles.closing}>
        <ProjectClosing project={project} />
      </div>
    </div>
  )
}

