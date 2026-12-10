import { useCallback, useEffect, useMemo, type ReactNode } from 'react'
import { useLocation, useNavigate, type Location } from 'react-router'
import { en } from './en'
import { es, type Dict } from './es'
import { LangContext, type Lang } from './context'
import { langOfPath, localePath, stripLocale } from './localePath'

const dictionaries: Record<Lang, Dict> = { es, en }

/** El idioma lo decide la URL (/en = inglés). */
export function LangProvider({ children }: { children: ReactNode }) {
  const location = useLocation()
  const navigate = useNavigate()
  const lang = langOfPath(location.pathname)

  const setLang = useCallback(
    (next: Lang) => {
      const swap = (l: Pick<Location, 'pathname'>) => ({ ...l, pathname: localePath(next, stripLocale(l.pathname)) })
      const state = location.state as { backgroundLocation?: Location } | null
      const bg = state?.backgroundLocation
      navigate(swap(location), { replace: true, state: bg ? { ...state, backgroundLocation: swap(bg) } : state })
    },
    [location, navigate],
  )

  useEffect(() => {
    document.documentElement.lang = lang
    document.title = dictionaries[lang].meta.title
  }, [lang])

  const value = useMemo(() => ({ t: dictionaries[lang], lang, setLang }), [lang, setLang])
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>
}
