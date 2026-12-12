import { Link, useLocation } from 'react-router'
import { caseMeta } from '../../content/caseMeta'
import type { StatusKind } from '../../content/cases'
import { projects, type Project } from '../../content/projects'
import { useProjectText } from '../../content/useProjectText'
import { useT } from '../../i18n/context'
import { localePath } from '../../i18n/localePath'
import { preloadLayout } from '../layouts'
import { Build } from '../motion/ScrollScene'
import styles from './ProjectIndex.module.css'

const copy = {
  es: { title: 'Índice', note: 'Ordenados por relevancia', open: 'Abrir' },
  en: { title: 'Index', note: 'Ordered by relevance', open: 'Open' },
}

/** Nombres cortos para los chips y el índice. */
export const chipNames: Record<string, { es: string; en: string }> = {
  ardang: { es: 'ARDANG', en: 'ARDANG' },
  'lanza-proof': { es: 'Lanza Proof', en: 'Lanza Proof' },
  lanza: { es: 'Lanza', en: 'Lanza' },
  milinux: { es: 'Mi Linux', en: 'Mi Linux' },
  'eclipse-rojo': { es: 'Eclipse Rojo', en: 'Red Eclipse' },
  'gym-zong': { es: 'Gym Zong', en: 'Gym Zong' },
  apigym: { es: 'ApiGym', en: 'ApiGym' },
  imoney: { es: 'iMoney', en: 'iMoney' },
  catstore: { es: 'CATSTORE', en: 'CATSTORE' },
}

const DOT: Record<StatusKind, string> = {
  production: '#2f7d4f',
  development: '#b7791f',
  internal: 'var(--color-ink)',
  demo: 'var(--color-accent)',
  school: 'var(--color-ink-3)',
  offline: '#b4532a',
}

/** Estado, tipo y año de un proyecto (viven en caseMeta, aparte de los textos de los casos). */
export const projectMeta = (slug: Project['slug']) => caseMeta[slug]

/** Punto de color + etiqueta: el texto siempre está, el color solo acompaña. */
export function StatusLabel({ slug }: { slug: Project['slug'] }) {
  const { lang } = useT()
  const status = projectMeta(slug)?.status
  if (!status) return null
  return (
    <span className={styles.status}>
      <span className={styles.dot} style={{ background: DOT[status.kind] }} aria-hidden />
      {status.label[lang === 'en' ? 'en' : 'es']}
    </span>
  )
}

function Row({ project, n }: { project: Project; n: number }) {
  const { lang } = useT()
  const l = lang === 'en' ? 'en' : 'es'
  const text = useProjectText(project)
  const location = useLocation()
  const meta = projectMeta(project.slug)
  return (
    <li>
      <Build i={n % 4}>
        <Link
          to={localePath(lang, `/p/${project.slug}`)}
          state={{ backgroundLocation: location }}
          className={styles.row}
          onPointerEnter={() => preloadLayout(project.slug)}
          onFocus={() => preloadLayout(project.slug)}
        >
          <span className={styles.num}>{String(n + 1).padStart(2, '0')}</span>
          <span className={styles.name}>{chipNames[project.slug]?.[l] ?? text.name}</span>
          <span className={styles.kicker}>{text.kicker}</span>
          <span className={styles.type}>{meta?.type[l]}</span>
          <StatusLabel slug={project.slug} />
          <span className={styles.year}>{meta?.year}</span>
          <span className={styles.arrow} aria-hidden>
            →
          </span>
        </Link>
      </Build>
    </li>
  )
}

/*
 * Lista ordenada y no <table>: cada fila es un único enlace y en móvil se reacomoda en dos
 * líneas; una tabla con celdas reordenadas por CSS pierde su semántica. El <ol> comunica el orden.
 */
export default function ProjectIndex() {
  const { lang } = useT()
  const l = copy[lang === 'en' ? 'en' : 'es']
  return (
    <div className={styles.root}>
      <Build as="h3" className={styles.title}>
        {l.title}
      </Build>
      <Build as="p" i={1} className={styles.note} id="indice-nota">
        {l.note}
      </Build>
      <ol className={styles.list} aria-label={l.title} aria-describedby="indice-nota">
        {projects.map((p, i) => (
          <Row key={p.slug} project={p} n={i} />
        ))}
      </ol>
    </div>
  )
}
