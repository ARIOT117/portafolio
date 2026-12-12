import { AnimatePresence } from 'motion/react'
import { lazy, Suspense, useContext, useEffect, useRef } from 'react'
import { Route, Routes, useLocation, useMatch, useNavigationType } from 'react-router'
import Certificates from './components/Certificates'
import Contact from './components/Contact'
import Footer from './components/Footer'
import FolderGrid from './components/FolderGrid'
import Hero from './components/Hero'
import Intro from './components/Intro'
import { useIntroPhase } from './components/Intro/introStore'
import { preloadAllLayouts } from './components/layouts'
import LinGate from './components/Lin/LinGate'
import Method from './components/Method'
import Nav from './components/Nav'
import Profile from './components/Profile'
import { loadProjectView } from './components/ProjectView/load'
import { OpenProjectContext } from './components/ProjectView/context'
import { useT } from './i18n/context'
import { stripLocale } from './i18n/localePath'

/** El visor de proyectos va en su propio chunk: la home no lo descarga hasta que hace falta. */
const ProjectView = lazy(loadProjectView)

/** El hash de la URL lo gestiona el router; aquí solo se mueve el foco al contenido. */
function skipToMain(e: React.MouseEvent<HTMLAnchorElement>) {
  e.preventDefault()
  const main = document.getElementById('contenido')
  main?.focus({ preventScroll: true })
  main?.scrollIntoView()
}

function Home() {
  // Con un proyecto abierto, la home queda debajo del diálogo: inerte para teclado y lectores.
  const open = useContext(OpenProjectContext)
  return (
    <div style={{ display: 'contents' }} inert={open !== null}>
      <main id="contenido" tabIndex={-1}>
        <Hero />
        <FolderGrid />
        <Profile />
        <Method />
        <Certificates />
        <Contact />
      </main>
      <Footer />
    </div>
  )
}

/** Cuando termina la intro, los layouts de proyecto se descargan en tiempo ocioso. Aislado para que App y la home no se re-rendericen en cada fase. */
function PreloadLayouts() {
  const phase = useIntroPhase()
  useEffect(() => {
    if (phase === 'done') preloadAllLayouts()
  }, [phase])
  return null
}

export default function App() {
  const { lang } = useT()
  const location = useLocation()
  const navType = useNavigationType()
  const matchEs = useMatch('/p/:slug')
  const matchEn = useMatch('/en/p/:slug')
  const match = matchEs ?? matchEn
  const slug = match?.params.slug ?? null
  const backgroundLocation = (location.state as { backgroundLocation?: typeof location } | null)
    ?.backgroundLocation

  // Scroll a #hash en la home (también al cerrar el overlay desde la Nav).
  // Con POP (atrás/adelante) la página sigue montada y conserva su scroll.
  const first = useRef(true)
  useEffect(() => {
    const isFirst = first.current
    first.current = false
    if (!location.hash || stripLocale(location.pathname) !== '/') return
    if (navType === 'POP' && !isFirst) return
    document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [location.key]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <OpenProjectContext.Provider value={slug}>
      <Intro />
      <PreloadLayouts />
      <LinGate projectOpen={slug !== null} />
      <a href="#contenido" className="skip-link" onClick={skipToMain}>
        {lang === 'es' ? 'Saltar al contenido' : 'Skip to content'}
      </a>
      <Nav />
      {/* Una sola ruta comodín: la home no se desmonta al abrir ni cerrar un proyecto */}
      <Routes location={backgroundLocation ?? location}>
        <Route path="*" element={<Home />} />
      </Routes>
      <AnimatePresence>{slug && (
          // Suspense dentro del hijo con key: AnimatePresence conserva el elemento al salir
          // y usePresence del diálogo sigue viendo su contexto a través del Suspense.
          <Suspense key={slug} fallback={null}>
            <ProjectView slug={slug} />
          </Suspense>
        )}</AnimatePresence>
    </OpenProjectContext.Provider>
  )
}
