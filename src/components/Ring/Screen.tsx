import type { ProjectSlug } from '../../content/projects'
import { useT } from '../../i18n/context'

const srcSet = (base: string, ext: string) => `${base}-640.${ext} 640w, ${base}-960.${ext} 960w, ${base}.${ext} 1440w`
const SIZES = '(max-width: 767px) 84vw, 600px'

/** Miniatura de cada pantalla, en el idioma de la página (se generan con scripts/miniaturas). */
export default function Screen({ slug, eager }: { slug: ProjectSlug; eager?: boolean }) {
  const { lang } = useT()
  const base = `/projects/${slug}/miniatura-${lang}`
  return (
    <picture>
      <source type="image/avif" srcSet={srcSet(base, 'avif')} sizes={SIZES} />
      <img
        src={`${base}.webp`}
        srcSet={srcSet(base, 'webp')}
        sizes={SIZES}
        alt=""
        draggable={false}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        style={{ display: 'block', width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </picture>
  )
}
