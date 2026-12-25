import type { ProjectSlug } from './projects'

export type CertificateSlug = 'space-apps' | 'innovathon'

export type CertificateLinkKind = 'team' | 'site' | 'repo' | 'case'

export interface CertificateLink {
  kind: CertificateLinkKind
  /** https:// para enlaces externos; /p/<slug> para el caso dentro del portafolio. */
  href: string
}

export interface Certificate {
  slug: CertificateSlug
  /** Color de los detalles del diálogo. */
  accent: string
  /** Constancia en /public, con su tamaño real (para reservar el espacio). */
  image: string
  imageW: number
  imageH: number
  /** Nombre del equipo; se omite si no aporta. */
  team?: string
  links: CertificateLink[]
  /** Proyecto del portafolio hecho en ese evento, si existe. */
  projectSlug?: ProjectSlug
  /** Clave de texto bajo `certificates` en i18n. */
  i18nKey: 'spaceApps' | 'innovathon'
}

export const certificates: Certificate[] = [
  {
    slug: 'space-apps',
    accent: '#1E3FA8',
    image: '/certificates/space-apps-2026.webp',
    imageW: 1056,
    imageH: 816,
    team: 'DualDynamics',
    links: [
      { kind: 'case', href: '/p/eclipse-rojo' },
      { kind: 'team', href: 'https://www.spaceappschallenge.org/2026/find-a-team/gangbangers/' },
    ],
    projectSlug: 'eclipse-rojo',
    i18nKey: 'spaceApps',
  },
  {
    slug: 'innovathon',
    accent: '#2E7D32',
    image: '/certificates/innovathon-2026.webp',
    imageW: 1600,
    imageH: 1132,
    links: [
      { kind: 'repo', href: 'https://github.com/Gangbangers-Evolution/Zumek' },
      { kind: 'site', href: 'https://innovathon.innovacuu.xyz/' },
    ],
    i18nKey: 'innovathon',
  },
]
