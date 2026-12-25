import type { ProjectSlug } from '../../content/projects'
import Picture from '../Picture'

/** Imagen de cada pantalla. En lanza e imoney es el primer cuadro del video, para que no haya salto. */
export const SCREENS: Record<ProjectSlug, string> = {
  ardang: '/projects/ardang/conversacion.webp',
  'lanza-proof': '/projects/lanza-proof/informe-lanza.webp',
  lanza: '/projects/lanza/demo.webp',
  milinux: '/projects/milinux/bienvenida.webp',
  'eclipse-rojo': '/projects/eclipse-rojo/menu.webp',
  'gym-zong': '/projects/gym-zong/pantallas.webp',
  imoney: '/projects/imoney/demo.webp',
  apigym: '/projects/apigym/site-home.webp',
  catstore: '/projects/catstore/home.webp',
}

export default function Screen({ slug, eager }: { slug: ProjectSlug; eager?: boolean }) {
  return (
    <Picture
      src={SCREENS[slug]}
      sizes="(max-width: 767px) 84vw, 600px"
      alt=""
      draggable={false}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top' }}
    />
  )
}
