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
  decode: 200, // ARIOT117 se decodifica (hasta ~1300)
  track: 1300, // el tracking se cierra (1000)
  name: 1700, // aparece el nombre
  fade: 2800, // el nombre se desvanece (400)
} as const

/** Duración de la fase `type`: versión completa (~3.3 s, solo al repetir) y corta (0.6 s, la automática). */
export const TYPE_MS = 3300
export const TYPE_MS_SHORT = 600
/** Duración del vuelo a la Nav (igual en ambos modos). Total: completa 3.7 s, corta 1 s. */
export const FLY_MS = 400

export type IntroMode = 'full' | 'short'

let mode: IntroMode = 'short'

export function getIntroMode(): IntroMode {
  return mode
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
  mode = 'full'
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
  mode = 'short'
  listeners.forEach((l) => l())
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useIntroPhase(): IntroPhase {
  return useSyncExternalStore(subscribe, getIntroPhase, () => 'done' as IntroPhase)
}
