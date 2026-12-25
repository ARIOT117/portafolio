import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { Link, useLocation } from 'react-router'
import { projects, type LinkKind, type Project } from '../../content/projects'
import { useProjectText } from '../../content/useProjectText'
import { useT } from '../../i18n/context'
import { localePath } from '../../i18n/localePath'
import { Build, ScrollScene, useBuildStyle } from '../motion/ScrollScene'
import styles from './ProjectBasics.module.css'
import Picture from '../Picture'

/** Id del h1 del proyecto: lo usa la vista para aria-labelledby y para el foco. */
export const projectTitleId = (slug: string) => `project-title-${slug}`

const linkLabelKey = {
  live: 'viewSite',
  demo: 'viewDemo',
  repo: 'viewRepo',
  play: 'play',
  showcase: 'showcase',
  instagram: 'publication',
} as const satisfies Record<LinkKind, string>

export interface ProjectLinksProps {
  project: Project
  className?: string
  /** Si se indica, los botones se construyen con el scroll en esa posición de la secuencia. */
  build?: number
}

/** Botones de enlaces externos (el primero es el principal). */
export function ProjectLinks({ project, className, build }: ProjectLinksProps) {
  const { t, lang } = useT()
  const Wrap = build === undefined ? 'div' : Build
  return (
    <Wrap className={[styles.links, className].filter(Boolean).join(' ')} {...(build === undefined ? null : { i: build })}>
      {project.links.map((link, i) => (
        <a
          key={link.kind}
          href={link.href}
          target="_blank"
          rel="noopener noreferrer"
          data-kind={link.kind}
          className={i === 0 ? styles.primary : styles.secondary}
        >
          {link.label?.[lang] ?? t.projects[linkLabelKey[link.kind]]}
          <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M6 3.5h6.5V10M12.5 3.5 4 12" />
          </svg>
          <span className="sr-only">({t.projects.externalLink})</span>
        </a>
      ))}
    </Wrap>
  )
}

const MotionLink = motion.create(Link)

/** Miniatura del proyecto siguiente, con su tamaño real. */
function thumbOf(project: Project): { src: string; width: number; height: number } {
  if (project.assets.manifest) return { src: '/projects/apigym/site-home.webp', width: 1440, height: 900 }
  if (project.slug === 'imoney') return { src: project.assets.cover, width: 585, height: 1266 }
  const portrait = project.slug === 'gym-zong'
  return { src: project.assets.cover, width: portrait ? 1080 : 1440, height: portrait ? 2400 : 900 }
}

export interface ProjectClosingProps {
  project: Project
  /** El layout fija el orden/columna; los colores salen de las variables --pc-*. */
  className?: string
  /** Clase extra para los botones de enlaces (el layout los viste a su manera). */
  linksClassName?: string
}

/**
 * Cierre común de cada caso: enlaces principales repetidos y tarjeta del
 * proyecto siguiente (orden del arreglo, con vuelta al inicio). Se pinta con
 * --pc-ink, --pc-ink-2, --pc-line, --pc-card, --pc-accent, --pc-font y
 * --pc-radius, que cada layout define con su propio kit.
 */
/** Tarjeta del proyecto siguiente; vive dentro de la escena para construirse con el scroll. */
function NextCard({ next }: { next: Project }) {
  const { t, lang } = useT()
  const location = useLocation()
  const backgroundLocation = (location.state as { backgroundLocation?: unknown } | null)?.backgroundLocation
  const nextText = useProjectText(next)
  const thumb = thumbOf(next)
  const { ref, style } = useBuildStyle({ i: 1 })
  return (
    <MotionLink
      ref={ref as never}
      style={style}
      to={localePath(lang, `/p/${next.slug}`)}
      // replace: «Volver» sigue llevando a la home aunque se salte de caso en caso
      replace={Boolean(backgroundLocation)}
      state={backgroundLocation ? { backgroundLocation } : undefined}
      className={styles.next}
    >
      <Picture
        className={styles.nextThumb}
        data-slug={next.slug}
        src={thumb.src}
        sizes="112px"
        width={thumb.width}
        height={thumb.height}
        alt=""
        loading="lazy"
        decoding="async"
      />
      <span className={styles.nextBody}>
        <span className={styles.nextLabel}>
          {t.projects.next} <span aria-hidden>→</span>
        </span>
        <span className={styles.nextName}>{nextText.name}</span>
        <span className={styles.nextKicker}>{nextText.kicker}</span>
      </span>
    </MotionLink>
  )
}

export function ProjectClosing({ project, className, linksClassName }: ProjectClosingProps) {
  const { t } = useT()
  const index = projects.findIndex((p) => p.slug === project.slug)
  const next = projects[(index + 1) % projects.length]!

  return (
    <ScrollScene
      as="section"
      className={[styles.closing, className].filter(Boolean).join(' ')}
      aria-label={t.projects.next}
      style={{ '--pb-accent': project.accent } as CSSProperties}
    >
      <ProjectLinks project={project} build={0} className={[styles.closingLinks, linksClassName].filter(Boolean).join(' ')} />
      <NextCard next={next} />
    </ScrollScene>
  )
}
