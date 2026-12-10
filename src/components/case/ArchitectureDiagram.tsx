import { Fragment, useRef, type CSSProperties } from 'react'
import type { Diagram } from '../../content/cases'
import { Build } from '../motion/ScrollScene'
import s from './case.module.css'
import { Section, useL, useSeen } from './shared'

const STEP = 90

/** Conector vertical entre capas: línea que se dibuja (scaleY) y punta de flecha. */
function Connector({ at }: { at: number }) {
  return (
    <svg className={s.conn} viewBox="0 0 12 28" width="12" height="28" aria-hidden style={{ '--d': `${at}ms` } as CSSProperties}>
      <path className={s.line} d="M6 0V25" />
      <path className={s.head} d="M2 21 6 27 10 21" />
    </svg>
  )
}

export default function ArchitectureDiagram({ diagram }: { diagram: Diagram }) {
  const { lang, l } = useL()
  const ref = useRef<HTMLDivElement>(null)
  const seen = useSeen(ref, 0.25)
  return (
    <Section id="caso-arquitectura" title={l.architecture} wide>
      <Build as="figure" i={1} className={s.diagram}>
        <div ref={ref} className={s.layers} data-in={seen} aria-hidden>
          {diagram.layers.map((layer, li) => (
            <Fragment key={li}>
              <div className={s.layer} style={{ '--d': `${li * STEP}ms` } as CSSProperties}>
                {layer.map((n) => (
                  <div key={n.id} className={s.node} data-core={n.core || undefined} data-muted={n.muted || undefined}>
                    <span className={s.nodeLabel}>{n.label[lang]}</span>
                    {n.note && <span className={s.nodeNote}>{n.note[lang]}</span>}
                  </div>
                ))}
              </div>
              {li < diagram.layers.length - 1 && <Connector at={li * STEP + STEP / 2} />}
            </Fragment>
          ))}
        </div>
        <ol className="sr-only">
          {diagram.layers.map((layer, li) => (
            <li key={li}>
              {l.layer} {li + 1}: {layer.map((n) => (n.note ? `${n.label[lang]} (${n.note[lang]})` : n.label[lang])).join(', ')}
            </li>
          ))}
        </ol>
        <figcaption className={s.figcap}>
          <strong>{diagram.title[lang]}</strong> {diagram.caption[lang]}
        </figcaption>
      </Build>
    </Section>
  )
}
