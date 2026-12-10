import { useEffect, useRef, useState } from 'react'
import type { CaseMedia } from '../../content/cases'
import { Build } from '../motion/ScrollScene'
import Picture from '../Picture'
import s from './case.module.css'
import { Section, cx, useL, useSeen } from './shared'

const isWide = (m: CaseMedia) => m.width / m.height > 2.5

/** Marcas de registro (cruces) en las cuatro esquinas del marco. */
function Marks() {
  return (
    <>
      {(['tl', 'tr', 'bl', 'br'] as const).map((c) => (
        <svg key={c} className={s.mark} data-c={c} viewBox="0 0 20 20" width="20" height="20" aria-hidden fill="none" stroke="currentColor" strokeWidth="1">
          <circle cx="10" cy="10" r="5" />
          <path d="M10 0v20M0 10h20" />
        </svg>
      ))}
    </>
  )
}

export interface MediaFigureProps {
  media: CaseMedia
  /** Atributo `sizes` del <img>. */
  sizes: string
  /** Imagen principal: carga inmediata. */
  eager?: boolean
  /** Marcas de registro en las esquinas (Lanza Proof). */
  marks?: boolean
  i?: number
}

/** Una imagen del caso en su marco, con pie y visor a tamaño completo. */
export function MediaFigure({ media, sizes, eager, marks, i = 0 }: MediaFigureProps) {
  const { lang, l } = useL()
  const stageRef = useRef<HTMLDivElement>(null)
  const dlg = useRef<HTMLDialogElement>(null)
  const seen = useSeen(stageRef, 0.15)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    const d = dlg.current
    if (open && d && !d.open) d.showModal?.()
  }, [open])

  return (
    <Build as="figure" i={i} className={s.fig} data-kind={media.kind} data-frame={media.frame}>
      <div ref={stageRef} className={s.stage}>
        {marks && <Marks />}
        <div className={s.frame} data-in={seen}>
          {media.frame === 'desktop' && (
            <div className={s.bar} aria-hidden>
              <i /><i /><i />
            </div>
          )}
          <button type="button" className={s.zoom} aria-haspopup="dialog" onClick={() => setOpen(true)}>
            <Picture
              src={media.src}
              alt={media.alt[lang]}
              width={media.width}
              height={media.height}
              sizes={sizes}
              loading={eager ? 'eager' : 'lazy'}
              decoding="async"
            />
            <span className="sr-only">({l.enlarge})</span>
          </button>
          {media.kind === 'illustration' && <span className={s.ai}>{l.ai}</span>}
        </div>
      </div>
      <figcaption className={s.figcap}>{media.caption[lang]}</figcaption>
      <dialog
        ref={dlg}
        className={s.lightbox}
        aria-label={media.alt[lang]}
        onClose={() => setOpen(false)}
        onClick={(e) => e.target === e.currentTarget && dlg.current?.close()}
      >
        {open && (
          <>
            <button type="button" className={s.lbClose} autoFocus onClick={() => dlg.current?.close()}>{l.close}</button>
            <Picture src={media.src} alt={media.alt[lang]} width={media.width} height={media.height} sizes="100vw" decoding="async" />
          </>
        )}
      </dialog>
    </Build>
  )
}

/** Imagen principal del caso, grande. */
export function HeroMedia({ media, marks }: { media: CaseMedia; marks?: boolean }) {
  return (
    <div className={cx(s.sec, s.wide)}>
      <MediaFigure media={media} marks={marks} eager sizes="(min-width: 768px) min(92vw, 76rem), 100vw" />
    </div>
  )
}

/** Agrupa en filas: anchas solas, teléfonos juntos, el resto de dos en dos. */
function rows(media: CaseMedia[]): CaseMedia[][] {
  const out: CaseMedia[][] = []
  for (const m of media) {
    const last = out.at(-1)
    const phone = m.frame === 'phone'
    if (last && !isWide(m) && !isWide(last[0]!) && (last[0]!.frame === 'phone') === phone && (phone || last.length < 2)) last.push(m)
    else out.push([m])
  }
  return out
}

export default function Gallery({ media }: { media: CaseMedia[] }) {
  const { l } = useL()
  if (!media.length) return null
  let n = 0
  return (
    <Section id="caso-galeria" title={l.gallery} wide>
      {rows(media).map((row) => {
        const kind = isWide(row[0]!) ? 'wide' : row[0]!.frame === 'phone' ? 'phone' : row.length === 1 ? 'solo' : 'pair'
        const sizes =
          kind === 'phone'
            ? '(min-width: 768px) 240px, 70vw'
            : kind === 'pair'
              ? '(min-width: 768px) min(46vw, 37rem), 100vw'
              : '(min-width: 768px) min(92vw, 76rem), 100vw'
        return (
          <div key={row[0]!.src} className={s.row} data-kind={kind}>
            {row.map((m) => (
              <MediaFigure key={m.src} media={m} sizes={sizes} i={n++ % 2} />
            ))}
          </div>
        )
      })}
    </Section>
  )
}
