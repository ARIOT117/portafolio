import type { Lang } from './context'

/** Español sin prefijo, inglés bajo /en. */
export const localePath = (lang: Lang, path: string): string =>
  lang === 'en' ? (path === '/' ? '/en' : `/en${path}`) : path

export const stripLocale = (path: string): string => path.replace(/^\/en(?=\/|$)/, '') || '/'

export const langOfPath = (path: string): Lang => (/^\/en(\/|$)/.test(path) ? 'en' : 'es')
