import { animate, motion, usePresence } from 'motion/react'
import { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router'
import { getProject, type Project } from '../../content/projects'
import { useProjectText } from '../../content/useProjectText'
import { useT } from '../../i18n/context'
import { localePath } from '../../i18n/localePath'
import { duration, easeOutExpo, useReducedMotionSafe } from '../../styles/motion'
import { CoverArt, useCover } from '../Folder/cover'
import { layouts } from '../layouts'
import { projectTitleId } from '../layouts/ProjectBasics'
import LayoutErrorBoundary from './LayoutErrorBoundary'
import styles from './ProjectView.module.css'

/** Vistas oscuras: la barra y el botón Volver toman su fondo y tinta. */
const DARK_SLUGS: readonly string[] = ['eclipse-rojo', 'apigym', 'imoney', 'ardang', 'lanza', 'milinux']

const FOCUSABLE =
  'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'

export default function ProjectView({ slug }: { slug: string }) {
  const project = getProject(slug)
  return project ? <ProjectDialog project={project} /> : <NotFound />
}

function NotFound() {
  const { t, lang } = useT()
  return (
    <div className={styles.notFound}>
      <p>{t.projects.notFound}</p>
      <Link to={localePath(lang, '/')} className={styles.homeLink}>
        {t.nav.home}
      </Link>
    </div>
  )
}

/** Curva de la hoja: arranque decidido, aterrizaje suave. */
const FLIGHT_EASE = [0.32, 0.72, 0, 1] as const
const FLIGHT_S = 0.78
const LAND_S = 0.62

interface Rect {
  left: number
  top: number
  width: number
  height: number
}

interface Flight {
  from: Rect
  /** Píxeles de la hoja que tapa el panel frontal de la carpeta */
  covered: number
  lift: boolean
  /** Tamaño de la ventana y de la carpeta al medir: si cambian, el vuelo de vuelta ya no aterriza. */
  vw: number
  vh: number
  fw: number
}

const folderEl = (slug: string) =>
  document.querySelector<HTMLElement>(`[data-folder-slug="${slug}"]`)

const sheetRect = (el: HTMLElement | null): Rect | null => {
  const r = el?.querySelector('[data-folder-sheet]')?.getBoundingClientRect()
  return r ? { left: r.left, top: r.top, width: r.width, height: r.height } : null
}

/** Mide la hoja de la carpeta y cuánto tapa el panel frontal. Null si no hay carpeta visible. */
function measureFlight(slug: string): Flight | null {
  const card = folderEl(slug)
  const from = sheetRect(card)
  if (!card || !from || from.width === 0) return null
  const front = card.querySelector('[data-folder-front]')?.getBoundingClientRect()
  const covered = front ? Math.max(0, Math.min(from.height, from.top + from.height - front.top)) : 0
  return { from, covered, lift: card.matches(':hover, :focus-visible'), vw: window.innerWidth, vh: window.innerHeight, fw: card.getBoundingClientRect().width }
}

const rectStyle = (r: Rect) => ({ left: r.left, top: r.top, width: r.width, height: r.height })
const insetBottom = (px: number) => `inset(0px 0px ${Math.round(px)}px 0px)`

/** Avisa cuando el layout diferido ya está montado (sus hermanos en Suspense no montan antes). */
function LayoutMounted({ onMount }: { onMount: (ready: boolean) => void }) {
  useEffect(() => onMount(true), [onMount])
  return null
}

function ProjectDialog({ project }: { project: Project }) {
  const { t, lang, setLang } = useT()
  const baseTitle = useRef(t.meta.title)
  baseTitle.current = t.meta.title
  const location = useLocation()
  const navigate = useNavigate()
  const reduced = useReducedMotionSafe()
  const [isPresent, safeToRemove] = usePresence()
  const dialogRef = useRef<HTMLDivElement>(null)
  const bgRef = useRef<HTMLDivElement>(null)
  const flyerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const keyboardClose = useRef(false)
  const enter = useRef<{ stop: () => void }[]>([])
  const bgTimer = useRef(0)
  const { slug } = project
  const text = useProjectText(project)
  const tone = DARK_SLUGS.includes(slug) ? 'dark' : 'light'
  const Layout = layouts[slug]
  const srcs = useCover(project)

  // Se decide al montar: con la home debajo y movimiento normal hay vuelo; si no, un fade corto.
  const [fromHome] = useState(() => Boolean((location.state as { backgroundLocation?: unknown } | null)?.backgroundLocation))
  const [flight] = useState<Flight | null>(() => (fromHome && !reduced ? measureFlight(slug) : null))
  const [ready, setReady] = useState(!flight)
  const scrollerRef = useRef<HTMLDivElement>(null)
  const [scrolled, setScrolled] = useState(false)
  const [viewBg, setViewBg] = useState<string>()
  // El layout es diferido: la medición del fondo espera a que aparezca en el DOM.
  const [layoutReady, setLayoutReady] = useState(false)

  // Si cambió el idioma con el diálogo abierto, «atrás» llevaría a la home del otro idioma.
  const [openLang] = useState(lang)
  const close = useCallback(
    (byKeyboard = false) => {
      keyboardClose.current = byKeyboard
      if (fromHome && openLang === lang) navigate(-1)
      else navigate(localePath(lang, '/'), { replace: true })
    },
    [fromHome, openLang, lang, navigate],
  )

  // La carpeta se congela con su pose actual mientras la hoja vuela. La hoja de la
  // carpeta solo se oculta cuando las imágenes de la que vuela ya están pintables
  // (si no, habría un hueco de un frame).
  useLayoutEffect(() => {
    if (!flight) return
    const card = folderEl(slug)
    const flyer = flyerRef.current
    // Congela la pose a mitad de transición (hover recién hecho) para que `transition: none` no la salte.
    const parts = Array.from(card?.querySelectorAll<HTMLElement>('[data-folder-part]') ?? [])
    const prevTransforms = parts.map((el) => el.style.transform)
    parts.forEach((el) => {
      el.style.transform = getComputedStyle(el).transform
    })
    card?.setAttribute('data-flying', '')
    if (flight.lift) card?.setAttribute('data-lift', '')
    // Se muestra la hoja que vuela cuando sus imágenes ya están decodificadas; solo
    // entonces (y un par de frames después) se oculta la hoja de la carpeta.
    let alive = true
    const imgs = Array.from(flyer?.querySelectorAll('img') ?? [])
    Promise.all(imgs.map((i) => i.decode().catch(() => undefined))).then(() => {
      if (!alive) return
      if (flyer) flyer.style.visibility = 'visible'
      requestAnimationFrame(() => requestAnimationFrame(() => alive && card?.setAttribute('data-hide', '')))
    })
    return () => {
      alive = false
      card?.removeAttribute('data-flying')
      card?.removeAttribute('data-lift')
      card?.removeAttribute('data-hide')
      parts.forEach((el, i) => {
        el.style.transform = prevTransforms[i] ?? ''
      })
    }
  }, [flight, slug])

  // Barra superior: aparece al hacer scroll y toma el fondo del layout (claro u oscuro)
  useEffect(() => {
    const sc = scrollerRef.current
    if (!sc) return
    const onScroll = () => setScrolled(sc.scrollTop > 8)
    sc.addEventListener('scroll', onScroll, { passive: true })
    const id = requestAnimationFrame(() => {
      const el = sc.firstElementChild
      const bg = el ? getComputedStyle(el).backgroundColor : ''
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') {
        setViewBg(bg)
      }
    })
    return () => {
      sc.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(id)
    }
  }, [layoutReady])

  // Título de la pestaña: "<proyecto> · Diego Esparza (ARIOT117)"; al cerrar vuelve al título base
  // (LangProvider fija el título base en su efecto, que corre después del de este hijo:
  // por eso se reaplica en el siguiente frame al cambiar de idioma.)
  const ownTitle = useRef('')
  useEffect(() => {
    const title = `${text.name} · Diego Esparza (ARIOT117)`
    ownTitle.current = title
    const set = () => {
      document.title = title
    }
    set()
    const id = requestAnimationFrame(set)
    return () => cancelAnimationFrame(id)
  }, [text.name, lang])
  useEffect(
    () => () => {
      // Con AnimatePresence la vista anterior se desmonta al terminar su salida,
      // cuando la siguiente («Siguiente proyecto») ya puso su título: no pisarlo.
      if (document.title === ownTitle.current) document.title = baseTitle.current
    },
    [],
  )

  // Bloqueo de scroll del body
  useEffect(() => {
    const root = document.documentElement
    const prev = { overflow: root.style.overflow, padding: root.style.paddingInlineEnd }
    // Compensa la barra de scroll que desaparece para que la home no se desplace
    const bar = window.innerWidth - root.clientWidth
    root.style.overflow = 'hidden'
    if (bar > 0) root.style.paddingInlineEnd = `${bar}px`
    return () => {
      root.style.overflow = prev.overflow
      root.style.paddingInlineEnd = prev.padding
    }
  }, [])

  // Foco al diálogo al abrir: el lector anuncia su nombre y el primer Tab llega a «Volver».
  useEffect(() => {
    const id = requestAnimationFrame(() => dialogRef.current?.focus({ preventScroll: true }))
    return () => cancelAnimationFrame(id)
  }, [slug])

  // Entrada: la hoja sale de la carpeta y crece hasta ser la página
  useEffect(() => {
    const flyer = flyerRef.current
    const bg = bgRef.current
    if (!flight || !flyer || !bg) return
    const full = { left: 0, top: 0, width: window.innerWidth, height: window.innerHeight }
    const fly = animate(flyer, { ...full, borderRadius: 0 }, { duration: FLIGHT_S, ease: FLIGHT_EASE })
    // La hoja termina de salir del panel mientras empieza a crecer
    const reveal = animate(flyer, { clipPath: insetBottom(0) }, { duration: 0.34, ease: easeOutExpo })
    enter.current = [fly, reveal]
    // Crossfade al fondo de la vista cuando la imagen ya casi cubre la pantalla
    bgTimer.current = window.setTimeout(() => {
      enter.current.push(animate(bg, { opacity: 1 }, { duration: 0.32, ease: 'easeOut' }))
    }, 440)
    let alive = true
    fly.then(() => {
      if (!alive) return
      setReady(true)
      enter.current = [animate(flyer, { opacity: 0 }, { duration: 0.28, ease: 'easeOut' })]
    })
    return () => {
      alive = false
      window.clearTimeout(bgTimer.current)
    }
  }, [flight])

  // Salida: el contenido se apaga, la hoja se encoge a la carpeta y el dibujo reaparece
  useEffect(() => {
    if (isPresent) return
    // Foco de vuelta a la carpeta. Con ratón no se dibuja el anillo; con teclado sí.
    const card = folderEl(slug)
    if (card) {
      card.focus(
        keyboardClose.current
          ? { preventScroll: true }
          : ({ preventScroll: true, focusVisible: false } as FocusOptions),
      )
    }

    const flyer = flyerRef.current
    const bg = bgRef.current
    const root = dialogRef.current
    // Si la ventana o la carpeta cambiaron de tamaño, el destino medido ya no vale: salida con fundido.
    const resized =
      !!flight &&
      !!card &&
      (window.innerWidth !== flight.vw || window.innerHeight !== flight.vh || Math.abs(card.getBoundingClientRect().width - flight.fw) > 1)
    if (!flight || !flyer || !bg || !root || !card || resized) {
      if (!root) return safeToRemove?.()
      const fade = animate(root, { opacity: 0 }, { duration: reduced ? 0.15 : 0.2, ease: 'easeOut' })
      fade.then(() => safeToRemove?.())
      return () => fade.stop()
    }

    window.clearTimeout(bgTimer.current)
    enter.current.forEach((c) => c.stop())
    let alive = true
    const target = sheetRect(card) ?? flight.from
    const run = async () => {
      await animate(flyer, { opacity: 1 }, { duration: 0.16, ease: 'easeOut' })
      if (!alive) return
      animate(bg, { opacity: 0 }, { duration: 0 })
      await Promise.all([
        animate(flyer, { ...rectStyle(target), borderRadius: 8 }, { duration: LAND_S, ease: FLIGHT_EASE }),
        animate(flyer, { clipPath: insetBottom(flight.covered) }, { duration: 0.3, delay: LAND_S - 0.3, ease: 'easeIn' }),
      ])
      if (alive) safeToRemove?.()
    }
    run()
    const guard = window.setTimeout(() => safeToRemove?.(), 1600)
    return () => {
      alive = false
      window.clearTimeout(guard)
    }
  }, [isPresent]) // eslint-disable-line react-hooks/exhaustive-deps

  // Escape y focus trap básico
  useEffect(() => {
    if (!isPresent) return
    const onKey = (e: KeyboardEvent) => {
      // Con un visor de imagen abierto, Escape lo cierra el propio <dialog>; el proyecto sigue.
      if (e.key === 'Escape' && dialogRef.current?.querySelector('dialog[open]')) return
      if (e.key === 'Escape') {
        e.preventDefault()
        close(true)
        return
      }
      if (e.key !== 'Tab') return
      const items = Array.from(dialogRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])
      if (items.length === 0) return
      const first = items[0]!
      const last = items[items.length - 1]!
      const current = document.activeElement
      const inside = dialogRef.current?.contains(current)
      if (!inside || (e.shiftKey && (current === first || current === dialogRef.current))) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus()
      } else if (!e.shiftKey && current === last) {
        e.preventDefault()
        first.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isPresent, close])

  const fadeTime = reduced ? 0.15 : duration.base
  const surface = `color-mix(in srgb, ${project.accent} 6%, var(--color-bg))`

  return (
    <motion.div
      ref={dialogRef}
      initial={flight ? false : { opacity: 0, scale: reduced ? 1 : 0.985 }}
      animate={flight ? undefined : { opacity: 1, scale: 1, transition: { duration: fadeTime, ease: easeOutExpo } }}
      role="dialog"
      aria-modal="true"
      tabIndex={-1}
      aria-labelledby={projectTitleId(slug)}
      className={styles.view}
    >
      <div ref={bgRef} className={styles.bg} style={{ background: surface, opacity: flight ? 0 : 1 }} />
      {flight && (
        <div
          ref={flyerRef}
          aria-hidden
          className={`${styles.flyer} ${styles.flyerLight}`}
          style={{
            ...rectStyle(flight.from),
            borderRadius: 8,
            visibility: 'hidden',
            clipPath: insetBottom(flight.covered),
            ['--accent' as string]: project.accent,
          }}
        >
          <CoverArt project={project} srcs={srcs} eager />
        </div>
      )}
      <motion.div
        ref={contentRef}
        className={styles.content}
        initial={false}
        animate={{ opacity: ready && isPresent ? 1 : 0 }}
        transition={{ duration: isPresent ? (reduced ? 0.15 : 0.35) : 0.12, delay: isPresent && flight ? 0.16 : 0, ease: 'easeOut' }}
      >
        <button type="button" className={styles.close} data-tone={tone} style={viewBg ? ({ '--view-bg': viewBg } as React.CSSProperties) : undefined} onClick={(e) => close(e.detail === 0)} aria-label={t.projects.backLabel}>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M10 3.5 5.5 8l4.5 4.5" />
          </svg>
          {t.projects.back}
        </button>
        <div role="group" aria-label={t.nav.language} className={styles.lang} data-tone={tone} style={viewBg ? ({ '--view-bg': viewBg } as React.CSSProperties) : undefined}>
          {(['es', 'en'] as const).map((code) => {
            const short = code === 'es' ? t.nav.langEs : t.nav.langEn
            const label = code === 'es' ? t.nav.langEsLabel : t.nav.langEnLabel
            return (
              <button key={code} type="button" lang={code} aria-pressed={lang === code} aria-label={`${short} · ${label}`} onClick={() => setLang(code)}>
                {short}
              </button>
            )
          })}
        </div>
        <div ref={scrollerRef} className={styles.scroller}>
          <LayoutErrorBoundary>
            <Suspense fallback={null}>
              <Layout project={project} />
              <LayoutMounted onMount={setLayoutReady} />
            </Suspense>
          </LayoutErrorBoundary>
        </div>
        <div
          aria-hidden
          className={styles.bar}
          data-visible={scrolled || undefined}
          data-tone={tone}
          style={viewBg ? ({ '--view-bg': viewBg } as React.CSSProperties) : undefined}
        />
      </motion.div>
    </motion.div>
  )
}
