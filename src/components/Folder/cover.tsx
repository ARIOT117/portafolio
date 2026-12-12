import { useEffect, useState, type CSSProperties } from 'react'
import '../../styles/fonts/covers.css'
import { gymZongKit, type Project } from '../../content/projects'
import { useT } from '../../i18n/context'
import styles from './covers.module.css'
import Picture from '../Picture'
import linIdle from '../../assets/lin/idle.svg'

let framesPromise: Promise<string[]> | null = null
let framesCache: string[] | null = null

/** ApiGym: los 3 frames del primer ejercicio del manifest (la portada los cicla). */
function loadApiGymFrames(url: string): Promise<string[]> {
  framesPromise ??= fetch(url)
    .then((r) => r.json() as Promise<{ frames: string[] }[]>)
    .then((list) => (framesCache = list[0]?.frames ?? []))
    .catch(() => [])
  return framesPromise
}

/** Imágenes de la portada: solo ApiGym las necesita (frames); el resto es [cover]. */
export function useCover(project: Project): string[] {
  const { manifest, cover } = project.assets
  const [srcs, setSrcs] = useState<string[]>(manifest ? (framesCache ?? []) : [cover])
  useEffect(() => {
    if (!manifest) return
    let alive = true
    loadApiGymFrames(manifest).then((s) => alive && setSrcs(s))
    return () => {
      alive = false
    }
  }, [manifest])
  return srcs
}

type Bi = { es: string; en: string }
const L = {
  place: { es: '1er lugar local', en: '1st place local' } satisfies Bi,
  gym: { es: 'Rutinas · sin conexión', en: 'Workouts · offline' } satisfies Bi,
  streak: { es: '12 días', en: '12 days' } satisfies Bi,
  exercises: { es: 'ejercicios', en: 'exercises' } satisfies Bi,
  ticketTotal: { es: 'TOTAL', en: 'TOTAL' } satisfies Bi,
  ticketFood: { es: 'Comida', en: 'Food' } satisfies Bi,
  cafe: { es: 'Cat café · Chihuahua', en: 'Cat café · Chihuahua' } satisfies Bi,
  question: { es: '¿Cada cuánto riego en verano?', en: 'How often do I water in summer?' } satisfies Bi,
  local: { es: 'Local · sin nube', en: 'Local · no cloud' } satisfies Bi,
  report: { es: 'Informe', en: 'Report' } satisfies Bi,
  axe: { es: 'axe · 0 violaciones', en: 'axe · 0 violations' } satisfies Bi,
  headline: { es: 'Software entregado con comprobante.', en: 'Software delivered with proof.' } satisfies Bi,
  assess: { es: 'Diagnóstico de IA', en: 'AI assessment' } satisfies Bi,
  mlHead: { es: 'Lin te ayuda a elegir Linux. La mudanza lleva tus archivos.', en: 'Lin helps you pick Linux. The move carries your files.' } satisfies Bi,
  mlPill: { es: 'Migration · RC privada', en: 'Migration · private RC' } satisfies Bi,
}

type Props = { project: Project; srcs: string[]; eager?: boolean }

function EclipseCover({ eager }: Pick<Props, 'eager'>) {
  const { lang } = useT()
  return (
    <>
      <span className={styles.erStars} />
      <span className={styles.erSphere}>
        <Picture
          className={styles.erMars}
          src="/projects/eclipse-rojo/mars-texture.webp"
          sizes="300px"
          alt=""
          draggable={false}
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
        />
        <span className={styles.erShade} />
        <span className={styles.erAnomaly} />
      </span>
      <svg className={styles.erReticle} viewBox="0 0 100 100" aria-hidden>
        <circle cx="50" cy="50" r="49" />
        <path d="M50 0v6M50 94v6M0 50h6M94 50h6M14.6 14.6l4.2 4.2M85.4 14.6l-4.2 4.2" />
      </svg>
      <span className={styles.erTitle}>
        <span className={styles.erKicker}>OPERACIÓN</span>
        <span className={styles.erName}>ECLIPSE ROJO</span>
      </span>
      <span className={styles.erTag}>
        <span>NASA SPACE APPS 2026</span>
        <span className={styles.erPlace}>{L.place[lang]}</span>
      </span>
    </>
  )
}

function GymZongCover({ eager }: Pick<Props, 'eager'>) {
  const { lang } = useT()
  const kit = {
    '--bg': gymZongKit.background,
    '--ink': gymZongKit.text,
    '--mint': gymZongKit.primary,
    '--mint-ink': gymZongKit.accentText,
    '--streak': gymZongKit.chartStreak,
  } as CSSProperties
  return (
    <span className={styles.gzRoot} style={kit}>
      <span className={styles.gzBlob} />
      <span className={styles.gzBrand}>
        <img src="/projects/gym-zong/logo.svg" alt="" draggable={false} loading={eager ? 'eager' : 'lazy'} />
        <span className={styles.gzName}>Gym Zong</span>
      </span>
      <span className={styles.gzLine}>{L.gym[lang]}</span>
      <span className={styles.gzPhone}>
        <Picture
          src="/projects/gym-zong/screen-01.webp"
          sizes="180px"
          alt=""
          draggable={false}
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
        />
      </span>
      <span className={styles.gzStreak}>
        <span className={styles.gzDot} />
        {L.streak[lang]}
      </span>
    </span>
  )
}

function ApiGymCover({ srcs, eager }: Pick<Props, 'srcs' | 'eager'>) {
  const { lang } = useT()
  return (
    <span className={styles.agRoot}>
      <img className={styles.agLogo} src="/projects/apigym/logo-b-menta.svg" alt="" draggable={false} />
      <span className={styles.agCount}>
        <span className={styles.agNum}>1,257</span>
        <span className={styles.agLabel}>{L.exercises[lang]}</span>
      </span>
      <span className={styles.agStage}>
        {srcs.map((s, i) => (
          <img
            key={s}
            src={s}
            alt=""
            draggable={false}
            decoding={eager ? 'sync' : 'async'}
            style={{ '--i': i } as CSSProperties}
          />
        ))}
      </span>
      <span className={styles.agChip}>GET /api/v1/exercises</span>
    </span>
  )
}

/** Un día del mes = una barra; la última (hoy) lleva el acento. Alturas en cqh. */
const DAYS = [3, 5, 4, 9, 4, 3, 6, 5, 11, 4, 3, 5, 7, 4, 6, 3, 10, 5, 4, 6, 8, 5, 14, 0, 0, 0, 0, 0, 0, 0]

function ImoneyCover({ eager }: Pick<Props, 'eager'>) {
  const { lang } = useT()
  return (
    <span className={styles.imRoot}>
      <span className={styles.imBrand}>
        <Picture
          src="/projects/imoney/ajolote-perfil.webp"
          alt=""
          draggable={false}
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
        />
        <span className={styles.imName}>iMoney</span>
      </span>
      <span className={styles.imDays}>
        {DAYS.map((h, i) => (
          <span
            key={i}
            className={styles.imDay}
            data-today={i === 22 || undefined}
            data-future={h === 0 || undefined}
            style={{ '--h': `${h || 2}cqh` } as CSSProperties}
          />
        ))}
      </span>
      <span className={styles.imChip}>
        <span className={styles.imDot} />
        $ 87.50 · {L.ticketFood[lang]}
      </span>
      <span className={styles.imSlot}>
        <span className={styles.imPaper}>
          <span className={styles.imShop}>ABARROTES</span>
          <span className={styles.imLine}>
            <span>TACOS x3</span>
            <span>60.00</span>
          </span>
          <span className={styles.imLine}>
            <span>HORCHATA</span>
            <span>17.50</span>
          </span>
          <span className={styles.imLine}>
            <span>REFRESCO</span>
            <span>10.00</span>
          </span>
          <span className={styles.imTotal}>
            <span>{L.ticketTotal[lang]}</span>
            <span>87.50</span>
          </span>
        </span>
      </span>
    </span>
  )
}

function CatstoreCover({ eager }: Pick<Props, 'eager'>) {
  const { lang } = useT()
  return (
    <span className={styles.csRoot}>
      <span className={styles.csSun} />
      <span className={styles.csArch}>
        <Picture
          src="/projects/catstore/home.webp"
          sizes="700px"
          alt=""
          draggable={false}
          loading={eager ? 'eager' : 'lazy'}
          decoding={eager ? 'sync' : 'async'}
        />
      </span>
      <span className={styles.csTitle}>
        Snacks <em>and</em>
        <br />
        Cats
      </span>
      <span className={styles.csPill}>{L.cafe[lang]}</span>
    </span>
  )
}

function ArdangCover() {
  const { lang } = useT()
  return (
    <span className={styles.adRoot}>
      <span className={styles.adMark}>ARDANG</span>
      <span className={styles.adSeal}>
        <span className={styles.adDot} />
        {L.local[lang]}
      </span>
      <span className={styles.adCard}>
        <span className={styles.adQuestion}>
          {L.question[lang]} <span className={styles.adCite}>[D1]</span>
        </span>
        <span className={styles.adPath}>Riego/Calendario.md · L12–L18</span>
        <span className={styles.adHash}>sha256 57c832e3</span>
      </span>
    </span>
  )
}

const SCORES = [
  { value: '86', label: { es: 'enlaces', en: 'links' } },
  { value: '0', label: { es: 'violaciones', en: 'violations' } },
  { value: '47', label: { es: 'pruebas', en: 'tests' } },
] satisfies { value: string; label: Bi }[]

function LanzaProofCover() {
  const { lang } = useT()
  return (
    <span className={styles.lpRoot}>
      <span className={styles.lpCross} data-pos="tl" />
      <span className={styles.lpCross} data-pos="tr" />
      <span className={styles.lpCross} data-pos="bl" />
      <span className={styles.lpCross} data-pos="br" />
      <span className={styles.lpHead}>
        {L.report[lang]} · LP-9b2a3f
      </span>
      <span className={styles.lpRings}>
        {SCORES.map((r, n) => (
          <span key={r.label.en} className={styles.lpScore}>
            <span className={styles.lpRing} style={{ '--v': 100 } as CSSProperties}>
              <span className={styles.lpNum} data-mark={n === 1 || undefined}>
                {r.value}
              </span>
            </span>
            <span className={styles.lpLabel}>{r.label[lang]}</span>
          </span>
        ))}
      </span>
      <span className={styles.lpRow}>
        <span>{L.axe[lang]}</span>
        <span className={styles.lpSha}>
          SHA-256 <span className={styles.lpTick} />
        </span>
      </span>
    </span>
  )
}

function LanzaCover() {
  const { lang } = useT()
  return (
    <span className={styles.lzRoot}>
      <span className={styles.lzBrand}>
        <svg viewBox="0 0 24 24" aria-hidden>
          <path d="M5 11.5 12 5l7 6.5M5 19l7-6.5 7 6.5" />
        </svg>
        LANZA
      </span>
      <span className={styles.lzHead}>
        {L.headline[lang]}
        <span className={styles.lzBar} />
      </span>
      <span className={styles.lzPill}>{L.assess[lang]}</span>
    </span>
  )
}

function MiLinuxCover({ logo }: { logo?: string }) {
  const { lang } = useT()
  return (
    <span className={styles.mlRoot}>
      <span className={styles.mlBrand}>
        {logo && <img src={logo} alt="" width={309} height={363} loading="lazy" decoding="async" draggable={false} />}
        MI LINUX
      </span>
      <span className={styles.mlHead}>{L.mlHead[lang]}</span>
      <span className={styles.mlPill}>{L.mlPill[lang]}</span>
      <img className={styles.mlLin} src={linIdle} alt="" width={220} height={250} draggable={false} />
    </span>
  )
}

/**
 * Contenido de la hoja: lo usan la hoja de la carpeta y la hoja que vuela, para que
 * sean idénticas. Todo se mide en cqw/cqh del contenedor, así escala sin deformarse.
 * La versión `eager` es la de la hoja que vuela: se congela porque no cuelga de la carpeta.
 */
export function CoverArt({ project, srcs, eager }: Props) {
  return (
    <span className={styles.cover} data-cover={project.slug} data-eager={eager || undefined} aria-hidden>
      {project.slug === 'ardang' && <ArdangCover />}
      {project.slug === 'lanza-proof' && <LanzaProofCover />}
      {project.slug === 'lanza' && <LanzaCover />}
      {project.slug === 'milinux' && <MiLinuxCover logo={project.assets.logo} />}
      {project.slug === 'eclipse-rojo' && <EclipseCover eager={eager} />}
      {project.slug === 'gym-zong' && <GymZongCover eager={eager} />}
      {project.slug === 'apigym' && <ApiGymCover srcs={srcs} eager={eager} />}
      {project.slug === 'imoney' && <ImoneyCover eager={eager} />}
      {project.slug === 'catstore' && <CatstoreCover eager={eager} />}
    </span>
  )
}
