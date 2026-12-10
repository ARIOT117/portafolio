import { useSyncExternalStore } from 'react'

/**
 * Fase de la intro, compartida entre Intro, Nav y Hero.
 * - type: letras de ARIOT117 entrando sobre el overlay
 * - fly: la palabra viaja a la Nav, el overlay se desvanece y el Hero entra
 * - done: intro terminada (o no hubo intro)
 */
export type IntroPhase = 'type' | 'fly' | 'done'

export const INTRO_STORAGE_KEY = 'intro-seen'

/** Línea de tiempo de la versión completa (ms desde que arranca la intro). Una sola fuente para JS y CSS. */
export const INTRO_TIMELINE = {
  marks: 0, // marcas de registro (dibujo 900)
  guides: 200, // guías horizontales
  labels: 300, // rótulos mono de la hoja
  decode: 900, // ARIOT117 se decodifica (hasta ~2000)
  dim: 1300, // línea de cota (dibujo 900)
  note: 1900, // anotación sobre la cota
  punch: 2200, // golpe de luz y bloqueo
  track: 2600, // el tracking se cierra (1000)
  rows: 2700, // primera fila del cajetín; cada una +300
  underline: 3100, // subrayado azul bajo "Diego Esparza"
  name: 4400, // aparece el nombre; cota y guías se retraen (700)
  fade: 5400, // todo menos la palabra se desvanece (400)
  marksFade: 4800, // las marcas se desvanecen (1000)
} as const

/** Duración de la fase `type`: versión completa (~5.8 s) y corta (~1.1 s). */
export const TYPE_MS = 5800
export const TYPE_MS_SHORT = 1100
/** Duración del vuelo a la Nav (igual en ambos modos). Total: completa 6.3 s, corta 1.6 s. */
export const FLY_MS = 500

export type IntroMode = 'full' | 'short'

/** Dispositivos modestos o con ahorro de datos reciben la versión corta. */
export function getIntroMode(): IntroMode {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } }
  const cores = nav.hardwareConcurrency
  const mem = nav.deviceMemory
  const low =
    (typeof cores === 'number' && cores <= 4) ||
    (typeof mem === 'number' && mem <= 4) ||
    nav.connection?.saveData === true
  return low ? 'short' : 'full'
}

function shouldSkipIntro(): boolean {
  // Entrada directa a una vista de proyecto: sin intro
  const path = window.location.pathname
  if (path.startsWith('/p/') || path.startsWith('/en/p/')) return true
  try {
    if (window.sessionStorage.getItem(INTRO_STORAGE_KEY)) return true
  } catch {
    /* sin sessionStorage: se muestra */
  }
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

let phase: IntroPhase | null = null
const listeners = new Set<() => void>()

export function getIntroPhase(): IntroPhase {
  if (phase === null) phase = shouldSkipIntro() ? 'done' : 'type'
  return phase
}

export function setIntroPhase(next: IntroPhase): void {
  if (phase === next) return
  phase = next
  listeners.forEach((l) => l())
}

/** Salta la intro: la palabra vuela directo a la Nav. */
export function skipIntro(): void {
  if (getIntroPhase() === 'type') setIntroPhase('fly')
}

/** Repite la intro completa desde arriba (botón del Footer). */
export function replayIntro(): void {
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  setIntroPhase('type')
}

export function markIntroSeen(): void {
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1')
  } catch {
    /* ignorar */
  }
}

/** Solo para pruebas. */
export function resetIntroForTests(): void {
  phase = null
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useIntroPhase(): IntroPhase {
  return useSyncExternalStore(subscribe, getIntroPhase, () => 'done' as IntroPhase)
}
