import { motion } from 'motion/react'
import { useEffect, useState } from 'react'
import type { CSSProperties } from 'react'
import '../../styles/fonts/bricolage.css'
import '../../styles/fonts/inter.css'
import type { Project } from '../../content/projects'
import { useProjectText } from '../../content/useProjectText'
import { useT } from '../../i18n/context'
import { duration, easeOutExpo, useReducedMotionSafe } from '../../styles/motion'
import { Build, ScrollScene } from '../motion/ScrollScene'
import CaseNotes from '../case/CaseNotes'
import { ProjectClosing, ProjectLinks, projectTitleId } from './ProjectBasics'
import styles from './CatstoreLayout.module.css'
import Picture from '../Picture'

type Lang = 'es' | 'en'
const pick = (lang: Lang, v: { es: string; en: string }) => v[lang]

/* Textos propios de esta vista (no existen en i18n). */
const local = {
  featuresTitle: { es: 'Qué tiene', en: 'What it has' },
  inDemo: { es: 'Funciona en la muestra', en: 'Works in the demo' },
  needsServer: { es: 'Necesita servidor', en: 'Needs a server' },
  featuresLead: {
    es: 'Programado en PHP y MySQL; el código está en el repositorio. La muestra en línea no tiene servidor: cuentas, carrito, pedidos y foto de perfil no están activos.',
    en: 'Built in PHP and MySQL; the code is in the repository. The online demo has no server: accounts, cart, orders and profile photo are not active.',
  },
  shots: [
    {
      tab: { es: 'Inicio', en: 'Home' },
      alt: {
        es: 'Inicio de Snacks & Cats: "Café con gatos en el centro de Chihuahua." con un gato negro con moño rosa sobre fondo terracota',
        en: 'Snacks & Cats home page: "Café con gatos en el centro de Chihuahua." with a black cat wearing a pink bow tie on a terracotta background',
      },
    },
    {
      tab: { es: 'El menú', en: 'Menu' },
      alt: {
        es: 'Página Menú: categorías arriba y bebidas con café, como latte y capuchino, con precios en pesos mexicanos',
        en: 'Menu page: categories on top and coffee drinks such as latte and cappuccino with prices in Mexican pesos',
      },
    },
    {
      tab: { es: 'Tiendita', en: 'Shop' },
      alt: {
        es: 'Tiendita: productos para gatos como alimento y juguetes, con filtros y buscador',
        en: 'Shop page: cat products such as food and toys, with filters and a search bar',
      },
    },
  ],
  mobile: {
    es: 'Inicio de Snacks & Cats en un teléfono',
    en: 'Snacks & Cats home page on a phone',
  },
  tablist: { es: 'Páginas del sitio', en: 'Site pages' },
  stageLabel: {
    es: 'Capturas del sitio en computadora y teléfono',
    en: 'Site screenshots on desktop and phone',
  },
  features: [
    {
      t: { es: 'El menú', en: 'The menu' },
      d: {
        es: 'Bebidas con café, sin café, frappés, refreshers y limonadas, con precios en pesos.',
        en: 'Coffee and non-coffee drinks, frappés, refreshers and lemonades, priced in pesos.',
      },
    },
    {
      t: { es: 'La cafetería', en: 'The cafe' },
      d: {
        es: 'Ubicación en el centro de Chihuahua, mapa en Maps y contacto por WhatsApp.',
        en: 'Location in downtown Chihuahua, a Maps link and WhatsApp contact.',
      },
    },
    {
      t: { es: 'Tiendita', en: 'Shop' },
      d: {
        es: 'Productos para tu gato: alimento, juguetes y premios, con buscador y filtros.',
        en: 'Products for your cat: food, toys and treats, with search and filters.',
      },
    },
    {
      t: { es: 'Cuentas', en: 'Accounts' },
      d: { es: 'Registro e inicio de sesión.', en: 'Sign up and sign in.' },
    },
    {
      t: { es: 'Carrito persistente', en: 'Persistent cart' },
      d: { es: 'Se guarda con la cuenta.', en: 'Saved with the account.' },
    },
    {
      t: { es: 'Mis pedidos', en: 'My orders' },
      d: { es: 'Historial de compras de prueba.', en: 'History of test purchases.' },
    },
    {
      t: { es: 'Foto de perfil privada', en: 'Private profile photo' },
      d: { es: 'Solo se ve desde la cuenta que la sube.', en: 'Visible only to the account that uploads it.' },
    },
  ],
} as const

const URL_TEXT = 'catstore-puce.vercel.app'

export default function CatstoreLayout({ project }: { project: Project }) {
  const { lang } = useT()
  const text = useProjectText(project)
  const [brand, ...rest] = text.name.split('·')
  const sub = rest.join('·').trim()
  const reduced = useReducedMotionSafe()
  const [home, menu, shop, mobile] = project.assets.images
  const shotSrc = [home!, menu!, shop!]
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (reduced || paused) return
    const id = window.setInterval(() => setActive((i) => (i + 1) % shotSrc.length), 4800)
    return () => window.clearInterval(id)
    // shotSrc.length es constante
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, paused])

  return (
    <div
      className={styles.page}
      style={{ '--pb-ink': '#231d19', '--pb-ink-2': '#55513f', '--pb-ink-3': '#6b6753', '--pb-line': '#ddd3c0', '--pb-bg': '#faf8f4', '--pb-accent': '#a93f2a' } as CSSProperties}
    >
      <ScrollScene as="section" className={styles.hero}>
        <div className={styles.heroText}>
          <Build as="h1" i={1} id={projectTitleId(project.slug)} tabIndex={-1} className={styles.title}>
            {brand?.trim()}
            {sub && (
              <>
                {/* Espacios como nodos de texto (el título es flex, no se ven) para que el nombre accesible sea "CATSTORE · Snacks and Cats" */}
                {' '}
                <span className="sr-only">·</span>{' '}
                <span className={styles.sub}>{sub}</span>
              </>
            )}
          </Build>
          <div className={styles.intro}>
            <Build as="p" i={2} className={styles.kicker}>{text.kicker}</Build>
            <Build as="p" i={2} className={styles.summary}>{text.summary}</Build>
            <ProjectLinks project={project} build={3} />
          </div>
        </div>

        <Build i={2}>
        <motion.div
          className={styles.stage}
          role="group"
          aria-label={pick(lang, local.stageLabel)}
          initial={{ opacity: 0, y: reduced ? 0 : 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduced ? 0.12 : duration.slow, ease: easeOutExpo, delay: reduced ? 0 : 0.1 }}
        >
          <div className={styles.tabs} role="group" aria-label={pick(lang, local.tablist)}>
            {local.shots.map((sh, i) => (
              <button
                key={sh.tab.es}
                type="button"
                className={styles.tab}
                aria-pressed={active === i}
                onClick={() => {
                  setActive(i)
                  setPaused(true)
                }}
              >
                {pick(lang, sh.tab)}
              </button>
            ))}
          </div>
          <figure className={styles.browser}>
            <div className={styles.bar} aria-hidden>
              <span className={styles.url}>
                <svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round">
                  <rect x="2.5" y="5.5" width="7" height="5" rx="1" />
                  <path d="M4 5.5V4a2 2 0 0 1 4 0v1.5" />
                </svg>
                {URL_TEXT}
              </span>
            </div>
            <div className={styles.screens}>
              {shotSrc.map((src, i) => (
                <Picture
                  key={src}
                  className={styles.screen}
                  sizes="(min-width: 62rem) 76rem, 100vw"
                  data-active={active === i}
                  src={src}
                  alt={pick(lang, local.shots[i]!.alt)}
                  aria-hidden={active === i ? undefined : true}
                  width={1440}
                  height={900}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              ))}
            </div>
          </figure>
          <figure className={styles.phone}>
            <Picture src={mobile!} sizes="152px" alt={pick(lang, local.mobile)} width={780} height={1688} loading="lazy" decoding="async" />
          </figure>
        </motion.div>
        </Build>
      </ScrollScene>

      <ScrollScene as="section" className={styles.features} aria-labelledby="catstore-features">
        <div className={styles.featuresInner}>
          <Build className={styles.featuresHead}>
            <h2 id="catstore-features" className={styles.h2}>{pick(lang, local.featuresTitle)}</h2>
            <p className={styles.lead}>{pick(lang, local.featuresLead)}</p>
          </Build>
          {[
            { title: local.inDemo, items: local.features.slice(0, 3) },
            { title: local.needsServer, items: local.features.slice(3) },
          ].map((g, i) => (
            <Build key={g.title.es} i={i}>
              <h3 className={styles.h3}>{pick(lang, g.title)}</h3>
              <dl className={styles.featureList}>
                {g.items.map((f) => (
                  <div key={f.t.es}>
                    <dt>{pick(lang, f.t)}</dt>
                    <dd>{pick(lang, f.d)}</dd>
                  </div>
                ))}
              </dl>
            </Build>
          ))}
        </div>
      </ScrollScene>

      <CaseNotes slug="catstore" tone="light" />
      <div className={styles.closingWrap}>
        <ProjectClosing project={project} />
      </div>
    </div>
  )
}
