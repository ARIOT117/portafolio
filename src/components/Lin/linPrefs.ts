import { useSyncExternalStore } from 'react'

const HIDDEN_KEY = 'lin-hidden'
const CROSSED_KEY = 'lin-crossed'

const listeners = new Set<() => void>()
let memory = true // por si localStorage está bloqueado

const readVisible = () => {
  try {
    return window.localStorage.getItem(HIDDEN_KEY) !== '1'
  } catch {
    return memory
  }
}

/** Preferencia del control del Footer: Lin visible u oculto (localStorage). */
export function setLinVisible(visible: boolean): void {
  memory = visible
  try {
    if (visible) window.localStorage.removeItem(HIDDEN_KEY)
    else window.localStorage.setItem(HIDDEN_KEY, '1')
  } catch {
    /* sin localStorage: solo en memoria */
  }
  listeners.forEach((l) => l())
}

export function useLinVisible(): boolean {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    readVisible,
    () => true,
  )
}

/** Lin cruza la home una sola vez por visita (sessionStorage). */
export function linCrossedThisSession(): boolean {
  try {
    return window.sessionStorage.getItem(CROSSED_KEY) === '1'
  } catch {
    return true // sin sessionStorage no se puede garantizar «una vez»: mejor no cruzar
  }
}

export function markLinCrossed(): void {
  try {
    window.sessionStorage.setItem(CROSSED_KEY, '1')
  } catch {
    /* ignorar */
  }
}
