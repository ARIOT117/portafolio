import { useEffect, useState } from 'react'
import { caseStudies, type CaseMedia } from '../../content/cases'
import type { Project } from '../../content/projects'
import { useProjectText } from '../../content/useProjectText'
import { useT } from '../../i18n/context'
import ArchitectureDiagram from '../case/ArchitectureDiagram'
import { LimitList } from '../case/Limitations'
import { useL } from '../case/shared'
import StackWhy from '../case/StackWhy'
import Lin from '../Lin/Lin'
import { Build } from '../motion/ScrollScene'
import Picture from '../Picture'
import { ProjectClosing, ProjectLinks, projectTitleId } from './ProjectBasics'
import styles from './MilinuxLayout.module.css'

/** Cuánto dura el saludo antes de que Lin vuelva a la mudanza. */
const HELLO_MS = 5000

/** Textos aquí y no en src/i18n: viajan en el chunk del caso y no en el de la home. */
const COPY = {
  es: {
    what: 'Mi Linux Migration es una app de escritorio para mudar tus archivos a Linux.',
    credit: 'La plataforma Mi Linux, Lin y la marca son de Christian Estrada. Migration es mío.',
    say: 'Saludar a Lin',
    pause: 'Pausar a Lin',
    lines: [
      '¡Hola! Soy Lin, la asistente de Mi Linux. Me creó Christian Estrada.',
      'Te ayudo a elegir una distro y te guío para instalarla.',
      'La mudanza de Diego lleva tus archivos sin tocar tu equipo.',
      'Ojo: la mudanza todavía es una versión de prueba privada.',
    ],
    app: 'La app',
    appLead: 'Pasarse a Linux da miedo por tres cosas: perder archivos, no saber qué será de los programas y que una herramienta rompa el equipo. La mudanza analiza el equipo sin tocarlo, explica qué pasa con cada programa y guarda lo que elijas en un respaldo verificado.',
    who: 'Quién hizo qué',
    christian: [
      'Hizo la plataforma Mi Linux, a Lin y la identidad de marca. Después rehízo la identidad de la landing.',
      'Lin y la marca se usan con su permiso y no están bajo licencia abierta.',
    ],
    ai: 'En Migration usé modelos de IA para planificar, implementar y revisar; yo diseñé la arquitectura y el modelo de amenazas y decidí qué cambios entraban.',
    move: 'Cómo es la mudanza',
    moments: ['Elegir archivos', 'Ver el plan antes de tocar nada', 'Comprobar'],
    tested: 'Cómo se probó',
    details: 'Detalles técnicos',
    closing: 'Lin y el logo son de Mi Linux, se usan con permiso de Christian; esta versión de Lin todavía no es la final.',
  },
  en: {
    what: 'Mi Linux Migration is a desktop app to move your files to Linux.',
    credit: 'The Mi Linux platform, Lin and the brand belong to Christian Estrada. Migration is mine.',
    say: 'Say hi to Lin',
    pause: 'Pause Lin',
    lines: [
      'Hi! I\'m Lin, the Mi Linux assistant. Christian Estrada created me.',
      'I help you pick a distro and guide you through installing it.',
      'Diego\'s move tool carries your files without changing your machine.',
      'Heads up: the move tool is still a private release candidate.',
    ],
    app: 'The app',
    appLead: 'Moving to Linux is scary for three reasons: losing files, not knowing what happens to your programs, and a tool breaking the machine. The move reads the machine without changing it, explains what happens to each program, and saves what you pick in a verified backup.',
    who: 'Who did what',
    christian: [
      'Built the Mi Linux platform, Lin and the brand identity. Later redid the identity of the landing page.',
      'Lin and the brand are used with his permission and are not under an open license.',
    ],
    ai: 'In Migration I used AI models to plan, implement and review; I designed the architecture and the threat model and decided which changes went in.',
    move: 'How the move works',
    moments: ['Choose your files', 'See the plan before anything is touched', 'Verify'],
    tested: 'How it was tested',
    details: 'Technical details',
    closing: 'Lin and the logo belong to Mi Linux and are used with Christian\'s permission; this version of Lin is not the final one yet.',
  },
}

/** Captura real; se abre a tamaño completo en otra pestaña. */
function Shot({ media, sizes, eager }: { media: CaseMedia; sizes: string; eager?: boolean }) {
  const { lang, l } = useL()
  return (
    <a className={styles.shot} href={media.src} target="_blank" rel="noopener noreferrer">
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
    </a>
  )
}

export default function MilinuxLayout({ project }: { project: Project }) {
  const { lang } = useT()
  const { l } = useL()
  const c = COPY[lang]
  const text = useProjectText(project)
  const study = caseStudies.milinux!
  const [welcome, ...moments] = study.media
  const [presses, setPresses] = useState(0)
  const [hello, setHello] = useState(false)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    // El saludo se pide antes para que Lin no parpadee al primer clic.
    new Image().src = '/projects/milinux/lin/hola.png'
  }, [])

  useEffect(() => {
    if (!hello) return
    const id = window.setTimeout(() => setHello(false), HELLO_MS)
    return () => window.clearTimeout(id)
  }, [hello, presses])

  return (
    <div className={styles.root} data-paused={paused || undefined}>
      <header role="none" className={`${styles.wrap} ${styles.hero}`}>
        <div className={styles.intro}>
          <h1 id={projectTitleId(project.slug)} tabIndex={-1} className={styles.title}>{text.name}</h1>
          <p className={styles.what}>{c.what}</p>
          <p className={styles.credit}>{c.credit}</p>
          <ProjectLinks project={project} />
        </div>
        <section className={styles.stage} aria-label="Lin">
          <div className={styles.bubbleSlot}>
            <p role="status" className={styles.bubble}>{hello ? c.lines[(presses - 1) % c.lines.length] : ''}</p>
          </div>
          <div className={styles.floor}>
            <Lin pose={hello ? 'hola' : 'mudanza'} className={styles.heroLin} />
          </div>
          <div className={styles.actions}>
            <button
              type="button"
              className={styles.button}
              onClick={() => {
                setPresses(presses + 1)
                setHello(true)
              }}
            >
              {c.say}
            </button>
            <button type="button" className={styles.button} aria-pressed={paused} onClick={() => setPaused(!paused)}>
              {c.pause}
            </button>
          </div>
        </section>
      </header>

      <section className={styles.wrap} aria-labelledby="ml-app">
        <h2 id="ml-app" className={styles.h2}>{c.app}</h2>
        <p className={styles.lead}>{c.appLead}</p>
        <figure className={styles.welcome}>
          <Lin pose="asomada" className={styles.peek} />
          <Shot media={welcome!} eager sizes="(min-width: 72rem) 68rem, 92vw" />
          <figcaption>{welcome!.caption[lang]} {study.status.label[lang]}. {study.status.detail[lang]}</figcaption>
        </figure>
      </section>

      <section className={styles.wrap} aria-labelledby="ml-who">
        <div className={styles.whoHead}>
          <h2 id="ml-who" className={styles.h2}>{c.who}</h2>
          <Lin pose="codeando" />
        </div>
        <div className={styles.who}>
          <div>
            <h3 className={styles.h3}>Christian Estrada</h3>
            {c.christian.map((p) => <p key={p}>{p}</p>)}
          </div>
          <div>
            <h3 className={styles.h3}>Diego Esparza</h3>
            <ul>{text.role.map((r) => <li key={r}>{r}</li>)}</ul>
            <p>{c.ai}</p>
          </div>
        </div>
      </section>

      <section className={styles.wrap} aria-labelledby="ml-move">
        <h2 id="ml-move" className={styles.h2}>{c.move}</h2>
        {moments.map((m, i) => (
          <Build as="figure" key={m.src} className={styles.moment}>
            <Shot media={m} sizes="(min-width: 60rem) 46rem, 92vw" />
            <figcaption>
              <h3 className={styles.h3}>{c.moments[i]}</h3>
              <p>{m.caption[lang]}</p>
            </figcaption>
          </Build>
        ))}
      </section>

      <section id="caso-resultados" className={styles.wrap} aria-labelledby="ml-facts">
        <h2 id="ml-facts" className={styles.h2}>{l.facts}</h2>
        <ul className={styles.facts}>
          {study.facts.map((f) => (
            <li key={f.value}>
              <p className={styles.value}>{f.value}</p>
              <div>
                <p className={styles.factLabel}>{f.label[lang]}</p>
                <p className={styles.source}>{f.source[lang]}</p>
              </div>
            </li>
          ))}
        </ul>
        <h3 className={styles.h3}>{c.tested}</h3>
        <p className={styles.lead}>{study.testing[lang]}</p>
      </section>

      <section id="caso-decisiones" className={styles.wrap} aria-labelledby="ml-dec">
        <h2 id="ml-dec" className={styles.h2}>{l.decisions}</h2>
        <ul className={styles.decisions}>
          {study.decisions[lang].map((d) => (
            <li key={d.title}>
              <h3 className={styles.h3}>{d.title}</h3>
              <p>{d.why}</p>
            </li>
          ))}
        </ul>
        <details className={styles.details}>
          <summary>{c.details}</summary>
          <p className={styles.lead}>{l.code}: {study.code[lang]}. {project.stack.join(', ')}.</p>
          {study.architecture && <ArchitectureDiagram diagram={study.architecture} />}
          <h3 className={styles.h3}>{l.challenges}</h3>
          <ul className={styles.decisions}>
            {study.challenges[lang].map((x) => (
              <li key={x.challenge}>
                <p><strong>{x.challenge}</strong></p>
                <p>{x.solution}</p>
              </li>
            ))}
          </ul>
          <StackWhy items={study.stack} />
        </details>
      </section>

      <section id="caso-limites" className={`${styles.wrap} ${styles.limits}`} aria-labelledby="ml-limits">
        <h2 id="ml-limits" className={styles.h2}>{l.limits}</h2>
        <Lin pose="error" className={styles.errorLin} />
        <div className={styles.limitList}>
          <LimitList items={study.limitations[lang]} />
        </div>
      </section>

      <div className={styles.wrap}>
        <ProjectClosing project={project} />
        <p className={styles.notice}>{c.closing}</p>
      </div>
    </div>
  )
}
