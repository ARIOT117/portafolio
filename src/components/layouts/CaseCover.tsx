import { useEffect, useRef, useState } from 'react'
import type { CaseMedia } from '../../content/cases'
import type { Project } from '../../content/projects'
import { useProjectText } from '../../content/useProjectText'
import { useReducedMotionSafe } from '../../styles/motion'
import { MediaFigure } from '../case/Gallery'
import { useL } from '../case/shared'
import { ProjectLinks, projectTitleId } from './ProjectBasics'
import s from './CaseCover.module.css'

/** Video en bucle: se pausa fuera de vista y no arranca solo con movimiento reducido. */
function LoopVideo({ src, poster, label }: { src: string; poster: string; label: string }) {
  const { l } = useL()
  const reduced = useReducedMotionSafe()
  const ref = useRef<HTMLVideoElement>(null)
  const [inView, setInView] = useState(false)
  const [choice, setChoice] = useState<boolean | null>(null)
  const playing = choice ?? !reduced

  useEffect(() => {
    const v = ref.current
    if (!v || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => setInView(!!e?.isIntersecting), { threshold: 0.25 })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const v = ref.current
    if (!v) return
    if (playing && inView) void v.play()?.catch(() => undefined)
    else if (!v.paused) v.pause()
  }, [playing, inView])

  return (
    <div className={s.video}>
      <video ref={ref} src={src} poster={poster} muted loop playsInline preload="metadata" width={960} height={600} aria-label={label} />
      <button type="button" onClick={() => setChoice(!playing)}>
        {playing ? l.videoPause : l.videoPlay}
      </button>
    </div>
  )
}

/** Portada de los casos de estudio: título, una frase, enlaces y el producto a la vista. */
export default function CaseCover({ project, media, className }: { project: Project; media: CaseMedia; className?: string }) {
  const { lang } = useL()
  const text = useProjectText(project)
  return (
    <header role="none" className={`${s.cover} ${className ?? ''}`} data-cover={project.slug}>
      <div className={s.text}>
        <h1 id={projectTitleId(project.slug)} tabIndex={-1} className={s.title}>{text.name}</h1>
        <div className={s.lead}>
          <p className={s.kicker}>{text.kicker}</p>
          <ProjectLinks project={project} />
        </div>
      </div>
      <div className={s.media}>
        {project.slug === 'lanza' ? (
          <LoopVideo src="/projects/lanza/demo.mp4" poster="/projects/lanza/demo.webp" label={media.alt[lang]} />
        ) : (
          <MediaFigure media={media} marks={project.slug === 'lanza-proof'} eager sizes="(min-width: 900px) 56rem, 100vw" />
        )}
      </div>
    </header>
  )
}
