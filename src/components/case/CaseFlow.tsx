import { caseStudies } from '../../content/cases'
import type { ProjectSlug } from '../../content/projects'
import ArchitectureDiagram from './ArchitectureDiagram'
import CaseSheet from './CaseSheet'
import Challenges from './Challenges'
import Decisions from './Decisions'
import Facts from './Facts'
import Gallery, { HeroMedia } from './Gallery'
import Limitations from './Limitations'
import ProblemGoal from './ProblemGoal'
import StackWhy from './StackWhy'
import s from './case.module.css'

/**
 * Cuerpo común de los casos nuevos, del cajetín a los límites. El layout pone encima
 * ProjectBasics y debajo ProjectClosing, y define las variables --c-* de su tono.
 */
export default function CaseFlow({ slug, marks }: { slug: ProjectSlug; marks?: boolean }) {
  const study = caseStudies[slug]
  if (!study) return null
  const [hero, ...rest] = study.media
  return (
    <div className={s.flow}>
      <div className={s.sec}>
        <CaseSheet data={study} />
      </div>
      {hero && <HeroMedia media={hero} marks={marks} />}
      <ProblemGoal study={study} />
      <Decisions items={study.decisions} />
      {study.architecture && <ArchitectureDiagram diagram={study.architecture} />}
      <Challenges items={study.challenges} />
      <StackWhy items={study.stack} />
      <Facts facts={study.facts} testing={study.testing} />
      <Gallery media={rest} />
      <Limitations items={study.limitations} />
    </div>
  )
}
