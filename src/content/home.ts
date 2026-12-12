/**
 * Textos de las secciones Perfil y Método de la home.
 * Cada competencia apunta a los proyectos que la demuestran: no hay barras de dominio.
 */
import type { Bi } from './cases'
import type { ProjectSlug } from './projects'

export const profile = {
  title: { es: 'Perfil', en: 'Profile' },
  lead: {
    es: 'Estudio Ingeniería de Software en Chihuahua. Me gusta llevar un producto completo: decidir qué resuelve, diseñarlo, programarlo, probarlo y publicarlo.',
    en: 'I study Software Engineering in Chihuahua, Mexico. I like owning a product end to end: deciding what it solves, designing it, building it, testing it and shipping it.',
  },
  body: {
    es: 'Trabajo con agentes de IA como parte del equipo: uno implementa, otro audita. Las decisiones, la revisión y la responsabilidad de lo que se publica son mías.',
    en: 'I work with AI agents as part of the team: one implements, another audits. The decisions, the review and the responsibility for what ships are mine.',
  },
  skillsTitle: { es: 'Lo que hago, y dónde se ve', en: 'What I do, and where it shows' },
  skillsLead: {
    es: 'Cada competencia lleva a los proyectos que la demuestran.',
    en: 'Each skill links to the projects that prove it.',
  },
} as const

interface Skill {
  name: Bi<string>
  /** Una línea concreta: qué hice que lo demuestra. */
  proof: Bi<string>
  projects: ProjectSlug[]
}

export const skills: Skill[] = [
  {
    name: { es: 'Desarrollo full-stack', en: 'Full-stack development' },
    proof: { es: 'Sitio bilingüe en producción con motor de reglas, validación y una API probada en local.', en: 'A bilingual site in production with a rule engine, validation and an API tested locally.' },
    projects: ['lanza', 'imoney', 'catstore'],
  },
  {
    name: { es: 'Arquitectura de software', en: 'Software architecture' },
    proof: { es: 'Núcleo sin dependencias, permisos negados por defecto y fronteras probadas.', en: 'A dependency-free core, deny-by-default permissions and tested boundaries.' },
    projects: ['ardang', 'lanza-proof'],
  },
  {
    name: { es: 'Inteligencia artificial', en: 'Artificial intelligence' },
    proof: { es: 'Modelos locales con Ollama, búsqueda híbrida y lectura de tickets con revisión humana.', en: 'Local models with Ollama, hybrid search and receipt reading with human review.' },
    projects: ['ardang', 'imoney'],
  },
  {
    name: { es: 'Pruebas y control de calidad', en: 'Testing and quality control' },
    proof: { es: 'Más de 2,000 pruebas en ARDANG, pruebas adversariales y auditorías con evidencia por hash.', en: 'More than 2,000 tests in ARDANG, adversarial tests and hash-backed audits.' },
    projects: ['ardang', 'lanza-proof', 'lanza'],
  },
  {
    name: { es: 'Seguridad', en: 'Security' },
    proof: { es: 'Bloqueo de SSRF y DNS rebinding, filtro de secretos, política de contenido con nonce y restauración por descriptores.', en: 'SSRF and DNS-rebinding blocking, a secret filter, a nonce-based content policy and descriptor-based restore.' },
    projects: ['lanza-proof', 'ardang', 'lanza', 'milinux'],
  },
  {
    name: { es: 'Apps móviles y de escritorio', en: 'Mobile and desktop apps' },
    proof: { es: 'App Android sin conexión con Expo y escritorio nativo con PySide6.', en: 'An offline Android app with Expo and a native desktop app with PySide6.' },
    projects: ['gym-zong', 'imoney', 'ardang'],
  },
  {
    name: { es: 'Linux y automatización', en: 'Linux and automation' },
    proof: { es: 'Aislamiento con bubblewrap y systemd, scripts de auditoría reproducibles y una mudanza a Linux probada en máquinas virtuales.', en: 'Isolation with bubblewrap and systemd, reproducible audit scripts and a move-to-Linux tool tested in virtual machines.' },
    projects: ['lanza-proof', 'ardang', 'milinux'],
  },
  {
    name: { es: 'Diseño de producto e interfaz', en: 'Product and interface design' },
    proof: { es: 'Kits de marca, HUD de juego y una interfaz pensada alrededor de la evidencia.', en: 'Brand kits, a game HUD and an interface built around evidence.' },
    projects: ['gym-zong', 'eclipse-rojo', 'ardang'],
  },
  {
    name: { es: 'Despliegue y mantenimiento', en: 'Deployment and maintenance' },
    proof: { es: 'Vercel, Railway y GitHub Pages, con redirecciones, cabeceras y revisión después de publicar.', en: 'Vercel, Railway and GitHub Pages, with redirects, headers and post-release checks.' },
    projects: ['lanza', 'catstore', 'eclipse-rojo'],
  },
]

export const method = {
  title: { es: 'Cómo trabajo', en: 'How I work' },
  lead: {
    es: 'El mismo proceso en cada proyecto, sea de una tarde o de un mes.',
    en: 'The same process on every project, whether it takes an afternoon or a month.',
  },
  steps: [
    {
      title: { es: 'Leer antes de tocar', en: 'Read before touching' },
      text: { es: 'Reviso el código, los datos y lo que ya existe. Escribo qué voy a cambiar y qué no.', en: 'I read the code, the data and what already exists. I write down what will change and what will not.' },
    },
    {
      title: { es: 'Una rama por fase', en: 'One branch per phase' },
      text: { es: 'Cada fase vive en su rama. La rama principal solo recibe lo que ya pasó la revisión.', en: 'Each phase lives on its own branch. The main branch only gets what already passed review.' },
    },
    {
      title: { es: 'Pruebas que intentan romperlo', en: 'Tests that try to break it' },
      text: { es: 'Además de las pruebas normales: entradas raras, borrados, carreras y destinos maliciosos.', en: 'Beyond the usual tests: odd inputs, deletions, races and malicious targets.' },
    },
    {
      title: { es: 'Auditoría independiente', en: 'Independent audit' },
      text: { es: 'Un agente revisor que no escribió el cambio lo audita, y yo decido antes de fusionar.', en: 'A reviewer agent that did not write the change audits it, and I decide before the merge.' },
    },
    {
      title: { es: 'Entrega con evidencia', en: 'Delivery with evidence' },
      text: { es: 'Capturas, cifras medianas y límites por escrito. Si algo no está probado, lo digo.', en: 'Screenshots, median figures and limits in writing. If something is not tested, I say so.' },
    },
  ],
  auditTitle: { es: 'Este portafolio, revisado con Lanza Proof', en: 'This portfolio, reviewed with Lanza Proof' },
  auditNote: {
    es: 'Medianas de 5 corridas sobre el sitio publicado, antes y después de la renovación, en la misma máquina y con las mismas condiciones. Son pruebas automáticas: no sustituyen una revisión con lector de pantalla.',
    en: 'Medians of 5 runs on the published site, before and after the redesign, same machine and conditions. These are automated checks: they do not replace a screen reader review.',
  },
} as const

/**
 * Resultado real de la auditoría de este portafolio con Lanza Proof.
 * Medianas de 5 corridas de Lighthouse sobre producción (ariot117.vercel.app), antes (29b378, commit aab0f59) y después (3cee0e).
 * Mientras sea null, el bloque no se muestra.
 */
export interface QualityAudit {
  runId: string
  date: string
  commit: string
  facts: { value: string; label: Bi<string> }[]
}

export const qualityAudit: QualityAudit | null = {
  runId: '3cee0e',
  date: '2026-12-12',
  commit: '7ac401f',
  facts: [
    { value: '87 → 91', label: { es: 'Rendimiento en móvil', en: 'Mobile performance' } },
    { value: '3.0 → 1.9 s', label: { es: 'LCP en móvil', en: 'Mobile LCP' } },
    { value: '91 → 100', label: { es: 'SEO', en: 'SEO' } },
    { value: '24 → 10', label: { es: 'Incidencias, ninguna crítica ni alta', en: 'Issues, none critical or high' } },
  ],
}
