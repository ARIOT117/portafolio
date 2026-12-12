/** Diccionario en español: fuente de verdad. `en.ts` debe cubrir las mismas claves. */
export const es = {
  meta: {
    title: 'Diego Esparza (ARIOT117) · Desarrollador de software',
    description:
      'Portafolio de Diego Esparza (ARIOT117), estudiante de Ingeniería de Software en Chihuahua, México: IA local, herramientas de calidad y apps, con casos de estudio.',
  },
  nav: {
    brand: 'ARIOT117',
    projects: 'Proyectos',
    certificates: 'Constancias',
    contact: 'Contacto',
    language: 'Idioma',
    langEs: 'ES',
    langEn: 'EN',
    langEsLabel: 'Español',
    langEnLabel: 'English',
    home: 'Ir al inicio',
    primary: 'Principal',
  },
  intro: {
    skip: 'Saltar',
    skipLabel: 'Saltar la animación de entrada',
  },
  hero: {
    greeting: 'Hola, soy',
    name: 'Diego Esparza',
    role: 'Estudiante de Ingeniería de Software. Construyo productos completos: IA local, herramientas de calidad y apps.',
    about:
      'Disponible para empleo y proyectos freelance.',
    location: 'Chihuahua, México',
    ctaProjects: 'Ver proyectos',
    ctaContact: 'Contacto',
  },
  projects: {
    title: 'Proyectos',
    intro: 'Una selección de lo que he construido, de juegos a APIs.',
    close: 'Cerrar',
    back: 'Volver',
    backLabel: 'Volver a los proyectos',
    role: 'Mi rol',
    stack: 'Stack',
    highlights: 'Lo esencial',
    team: 'Equipo',
    viewDemo: 'Ver demo',
    viewSite: 'Ver sitio',
    viewRepo: 'Ver repositorio',
    play: 'Jugar',
    showcase: 'Ver la app',
    next: 'Siguiente proyecto',
    publication: 'Publicación',
    privateRepo: 'Repositorio privado',
    notFound: 'No encontré ese proyecto.',
    externalLink: 'Se abre en una pestaña nueva',
  },
  contact: {
    title: 'Hablemos',
    leadLinkedin: 'Busco empleo y proyectos freelance. Escríbeme por LinkedIn.',
    leadEmail: 'Busco empleo y proyectos freelance. Escríbeme.',
    leadWhatsapp: 'Busco empleo y proyectos freelance. Escríbeme por WhatsApp o LinkedIn.',
    copyEmail: 'Copiar correo',
    copied: 'Correo copiado',
    sendEmail: 'Escribir por correo',
    linkedin: 'LinkedIn',
    github: 'GitHub',
  },
  certificates: {
    title: 'Constancias',
    intro: 'Hackatones en los que participé y lo que construí en cada uno.',
    open: 'Ver la constancia de',
    tileCert: 'Constancia',
    whatIDid: 'Lo que hice',
    team: 'Equipo',
    project: 'Proyecto',
    close: 'Cerrar',
    links: {
      team: 'Página del equipo',
      site: 'Sitio oficial',
      repo: 'Ver repositorio',
      case: 'Ver el caso',
    },
    spaceApps: {
      event: 'NASA Space Apps Challenge 2026',
      org: 'NASA · Chihuahua',
      kind: 'Galactic Problem Solver',
      date: '14–15 de noviembre de 2026',
      distinction: '1er lugar local',
      projectShort: 'Eclipse Rojo',
      markLabel: 'Space Apps',
      project: 'Operación Eclipse Rojo',
      summary:
        'El hackatón internacional de la NASA. Con el equipo DualDynamics tomamos el reto Space Mission Design Game e hicimos Operación Eclipse Rojo, un juego en Unity para diseñar una misión a Marte. Ganamos el 1er lugar local.',
      did: [
        'Diseñé y programé las mecánicas del juego: armar la misión, operar la nave y escanear Marte.',
        'Hice el diseño visual del juego.',
        'Construí la interfaz y el HUD.',
      ],
      alt: 'Constancia Galactic Problem Solver del NASA Space Apps Challenge 2026 a nombre de Diego Isai Esparza Barron.',
    },
    innovathon: {
      event: 'Innovathon 2026',
      org: 'INNOVA · Chihuahua Tech Week',
      kind: 'Constancia de participación',
      date: '26 de septiembre de 2026',
      distinction: '',
      projectShort: 'Zumek',
      markLabel: 'Innovathon',
      project: 'Zumek',
      summary:
        'Hackatón de inteligencia artificial de 12 horas, organizado por INNOVA en la Chihuahua Tech Week, en el Parque Tecnológico Orión. Con mi equipo construimos Zumek, una app que planea las comidas de la semana a partir del presupuesto: primero el presupuesto, después el plan.',
      did: [
        'Propuse la idea y definí el producto: el presupuesto como punto de partida.',
        'Diseñé las pantallas y la experiencia de la app.',
        'Trabajé en la IA y los datos: el asistente, la obtención de precios y la base en Supabase.',
      ],
      alt: 'Constancia de participación en el Innovathon 2026 a nombre de Diego Isai Esparza Barron.',
    },
  },
  footer: {
    copyright: '© 2026 Diego Esparza · ARIOT117',
    built: 'Hecho con React, TypeScript y Motion',
  },
  lin: {
    say: 'Saludar a Lin',
    pause: 'Pausar a Lin',
    resume: 'Reanudar a Lin',
    lines: [
      '¡Hola! Soy Lin, el asistente de Mi Linux. Me creó Christian Estrada.',
      'Te ayudo a elegir una distro y te guío para instalarla.',
      'La mudanza de Diego lleva tus archivos sin tocar tu equipo.',
      'Ojo: la mudanza todavía es una versión de prueba privada.',
    ],
  },
  ardang: {
    name: 'ARDANG',
    kicker: 'Asistente local que responde con mis notas y enseña la evidencia',
    summary:
      'ARDANG responde preguntas con mis notas de Obsidian y el código de repositorios que autorizo. Todo corre en mi computadora con un modelo pequeño servido por Ollama, y cada respuesta trae fichas con el fragmento literal, su ruta, sus líneas y su huella.',
    role: [
      'Definí el producto, la arquitectura y las reglas de seguridad',
      'Diseñé la interfaz de escritorio «Sala de lectura»',
      'Dirigí y revisé la implementación con agentes de IA',
    ],
    highlights: [
      'Modelo local en 127.0.0.1, sin nube ni telemetría.',
      'Fichas de evidencia con ruta, líneas y huella sha256.',
      'Memoria solo a pedido y olvido con confirmación.',
    ],
  },
  lanzaProof: {
    name: 'Lanza Proof',
    kicker: 'Auditorías de sitios que se pueden repetir y verificar',
    summary:
      'Herramienta interna para revisar un sitio antes de entregarlo: capturas en tres tamaños, accesibilidad con axe-core, Lighthouse, enlaces, comparación visual entre versiones y un informe con manifiesto SHA-256. Las aprobaciones quedan en una cadena que solo admite agregar.',
    role: [
      'Diseñé qué revisa y qué puede afirmar un informe',
      'Definí el aislamiento del navegador y la política de destinos',
      'Dirigí y revisé la implementación con agentes de IA',
    ],
    highlights: [
      'Playwright, axe-core y Lighthouse en una sola corrida.',
      'Chromium aislado con bubblewrap y un proxy que valida cada IP.',
      'Informe HTML y PDF con manifiesto SHA-256.',
    ],
  },
  lanza: {
    name: 'Lanza',
    kicker: 'Sitio del estudio de software que llevo en Chihuahua',
    summary:
      'Renovación completa del sitio de Lanza, publicado en lanzaiacuu.com: versión en español e inglés con rutas propias, un diagnóstico de IA gratuito que funciona con reglas y una hoja de entrega revisada con Lanza Proof.',
    role: [
      'Diseño y desarrollo del sitio completo',
      'Motor de diagnóstico con 22 reglas',
      'Revisión con Lanza Proof y publicación',
    ],
    highlights: [
      'Español e inglés con rutas, sitemap y hreflang propios.',
      'Diagnóstico de IA determinista: mismas respuestas, mismo resultado.',
      'En producción en Vercel desde el 10 de diciembre de 2026.',
    ],
  },
  milinux: {
    name: 'Mi Linux',
    kicker: 'Mi Linux Migration: app de escritorio para mudar tus archivos a Linux, dentro de la plataforma de Christian Estrada',
    summary:
      'Christian Estrada hizo la plataforma Mi Linux, a Lin y la identidad de marca. Yo hice secciones de la landing, cambios en el flujo de perfil y script, y Mi Linux Migration, la mudanza: una app de escritorio que respalda y restaura tus archivos con un formato verificado. Lin aparece aquí con permiso de Christian.',
    role: [
      'Mi Linux Migration: app de escritorio en Rust y Tauri 2, con interfaz y línea de comandos',
      'Formato de respaldo .milinux, restauración segura y pruebas en máquinas virtuales',
      'Landing de milinux.app: hero, tarjetas con scroll y CTA final (julio de 2026)',
      'Flujo de perfil y script: Arch Linux, filtro a equipos personales y arreglos del botón',
    ],
    credits:
      'Plataforma, Lin e identidad de marca: Christian Estrada, quien después rehízo la identidad de la landing. Lin y la marca se usan con su permiso y no están bajo licencia abierta.',
    highlights: [
      'Lin, el asistente de IA de Christian, genera un script de postinstalación a tu medida.',
      'La mudanza respalda y restaura archivos con un formato propio verificado por SHA-256.',
      'Release Candidate privada, probada solo en máquinas virtuales con datos sintéticos.',
    ],
  },
  eclipseRojo: {
    name: 'Operación Eclipse Rojo',
    kicker: 'Juego de diseño de misiones a Marte, hecho en Unity',
    summary:
      'Juego para un jugador hecho en Unity para el NASA Space Apps Challenge 2026, reto Space Mission Design Game, con el equipo DualDynamics. Diseñas una misión a Marte, operas la nave y escaneas el planeta en busca de una anomalía térmica durante una tormenta de polvo. Se juega en el navegador.',
    role: [
      'Diseñé y programé las mecánicas del juego',
      'Hice el diseño visual',
      'Construí la interfaz y el HUD',
    ],
    highlights: [
      'Diseñas la misión: órbita, lanzador e instrumentos, dentro de límites de masa, potencia, costo y espacios.',
      'Operas la nave y escaneas Marte durante una tormenta de polvo.',
      'Al terminar recibes un informe de la misión. Corre en el navegador con WebGL.',
    ],
    award: '1er lugar local · NASA Space Apps 2026',
    awardSub: 'Etapa global: resultado pendiente',
  },
  gymZong: {
    name: 'Gym Zong',
    kicker: 'App Android de rutinas de fuerza, sin conexión',
    summary:
      'Abres la app, sabes qué toca, registras el entrenamiento y ves tu progreso. Está en español y funciona sin conexión con SQLite, así que entrenas aunque no tengas señal. Tiene rachas con congelaciones, estadísticas, calendario e historial.',
    role: [
      'Definí el producto',
      'Diseñé la app: pantallas e identidad visual',
      'Programé la app completa con Expo y React Native',
    ],
    credits:
      'Proyecto mío de principio a fin. Ideas, QA y propuestas de diseño: Irvin Chavez y Diego Soto.',
    highlights: [
      'Funciona sin conexión: tus datos viven en el teléfono con SQLite.',
      'Rachas con congelaciones, estadísticas, calendario e historial.',
      'Hecha con Expo, React Native y TypeScript.',
    ],
  },
  apigym: {
    name: 'ApiGym',
    kicker: 'Biblioteca de movimiento',
    summary:
      'La biblioteca de ejercicios detrás de Gym Zong: 1,257 ejercicios con imágenes y animaciones SVG, filtros por músculo, equipo y familia, y una API de lectura documentada. Hoy la API está fuera de línea; las capturas y la respuesta de ejemplo son de cuando estaba publicada.',
    role: [
      'Programé las animaciones SVG de los ejercicios',
      'Traduje todo el contenido',
      'Colaboré en gran parte de la API',
    ],
    highlights: [
      '1,257 ejercicios con imágenes y animaciones SVG.',
      'API de lectura documentada, sin llave para consultar (hoy fuera de línea).',
      'Filtros por músculo, equipo y familia.',
    ],
    ui: {
      countLabel: 'ejercicios',
      explorerTitle: 'Un ejercicio, tres cuadros',
      explorerLead: 'Cada ejercicio es una animación SVG de tres cuadros en bucle. Estos ocho vienen del catálogo.',
      explorerList: 'Ejercicios de muestra',
      explorerMeta: 'id · cuadros SVG · bucle',
      frames: 'cuadros',
      apiTitle: 'La API',
      apiLead: 'Lectura abierta bajo /api/v1. Esta es una respuesta real, recortada.',
      apiCaption: 'Respuesta recortada: se muestra 1 de 2 ejercicios y solo algunos campos.',
      apiDocs: 'Ver la documentación',
      factKey: 'Sin llave',
      factKeyBody: 'Los GET no piden API key.',
      factPage: 'Paginación',
      factPageBody: 'limit y offset; la respuesta trae total y nextOffset.',
      fact404: 'Errores claros',
      fact404Body: 'Un id inexistente responde 404 con error.code y error.message.',
      siteTitle: 'El sitio, cuando estaba publicado',
      siteLead: 'Inicio, catálogo con filtros y ficha de un ejercicio.',
      shots: ['Inicio', 'Catálogo', 'Ficha'],
      shotAlts: [
        'Página de inicio de ApiGym, Biblioteca de movimiento.',
        'Catálogo de ApiGym con filtros por músculo, equipo y familia.',
        'Ficha de un ejercicio en ApiGym con su animación.',
      ],
      showShot: 'Mostrar captura',
    },
  },
  imoney: {
    name: 'iMoney',
    kicker: 'Finanzas personales para estudiantes',
    summary:
      'App de finanzas personales para estudiantes universitarios en México, pensada para quincenas, efectivo y tarjeta, y tickets en papel. Registras gastos e ingresos en pesos, lees tus tickets con la cámara, y la IA propone los datos para que tú los revises antes de guardar. Funciona en modo claro, oscuro o el del sistema.',
    role: [
      'Programé la lectura de tickets con IA, con revisión antes de guardar',
      'Programé los gastos hormiga, el alcance del dinero, los cambios de precio y dividir cuentas',
    ],
    credits:
      'Equipo: Adrian Robles, Jesús Castellanos y Diego Esparza',
    highlights: [
      'Lee tus tickets con la cámara: la IA propone y tú revisas antes de guardar.',
      'Gastos hormiga, meta de ahorro y cuánto dinero te queda en el mes.',
      'Compromisos recurrentes, cambios de precio y cuentas divididas.',
    ],
    ui: {
      context: 'Proyecto Integrador I · UTCH · Concurso «Juntos por tu Futuro» 2026',
      privateNote: 'demo web pública',
      shotsLabel: 'Capturas de la demo',
      shotsTitle: 'La demo, pantalla por pantalla',
      shotsLead: 'Capturas de la demo web pública, con datos de ejemplo. La app móvil es la misma idea en el teléfono.',
      shotAlts: [
        'iMoney, inicio: saldo registrado, efectivo y tarjeta, y la gráfica de gastos del mes.',
        'iMoney, añadir gasto: importe, descripción y categoría sugerida por la IA.',
        'iMoney, revisar ticket: comercio, fecha, total y productos leídos.',
        'iMoney, dividir cuenta: asignar cada producto y ver cuánto te deben.',
        'iMoney, aviso de gastos hormiga y pagos pendientes del mes.',
        'iMoney, cartera: meta de ahorro y lo ahorrado hasta hoy.',
      ],
      shots: ['Inicio', 'Añadir gasto', 'Revisar ticket', 'Dividir cuenta', 'Gastos hormiga', 'Meta de ahorro'],
      pause: 'Pausar las pantallas',
      play: 'Reanudar las pantallas',
      screen: 'Pantalla',
      ticketTitle: 'La IA propone, tú decides',
      ticketLead: 'Fotografías el ticket y la IA lee comercio, fecha y productos. Nada se guarda hasta que lo revisas y lo confirmas.',
      ticketSteps: ['El ticket se imprime', 'La IA lo lee', 'Tú lo revisas', 'Se guarda'],
      ticketCaption: 'Ejemplo ilustrativo: el ticket y el movimiento no son datos reales.',
      ticketMerchant: 'ABARROTES LA ESQUINA',
      ticketItems: ['Tacos de asada x3', 'Agua de horchata', 'Refresco'],
      ticketTotal: 'TOTAL',
      reviewTag: 'Por revisar',
      reviewEdit: 'Corrige lo que haga falta',
      reviewCategory: 'Comida',
      reviewSave: 'Guardar gasto',
      reviewSaved: 'Guardado',
      featuresTitle: 'Lo que programé',
      featuresLead: 'Las partes que construí en iMoney, con el dinero de un estudiante en mente.',
      features: [
        { title: 'Gastos hormiga', text: 'Encuentra los gastos chicos que se repiten (café, camión, botanas) en los últimos 30 días y te dice cuánto suman.' },
        { title: 'Alcance del dinero', text: 'Calcula hasta qué día te alcanza el saldo al ritmo de tus gastos recientes y lo compara con lo que falta del mes.' },
        { title: 'Cambios de precio', text: 'Compara el precio de un mismo producto entre tus tickets y te avisa cuando sube o baja.' },
        { title: 'Dividir cuentas', text: 'Reparte un ticket entre quienes lo comparten y guarda lo que te deben.' },
      ],
    },
  },
  catstore: {
    name: 'CATSTORE · Snacks and Cats',
    kicker: 'Sitio de una cafetería gatuna en Chihuahua',
    summary:
      'Sitio en PHP de una cafetería gatuna en Chihuahua. Tiene menú, ubicación y una tienda de demostración con cuentas, carrito persistente y pedidos. Cada cuenta puede subir una foto de perfil privada. Está en línea en Railway.',
    role: ['Desarrollo de software', 'Base de datos'],
    highlights: [
      'Menú, ubicación y tienda de demostración.',
      'Cuentas, carrito persistente y pedidos.',
      'Foto de perfil privada. PHP y MySQL, en línea en Railway.',
    ],
  },
} as const

type Widen<T> = T extends string
  ? string
  : T extends readonly (infer U)[]
    ? readonly Widen<U>[]
    : T extends object
      ? { -readonly [K in keyof T]: Widen<T[K]> }
      : T

export type Dict = Widen<typeof es>
