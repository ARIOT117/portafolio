/**
 * Casos de estudio: problema, decisiones, arquitectura, pruebas y límites de cada proyecto.
 * Solo hechos comprobados (fuentes y fechas en PROJECT_CASE_STUDIES.md, en la raíz del repo).
 * Fecha de corte de los datos: 10 de diciembre de 2026.
 */
import type { ProjectSlug } from './projects'

export type Bi<T> = { es: T; en: T }

/** Madurez real del proyecto; decide la etiqueta y el orden en el índice. */
export type StatusKind = 'production' | 'development' | 'internal' | 'demo' | 'school' | 'offline'

export interface CaseStatus {
  kind: StatusKind
  /** Etiqueta corta (chip). */
  label: Bi<string>
  /** Una línea que explica el estado con su evidencia. */
  detail: Bi<string>
}

export interface CaseFact {
  /** Cifra o dato corto: «2,330», «99», «0». */
  value: string
  label: Bi<string>
  /** Origen y condiciones de la medición: fecha, local o producción, herramienta. */
  source: Bi<string>
}

export interface DiagramNode {
  id: string
  label: Bi<string>
  /** Detalle en mono debajo del nombre (opcional). */
  note?: Bi<string>
  /** Resalta el nodo (núcleo del sistema). */
  core?: boolean
  /** Atenúa el nodo (desactivado o fuera de uso hoy). */
  muted?: boolean
}

export interface Diagram {
  title: Bi<string>
  caption: Bi<string>
  /** Capas de arriba abajo; las flechas unen cada capa con la siguiente. */
  layers: DiagramNode[][]
}

export interface CaseMedia {
  src: string
  width: number
  height: number
  alt: Bi<string>
  caption: Bi<string>
  /** `illustration` = imagen generada con IA, siempre rotulada como tal. */
  kind: 'screenshot' | 'illustration' | 'report'
  /** Encuadre de teléfono para capturas verticales. */
  frame?: 'desktop' | 'phone'
}

export interface CaseStudy {
  slug: ProjectSlug
  status: CaseStatus
  /** Tipo de proyecto: «Producto propio», «Herramienta interna»… */
  type: Bi<string>
  year: string
  /** Visibilidad del código. */
  code: Bi<string>
  problem: Bi<string>
  goal: Bi<string>
  /** Cómo participé (incluye la forma de trabajo cuando hubo agentes de IA). */
  participation: Bi<string>
  decisions: Bi<{ title: string; why: string }[]>
  architecture?: Diagram
  challenges: Bi<{ challenge: string; solution: string }[]>
  stack: Bi<{ name: string; why: string }[]>
  facts: CaseFact[]
  /** Cómo se probó, en prosa corta. */
  testing: Bi<string>
  media: CaseMedia[]
  limitations: Bi<string[]>
}

/** Notas cortas para los proyectos que ya tienen su vista propia. */
export interface CaseNotes {
  slug: ProjectSlug
  status: CaseStatus
  type: Bi<string>
  year: string
  code: Bi<string>
  decisions: Bi<{ title: string; why: string }[]>
  evidence: Bi<string[]>
  limitations: Bi<string[]>
}

// ─────────────────────────────────────────────────────────────── ARDANG

const ardang: CaseStudy = {
  slug: 'ardang',
  status: {
    kind: 'development',
    label: { es: 'En desarrollo · v2.0', en: 'In development · v2.0' },
    detail: {
      es: 'Versión 2.0 cerrada como candidata el 10 de diciembre de 2026. Corre en mi computadora; no hay instalador público.',
      en: 'Version 2.0 closed as a candidate on December 10, 2026. It runs on my machine; there is no public installer.',
    },
  },
  type: { es: 'Producto propio', en: 'Personal product' },
  year: '2026',
  code: { es: 'Repositorio privado', en: 'Private repository' },
  problem: {
    es: 'Tengo años de notas en Obsidian y varios repositorios. Preguntarle a un modelo de lenguaje sobre ese material obliga a mandarlo a un servicio externo, y la respuesta puede sonar segura sin apoyarse en nada que yo haya escrito.',
    en: 'I have years of notes in Obsidian and several code repositories. Asking a language model about that material means sending it to an outside service, and the answer can sound confident without resting on anything I actually wrote.',
  },
  goal: {
    es: 'Un asistente que corra completo en mi computadora, responda con mis notas y mi código, y enseñe de dónde sale cada dato: archivo, líneas y huella. Que la memoria la controle yo y que todo lo demás esté negado por defecto.',
    en: 'An assistant that runs entirely on my computer, answers from my notes and code, and shows where every claim comes from: file, lines and fingerprint. I control its memory, and everything else is denied by default.',
  },
  participation: {
    es: 'Es mi proyecto de principio a fin: definí el producto, la arquitectura y las reglas de seguridad, y aprobé cada fusión. Trabajé con agentes de IA en dos papeles, uno que implementa y otro que audita; yo decidía qué entraba y revisaba las pruebas antes de fusionar.',
    en: 'It is my project end to end: I defined the product, the architecture and the security rules, and I approved every merge. I worked with AI agents in two roles, one implementing and one auditing; I decided what got in and checked the tests before merging.',
  },
  decisions: {
    es: [
      { title: 'Evidencia al centro, no un chat', why: 'La pieza principal de la interfaz es la ficha de evidencia: fragmento literal, ruta, líneas y huella sha256. Las burbujas de mensajería esconden justo lo que da confianza.' },
      { title: 'Comprobar lo que dice el modelo', why: 'Un modelo de 3B casi nunca escribe sus citas. En vez de pedírselo, ARDANG compara cada frase con las fuentes y atenúa la que no tiene respaldo.' },
      { title: 'Memoria solo cuando la pido', why: 'Las memorias son notas Markdown con su origen, visibles en Obsidian. Para olvidar hay que ver el texto y escribir «olvidar». El modelo no puede escribir ni borrar nada.' },
      { title: 'Núcleo sin dependencias', why: 'El núcleo usa solo la biblioteca estándar de Python y SQLite. Una prueba verifica que no importe la interfaz gráfica: hay menos código que auditar y la CLI corre en cualquier Python.' },
    ],
    en: [
      { title: 'Evidence first, not a chat', why: 'The centerpiece of the interface is the evidence card: a literal excerpt, its path, lines and sha256 fingerprint. Chat bubbles hide exactly what builds trust.' },
      { title: 'Check what the model says', why: 'A 3B model rarely writes its own citations. Instead of asking for them, ARDANG compares each sentence against the sources and dims the ones without support.' },
      { title: 'Memory only on request', why: 'Memories are Markdown notes with their origin, visible in Obsidian. Forgetting requires seeing the text and typing "olvidar". The model cannot write or delete anything.' },
      { title: 'A dependency-free core', why: 'The core uses only the Python standard library and SQLite. A test checks it never imports the GUI: less code to audit, and the CLI runs on any Python.' },
    ],
  },
  architecture: {
    title: { es: 'De la pregunta a la evidencia', en: 'From question to evidence' },
    caption: {
      es: 'Todo corre en la misma máquina. La única salida de red es descargar los modelos.',
      en: 'Everything runs on the same machine. The only network traffic is downloading the models.',
    },
    layers: [
      [
        { id: 'desk', label: { es: 'Escritorio PySide6', en: 'PySide6 desktop' }, note: { es: 'Sala de lectura', en: 'Reading room' } },
        { id: 'cli', label: { es: 'CLI', en: 'CLI' }, note: { es: 'python -m ardang', en: 'python -m ardang' } },
      ],
      [{ id: 'session', label: { es: 'Sesión y permisos', en: 'Session and permissions' }, note: { es: 'negar por defecto', en: 'deny by default' }, core: true }],
      [
        { id: 'vault', label: { es: 'Bóveda Markdown', en: 'Markdown vault' }, note: { es: 'solo lectura', en: 'read-only' } },
        { id: 'repos', label: { es: 'Repos autorizados', en: 'Authorized repos' }, note: { es: 'git ls-files, sin shell', en: 'git ls-files, no shell' } },
        { id: 'secrets', label: { es: 'Filtro de secretos', en: 'Secret filter' }, note: { es: 'antes de indexar', en: 'before indexing' } },
      ],
      [{ id: 'index', label: { es: 'Índice SQLite', en: 'SQLite index' }, note: { es: 'FTS5 + vectores · fusión RRF', en: 'FTS5 + vectors · RRF fusion' } }],
      [{ id: 'ollama', label: { es: 'Ollama local', en: 'Local Ollama' }, note: { es: '127.0.0.1 · qwen2.5:3b', en: '127.0.0.1 · qwen2.5:3b' }, core: true }],
      [{ id: 'support', label: { es: 'Respaldo por frase', en: 'Per-sentence support' }, note: { es: 'fichas de evidencia', en: 'evidence cards' } }],
    ],
  },
  challenges: {
    es: [
      { challenge: 'La búsqueda por significado rompió 4 de 40 casos del banco de recuperación: metía notas que no tenían nada que ver.', solution: 'Medí los cosenos de los intrusos (0.22 a 0.36) y de las respuestas correctas, y puse un piso de 0.48 en el hueco. El modo híbrido volvió a 40 de 40.' },
      { challenge: 'Una palabra suelta como «controla» metía código ajeno en preguntas de jardinería.', solution: 'El código solo entra al contexto si además pasa el piso semántico. Las preguntas reales de código quedan entre 0.52 y 0.66.' },
      { challenge: 'Leer repositorios sin arriesgar que se ejecute nada de ellos.', solution: 'Git corre con argumentos fijos, sin shell, sin hooks y sin la configuración del usuario. Probé 12 vectores de configuración de git sin que se ejecutara nada.' },
    ],
    en: [
      { challenge: 'Meaning-based search broke 4 of 40 cases in the retrieval benchmark by pulling in unrelated notes.', solution: 'I measured the cosine scores of the intruders (0.22 to 0.36) and of the right answers, and set a 0.48 floor in the gap. Hybrid mode went back to 40 of 40.' },
      { challenge: 'A single word like "controls" dragged unrelated code into gardening questions.', solution: 'Code only enters the context if it also clears the semantic floor. Real code questions score between 0.52 and 0.66.' },
      { challenge: 'Reading repositories without risking that anything in them runs.', solution: 'Git runs with fixed arguments, no shell, no hooks and no user config. I tested 12 git configuration vectors and nothing executed.' },
    ],
  },
  stack: {
    es: [
      { name: 'Python 3.14 + SQLite FTS5', why: 'Un núcleo auditable y un índice de un solo archivo que se borra y se reconstruye.' },
      { name: 'Ollama', why: 'Sirve los modelos en loopback y permite apagar la nube.' },
      { name: 'qwen2.5:3b · qwen3-embedding:0.6b', why: 'Caben en una GPU de 4 GB.' },
      { name: 'whisper.cpp', why: 'Transcribe la voz en la máquina; el audio no sale.' },
      { name: 'PySide6', why: 'Escritorio nativo, micrófono con Qt Multimedia y pruebas sin pantalla.' },
    ],
    en: [
      { name: 'Python 3.14 + SQLite FTS5', why: 'An auditable core and a single-file index you can delete and rebuild.' },
      { name: 'Ollama', why: 'Serves models on loopback and lets me switch the cloud off.' },
      { name: 'qwen2.5:3b · qwen3-embedding:0.6b', why: 'Both fit on a 4 GB GPU.' },
      { name: 'whisper.cpp', why: 'Transcribes voice on the machine; audio never leaves it.' },
      { name: 'PySide6', why: 'Native desktop, microphone through Qt Multimedia and headless tests.' },
    ],
  },
  facts: [
    { value: '2,330', label: { es: 'pruebas en verde', en: 'passing tests' }, source: { es: 'Suite completa con Qt, cierre de la v2.0, 10 dic 2026', en: 'Full suite with Qt, v2.0 close, Dec 10, 2026' } },
    { value: '40/40', label: { es: 'casos de recuperación', en: 'retrieval cases' }, source: { es: 'Banco propio, modos literal e híbrido', en: 'Own benchmark, literal and hybrid modes' } },
    { value: '10.2 ms', label: { es: 'búsqueda literal p95', en: 'literal search p95' }, source: { es: '5,000 notas sintéticas, mi computadora', en: '5,000 synthetic notes, my machine' } },
    { value: '518 ms', label: { es: 'búsqueda semántica p95', en: 'semantic search p95' }, source: { es: 'Mismo banco; la meta era 300 ms y no se cumplió', en: 'Same benchmark; the 300 ms target was missed' } },
  ],
  testing: {
    es: 'Pruebas unitarias, de frontera y adversariales (borrado, historial, derechos de la evidencia), carreras con plazos y la interfaz con Qt sin pantalla. La demo se verificó desde un clon limpio con una bóveda ficticia de jardinería.',
    en: 'Unit, boundary and adversarial tests (deletion, history, evidence rights), deadline races and the Qt interface run headless. The demo was verified from a clean clone with a fictional gardening vault.',
  },
  media: [
    { src: '/projects/ardang/conversacion.webp', width: 1440, height: 900, kind: 'screenshot', frame: 'desktop', alt: { es: 'ARDANG respondiendo una pregunta de riego con tres fichas de evidencia a la derecha.', en: 'ARDANG answering a watering question with three evidence cards on the right.' }, caption: { es: 'Respuesta con fichas de evidencia. Solo 1 de 4 frases tiene respaldo y la interfaz lo dice.', en: 'An answer with evidence cards. Only 1 of 4 sentences is supported, and the interface says so.' } },
    { src: '/projects/ardang/codigo.webp', width: 1440, height: 900, kind: 'screenshot', frame: 'desktop', alt: { es: 'ARDANG citando líneas de su propio código fuente como evidencia.', en: 'ARDANG citing lines of its own source code as evidence.' }, caption: { es: 'Las fichas también citan código, con archivo y rango de líneas.', en: 'Cards cite code too, with file and line range.' } },
    { src: '/projects/ardang/memoria.webp', width: 1440, height: 900, kind: 'screenshot', frame: 'desktop', alt: { es: 'Vista de memoria de ARDANG con una nota guardada a pedido.', en: 'ARDANG memory view with one note saved on request.' }, caption: { es: 'Memoria: solo lo que pedí recordar.', en: 'Memory: only what I asked it to remember.' } },
    { src: '/projects/ardang/estado.webp', width: 1440, height: 900, kind: 'screenshot', frame: 'desktop', alt: { es: 'Vista de estado: modelo local, host en loopback e índice.', en: 'Status view: local model, loopback host and index.' }, caption: { es: 'Estado: el modelo responde en 127.0.0.1, con 87 notas y 1,148 fragmentos indexados.', en: 'Status: the model answers on 127.0.0.1, with 87 notes and 1,148 chunks indexed.' } },
    { src: '/projects/ardang/ambiente.webp', width: 1280, height: 720, kind: 'illustration', alt: { es: 'Ilustración: fichas de papel y un cuaderno bajo una lámpara de lectura.', en: 'Illustration: paper index cards and a notebook under a reading lamp.' }, caption: { es: 'Imagen ilustrativa generada con IA. No es una captura del producto.', en: 'Illustrative image generated with AI. Not a product screenshot.' } },
  ],
  limitations: {
    es: [
      'El respaldo es por palabras, no por significado: una paráfrasis fiel puede salir «sin respaldo» y una frase que niega la fuente puede salir respaldada.',
      'La búsqueda semántica tarda 518 ms en p95 con 5,000 notas; la meta era 300 ms.',
      'Solo está probado en Linux, con una GPU de 4 GB. No tiene síntesis de voz.',
      'El modelo de respuestas tiene una licencia que no permite uso comercial.',
    ],
    en: [
      'Support is matched by words, not meaning: a faithful paraphrase can show as "unsupported" and a sentence that contradicts the source can show as supported.',
      'Semantic search takes 518 ms at p95 with 5,000 notes; the target was 300 ms.',
      'Only tested on Linux with a 4 GB GPU. There is no speech output.',
      'The answer model has a license that does not allow commercial use.',
    ],
  },
}

// ─────────────────────────────────────────────────────────── LANZA PROOF

const lanzaProof: CaseStudy = {
  slug: 'lanza-proof',
  status: {
    kind: 'internal',
    label: { es: 'Herramienta interna · v0.1', en: 'Internal tool · v0.1' },
    detail: {
      es: 'La uso en mi computadora para revisar entregas; no es un servicio público. Revisó la renovación de Lanza y este portafolio.',
      en: 'I run it on my machine to review deliveries; it is not a public service. It reviewed the Lanza redesign and this portfolio.',
    },
  },
  type: { es: 'Herramienta interna', en: 'Internal tool' },
  year: '2026',
  code: { es: 'Repositorio privado', en: 'Private repository' },
  problem: {
    es: 'Entregar un sitio a un cliente casi siempre termina en «a mí me funciona». No queda registro de cómo estaba el sitio al entregarlo, qué se revisó ni quién aprobó qué.',
    en: 'Handing a site to a client usually ends in "works on my machine". There is no record of the site at delivery, what was checked or who approved what.',
  },
  goal: {
    es: 'Auditorías que se puedan repetir con las mismas condiciones, evidencia que se pueda verificar por hash y una cadena de aprobaciones que no se edita en silencio.',
    en: 'Audits you can repeat under the same conditions, evidence you can verify by hash and an approval chain that cannot be edited quietly.',
  },
  participation: {
    es: 'La diseñé y la construí para el trabajo de Lanza: definí qué revisa, cómo se aísla el navegador y qué puede afirmar un informe. La implementación la hice con agentes de IA bajo mi dirección, con pruebas de aislamiento contra tráfico real antes de confiar en ella.',
    en: 'I designed and built it for Lanza\'s work: what it checks, how the browser is isolated and what a report is allowed to claim. I implemented it with AI agents under my direction, with isolation tests against real traffic before trusting it.',
  },
  decisions: {
    es: [
      { title: 'Fallar cerrado', why: 'Si la comprobación del aislamiento no sale en verde, la auditoría externa no corre. La salida es arreglar el aislamiento, no apagarlo.' },
      { title: 'Lenguaje prudente en el informe', why: 'Nunca dice «accesible» ni «cumple WCAG». Dice cuántos problemas automáticos detectó y que la revisión manual queda fuera.' },
      { title: 'Aprobaciones que solo se agregan', why: 'Una tabla SQLite con triggers que abortan cualquier UPDATE o DELETE, y cada registro encadenado al anterior con SHA-256.' },
      { title: 'bubblewrap en lugar de Docker', why: 'Pertenecer al grupo docker equivale a ser root. bubblewrap aísla con namespaces de usuario sin privilegios extra.' },
    ],
    en: [
      { title: 'Fail closed', why: 'If the isolation check is not green, an external audit does not run. The fix is to repair isolation, not to switch it off.' },
      { title: 'Careful report language', why: 'It never says "accessible" or "WCAG compliant". It says how many automated issues it found and that manual review is out of scope.' },
      { title: 'Append-only approvals', why: 'A SQLite table with triggers that abort any UPDATE or DELETE, each entry chained to the previous one with SHA-256.' },
      { title: 'bubblewrap instead of Docker', why: 'Being in the docker group is effectively root. bubblewrap isolates with user namespaces and no extra privileges.' },
    ],
  },
  architecture: {
    title: { es: 'De la URL al informe firmado', en: 'From URL to signed report' },
    caption: {
      es: 'El navegador corre aislado y todo su tráfico sale por un proxy que valida la IP resuelta.',
      en: 'The browser runs isolated and all its traffic goes through a proxy that validates the resolved IP.',
    },
    layers: [
      [
        { id: 'cli', label: { es: 'CLI proof', en: 'proof CLI' } },
        { id: 'ui', label: { es: 'Interfaz local', en: 'Local UI' }, note: { es: 'solo 127.0.0.1', en: '127.0.0.1 only' } },
      ],
      [{ id: 'guard', label: { es: 'Guardia de URL', en: 'URL guard' }, note: { es: 'bloquea IPs privadas', en: 'blocks private IPs' } }],
      [
        { id: 'sandbox', label: { es: 'Chromium aislado', en: 'Isolated Chromium' }, note: { es: 'bubblewrap + systemd', en: 'bubblewrap + systemd' }, core: true },
        { id: 'proxy', label: { es: 'Proxy de salida', en: 'Egress proxy' }, note: { es: 'valida la IP resuelta', en: 'validates resolved IP' } },
      ],
      [
        { id: 'pw', label: { es: 'Playwright', en: 'Playwright' }, note: { es: '3 tamaños', en: '3 viewports' } },
        { id: 'axe', label: { es: 'axe-core', en: 'axe-core' } },
        { id: 'lh', label: { es: 'Lighthouse', en: 'Lighthouse' }, note: { es: 'mediana de N', en: 'median of N' } },
        { id: 'links', label: { es: 'Enlaces y metadatos', en: 'Links and metadata' } },
      ],
      [
        { id: 'classify', label: { es: 'Clasificador', en: 'Classifier' }, note: { es: 'nueva · persiste · resuelta', en: 'new · persists · resolved' } },
        { id: 'diff', label: { es: 'Comparador visual', en: 'Visual diff' }, note: { es: 'pixelmatch', en: 'pixelmatch' } },
      ],
      [
        { id: 'report', label: { es: 'Informe HTML y PDF', en: 'HTML and PDF report' } },
        { id: 'manifest', label: { es: 'Manifiesto SHA-256', en: 'SHA-256 manifest' }, core: true },
        { id: 'approvals', label: { es: 'Aprobaciones encadenadas', en: 'Chained approvals' } },
      ],
    ],
  },
  challenges: {
    es: [
      { challenge: 'Un sitio auditado podía apuntar el navegador a la red interna (SSRF) o cambiar su DNS a mitad de la visita.', solution: 'Todo el tráfico de Chromium pasa por un proxy propio que resuelve el nombre, valida la IP y se conecta a esa IP. Probé el bloqueo de 127.0.0.1, rangos privados, IPv6 local, metadatos de nube y DNS rebinding con tráfico real.' },
      { challenge: 'WebRTC y QUIC pueden abrir caminos por UDP que no pasan por el proxy.', solution: 'Chromium arranca con esas vías apagadas y una prueba con control positivo confirma que no sale UDP.' },
      { challenge: 'Una sola corrida de Lighthouse tiene mucho ruido.', solution: 'Cada auditoría guarda la mediana de varias corridas y el informe cita la mediana, nunca la mejor.' },
    ],
    en: [
      { challenge: 'An audited site could point the browser at the internal network (SSRF) or switch its DNS mid-visit.', solution: 'All Chromium traffic goes through a custom proxy that resolves the name, validates the IP and connects to that IP. I tested blocking of 127.0.0.1, private ranges, local IPv6, cloud metadata and DNS rebinding with real traffic.' },
      { challenge: 'WebRTC and QUIC can open UDP paths that skip the proxy.', solution: 'Chromium starts with those paths disabled, and a test with a positive control confirms no UDP leaves.' },
      { challenge: 'A single Lighthouse run is noisy.', solution: 'Every audit stores the median of several runs, and the report quotes the median, never the best one.' },
    ],
  },
  stack: {
    es: [
      { name: 'Node 22 + TypeScript', why: 'TypeScript ejecutado directo, sin paso de build, con node:sqlite y node:http.' },
      { name: 'Playwright · axe-core · Lighthouse', why: 'Las herramientas de referencia, fijadas a versiones exactas para que dos auditorías sean comparables.' },
      { name: 'pixelmatch', why: 'Comparación visual por píxel entre dos corridas, emparejando páginas por ruta.' },
      { name: 'bubblewrap + systemd-run', why: 'Aislamiento y límites de memoria, CPU y tiempo sin privilegios de root.' },
    ],
    en: [
      { name: 'Node 22 + TypeScript', why: 'TypeScript run directly, no build step, with node:sqlite and node:http.' },
      { name: 'Playwright · axe-core · Lighthouse', why: 'The reference tools, pinned to exact versions so two audits are comparable.' },
      { name: 'pixelmatch', why: 'Per-pixel visual comparison between two runs, pairing pages by path.' },
      { name: 'bubblewrap + systemd-run', why: 'Isolation plus memory, CPU and time limits without root.' },
    ],
  },
  facts: [
    { value: '47', label: { es: 'pruebas unitarias', en: 'unit tests' }, source: { es: 'npm test, en verde al 9 dic 2026', en: 'npm test, green as of Dec 9, 2026' } },
    { value: '22', label: { es: 'pruebas de aislamiento', en: 'isolation tests' }, source: { es: 'Chromium real, SSRF y DNS rebinding bloqueados', en: 'Real Chromium, SSRF and DNS rebinding blocked' } },
    { value: '86/86', label: { es: 'enlaces bien en Lanza', en: 'links OK on Lanza' }, source: { es: 'Revisión de la renovación de Lanza, build local', en: 'Lanza redesign review, local build' } },
    { value: '0', label: { es: 'violaciones de axe en Lanza', en: 'axe violations on Lanza' }, source: { es: '5 páginas, móvil y escritorio, build local', en: '5 pages, mobile and desktop, local build' } },
  ],
  testing: {
    es: 'Pruebas de la cadena de aprobaciones, exportación verificable, clasificación, política de destinos y servidor local. Las de aislamiento corren con Chromium real y la suite falla si no hay aislamiento verificado.',
    en: 'Tests for the approval chain, verifiable export, classification, target policy and the local server. Isolation tests run real Chromium, and the suite fails if isolation is not verified.',
  },
  media: [
    { src: '/projects/lanza-proof/informe-lanza.webp', width: 880, height: 720, kind: 'report', alt: { es: 'Informe de revisión de Lanza Proof: resumen, enlaces verificados y tabla de Lighthouse.', en: 'Lanza Proof review report: summary, verified links and Lighthouse table.' }, caption: { es: 'Informe real de la candidata de Lanza (build local). Avisa que la revisión manual queda fuera.', en: 'Real report for the Lanza candidate (local build). It states that manual review is out of scope.' } },
    { src: '/projects/lanza-proof/lighthouse-lanza.webp', width: 880, height: 416, kind: 'report', alt: { es: 'Tabla de Lighthouse de una corrida de Lanza Proof.', en: 'Lighthouse table from a Lanza Proof run.' }, caption: { es: 'Una de esas auditorías, sobre el build local: mediana de 5 corridas. La hoja de entrega cita otra del mismo código (99 y 123 ms).', en: 'One of those audits, on the local build: median of 5 runs. The delivery sheet cites another one of the same code (99 and 123 ms).' } },
    { src: '/projects/lanza-proof/ambiente.webp', width: 1280, height: 720, kind: 'illustration', alt: { es: 'Ilustración: pruebas de imprenta con marcas de registro y una lupa sobre una mesa de luz.', en: 'Illustration: printed proofs with registration marks and a loupe on a light table.' }, caption: { es: 'Imagen ilustrativa generada con IA. No es una captura del producto.', en: 'Illustrative image generated with AI. Not a product screenshot.' } },
  ],
  limitations: {
    es: [
      'Chromium corre con --no-sandbox incluso dentro de bubblewrap; el perfil de AppArmor está escrito pero sin aplicar.',
      'La cadena de aprobaciones frena errores, no a quien edite la base y recalcule los hashes.',
      'Solo Chromium. Firefox y WebKit quedaron fuera de la v0.1.',
      'Detecta problemas automáticos; no sustituye una revisión con lector de pantalla.',
    ],
    en: [
      'Chromium runs with --no-sandbox even inside bubblewrap; the AppArmor profile is written but not applied.',
      'The approval chain stops mistakes, not someone who edits the database and recomputes the hashes.',
      'Chromium only. Firefox and WebKit were left out of v0.1.',
      'It finds automated issues; it does not replace a screen reader review.',
    ],
  },
}

// ──────────────────────────────────────────────────────────────── LANZA

const lanza: CaseStudy = {
  slug: 'lanza',
  status: {
    kind: 'production',
    label: { es: 'En producción', en: 'In production' },
    detail: {
      es: 'Publicado en lanzaiacuu.com desde el 10 de diciembre de 2026. La recepción de formularios y el panel siguen cerrados a propósito.',
      en: 'Live at lanzaiacuu.com since December 10, 2026. Form intake and the admin panel stay closed on purpose.',
    },
  },
  type: { es: 'Sitio comercial', en: 'Business website' },
  year: '2026',
  code: { es: 'Repositorio privado', en: 'Private repository' },
  problem: {
    es: 'Lanza es el estudio de software que llevo con un socio en Chihuahua. El sitio anterior apuntaba sus metadatos a otro dominio, no tenía sitemap, prometía una versión en inglés que no existía y un enlace a un proyecto daba 404.',
    en: 'Lanza is the software studio I run with a partner in Chihuahua. The old site pointed its metadata to another domain, had no sitemap, promised an English version that did not exist, and one project link returned 404.',
  },
  goal: {
    es: 'Que un negocio local entienda qué hacemos desde el celular y empiece una conversación: un diagnóstico gratuito o un mensaje de WhatsApp.',
    en: 'Help a local business understand what we do from a phone and start a conversation: a free assessment or a WhatsApp message.',
  },
  participation: {
    es: 'Diseño y desarrollo del sitio completo, la herramienta con la que se revisó y la decisión de publicar. Mi socio lleva ventas y atención. Lo construí con agentes de IA bajo mi dirección y con rondas de revisión externa antes de cada fase.',
    en: 'Design and development of the whole site, the tool used to review it, and the call to publish. My partner handles sales and client care. I built it with AI agents under my direction, with outside review rounds before each phase.',
  },
  decisions: {
    es: [
      { title: 'Reglas antes que un modelo de lenguaje', why: 'El diagnóstico es una función pura con 22 reglas: las mismas respuestas dan el mismo resultado, se puede auditar y no cuesta nada por consulta. El servidor lo recalcula y no confía en el cliente.' },
      { title: 'Recepción cerrada hasta tener aviso legal', why: 'Mientras el aviso de privacidad sea borrador, el sitio no pide datos personales: el diagnóstico muestra el resultado y la conversación sigue por WhatsApp.' },
      { title: 'Rutas propias por idioma', why: 'Español sin prefijo e inglés bajo /en con sus propios slugs. Una sola tabla genera rewrites, redirecciones 308 y el sitemap con hreflang.' },
      { title: 'Citar la mediana, no la mejor corrida', why: 'Cuatro auditorías del mismo código dieron un TBT de 80 a 123 ms. La hoja de entrega cita la de 99 y 123 ms, no la mejor.' },
    ],
    en: [
      { title: 'Rules before a language model', why: 'The assessment is a pure function with 22 rules: the same answers give the same result, it can be audited and it costs nothing per query. The server recomputes it and does not trust the client.' },
      { title: 'Intake closed until the legal notice is ready', why: 'While the privacy notice is a draft, the site asks for no personal data: the assessment shows its result and the conversation moves to WhatsApp.' },
      { title: 'Language-specific routes', why: 'Spanish with no prefix and English under /en with its own slugs. One table generates the rewrites, 308 redirects and the sitemap with hreflang.' },
      { title: 'Quote the median, not the best run', why: 'Four audits of the same code gave a TBT between 80 and 123 ms. The delivery sheet cites the 99 and 123 ms one, not the best.' },
    ],
  },
  architecture: {
    title: { es: 'Cómo está armado', en: 'How it fits together' },
    caption: {
      es: 'La recepción existe en código y está probada en local, pero en producción responde 503 a propósito.',
      en: 'Intake exists in code and is tested locally, but in production it answers 503 on purpose.',
    },
    layers: [
      [{ id: 'visitor', label: { es: 'Visitante', en: 'Visitor' }, note: { es: 'es-MX · en-US', en: 'es-MX · en-US' } }],
      [{ id: 'edge', label: { es: 'Vercel · Next.js 16', en: 'Vercel · Next.js 16' }, note: { es: 'rewrites y 308 por idioma', en: 'rewrites and 308 per language' } }],
      [
        { id: 'pages', label: { es: 'Páginas app/[lang]', en: 'app/[lang] pages' }, core: true },
        { id: 'content', label: { es: 'Contenido y rutas', en: 'Content and routes' }, note: { es: 'una tabla para los dos idiomas', en: 'one table for both languages' } },
      ],
      [
        { id: 'engine', label: { es: 'Motor de diagnóstico', en: 'Assessment engine' }, note: { es: '22 reglas · función pura', en: '22 rules · pure function' }, core: true },
        { id: 'leads', label: { es: 'POST /api/leads', en: 'POST /api/leads' }, note: { es: 'hoy 503: cerrada', en: 'today 503: closed' }, muted: true },
      ],
      [{ id: 'proof', label: { es: 'Lanza Proof', en: 'Lanza Proof' }, note: { es: 'audita el sitio publicado', en: 'audits the live site' } }],
    ],
  },
  challenges: {
    es: [
      { challenge: 'La política de seguridad de contenido con nonce quita la caché del CDN en las páginas que la usan.', solution: 'El nonce solo va donde hay formulario o sesión. Las páginas estáticas siguen en caché; el TTFB local pasó de 2.45 ms a 12.9 ms solo donde hace falta.' },
      { challenge: 'Medir el antes y el después sin engañarme con el ruido.', solution: 'Las dos versiones se auditaron con Lanza Proof en las mismas condiciones. La diferencia de TBT no fue concluyente y así quedó escrito.' },
    ],
    en: [
      { challenge: 'A nonce-based content security policy removes CDN caching on the pages that use it.', solution: 'The nonce only goes where there is a form or a session. Static pages stay cached; local TTFB went from 2.45 ms to 12.9 ms only where needed.' },
      { challenge: 'Measuring before and after without fooling myself with noise.', solution: 'Both versions were audited with Lanza Proof under the same conditions. The TBT difference was not conclusive, and the report says so.' },
    ],
  },
  stack: {
    es: [
      { name: 'Next.js 16 + React 19', why: 'Rutas bilingües, páginas estáticas con caché de CDN y API en el mismo proyecto.' },
      { name: 'CSS Modules y tokens propios', why: 'Sin librerías de UI ni de animación: control visual y menos JavaScript.' },
      { name: 'Zod 4', why: 'Validación estricta de lo que llega a la API.' },
      { name: 'Vitest + Playwright con axe', why: 'Pruebas de reglas, formularios, teclado, CSP y desborde a 320 px en cinco navegadores o tamaños.' },
    ],
    en: [
      { name: 'Next.js 16 + React 19', why: 'Bilingual routes, static pages with CDN caching and the API in one project.' },
      { name: 'CSS Modules and custom tokens', why: 'No UI or animation libraries: visual control and less JavaScript.' },
      { name: 'Zod 4', why: 'Strict validation of whatever reaches the API.' },
      { name: 'Vitest + Playwright with axe', why: 'Tests for rules, forms, keyboard, CSP and 320 px overflow across five browsers or sizes.' },
    ],
  },
  facts: [
    { value: '265', label: { es: 'pruebas e2e en verde', en: 'passing e2e tests' }, source: { es: 'Playwright + axe, 5 navegadores o tamaños, local, 10 dic 2026', en: 'Playwright + axe, 5 browsers or sizes, local, Dec 10, 2026' } },
    { value: '99', label: { es: 'Lighthouse móvil', en: 'Lighthouse mobile' }, source: { es: 'Producción, mediana de 5 corridas, 10 dic 2026', en: 'Production, median of 5 runs, Dec 10, 2026' } },
    { value: '1.20 s', label: { es: 'LCP móvil', en: 'mobile LCP' }, source: { es: 'Producción, misma corrida (CLS 0)', en: 'Production, same run (CLS 0)' } },
    { value: '342 KB', label: { es: 'peso del inicio', en: 'home page weight' }, source: { es: 'Build local; el sitio anterior pesaba 401 KB', en: 'Local build; the old site weighed 401 KB' } },
  ],
  testing: {
    es: 'Pruebas unitarias del motor de reglas y de la API, y pruebas de extremo a extremo con axe en Chromium, Firefox, WebKit, tableta y un iPhone emulado. En producción se revisaron 19 rutas, las redirecciones y la consola. No hubo pruebas en teléfonos reales.',
    en: 'Unit tests for the rule engine and the API, plus end-to-end tests with axe on Chromium, Firefox, WebKit, tablet and an emulated iPhone. In production, 19 routes, the redirects and the console were checked. No real-phone testing yet.',
  },
  media: [
    { src: '/projects/lanza/inicio.webp', width: 1440, height: 900, kind: 'screenshot', frame: 'desktop', alt: { es: 'Inicio de lanzaiacuu.com: «Software entregado con comprobante».', en: 'lanzaiacuu.com home: "Software entregado con comprobante".' }, caption: { es: 'El sitio publicado, capturado el 10 de diciembre de 2026. La foto de fondo es ilustrativa y el sitio lo declara.', en: 'The live site, captured on December 10, 2026. The background photo is illustrative and the site says so.' } },
    { src: '/projects/lanza/diagnostico.webp', width: 1440, height: 900, kind: 'screenshot', frame: 'desktop', alt: { es: 'Página del diagnóstico de IA con modo rápido y completo.', en: 'AI assessment page with quick and full modes.' }, caption: { es: 'Diagnóstico: modo rápido de 5 preguntas o completo de 13 pasos.', en: 'Assessment: a 5-question quick mode or a 13-step full mode.' } },
    { src: '/projects/lanza/en-movil.webp', width: 780, height: 1688, kind: 'screenshot', frame: 'phone', alt: { es: 'Versión en inglés del sitio en un celular.', en: 'English version of the site on a phone.' }, caption: { es: 'La versión en inglés vive en /en con sus propias rutas.', en: 'The English version lives under /en with its own routes.' } },
    { src: '/projects/lanza/diagnostico-movil.webp', width: 780, height: 1688, kind: 'screenshot', frame: 'phone', alt: { es: 'Diagnóstico de IA en un celular.', en: 'AI assessment on a phone.' }, caption: { es: 'El diagnóstico en un celular de 390 px de ancho.', en: 'The assessment on a 390 px wide phone.' } },
    { src: '/projects/lanza/antes-despues.webp', width: 2880, height: 970, kind: 'screenshot', alt: { es: 'Comparación del primer pantallazo: sitio anterior a la izquierda y renovación a la derecha.', en: 'First-screen comparison: old site on the left, redesign on the right.' }, caption: { es: 'Antes y después del primer pantallazo, mismo tamaño de ventana.', en: 'Before and after of the first screen, same window size.' } },
  ],
  limitations: {
    es: [
      'No guarda solicitudes: producción no tiene base de datos conectada y /api/leads responde 503.',
      'El panel de administración existe y está probado en local, pero está deshabilitado en producción.',
      'El aviso de privacidad es un borrador.',
      'Sin pruebas en iPhone, Android ni Safari reales.',
    ],
    en: [
      'It does not store submissions: production has no database connected and /api/leads answers 503.',
      'The admin panel exists and is tested locally, but it is disabled in production.',
      'The privacy notice is still a draft.',
      'No testing yet on real iPhone, Android or Safari.',
    ],
  },
}

// ───────────────────────────────────────────────────────────── MI LINUX

const milinux: CaseStudy = {
  slug: 'milinux',
  status: {
    kind: 'development',
    label: { es: 'Vista previa · Migration en RC privada', en: 'Preview · Migration in private RC' },
    detail: {
      es: 'milinux.app está en vista previa con lista de espera. Migration es una Release Candidate privada (0.9.0-rc.2), sin publicar, sin usuarios y probada solo en máquinas virtuales.',
      en: 'milinux.app is a preview with a waitlist. Migration is a private Release Candidate (0.9.0-rc.2), unpublished, with no users and tested only in virtual machines.',
    },
  },
  type: { es: 'Plataforma de Christian Estrada · Migration es mío', en: 'Christian Estrada\'s platform · Migration is mine' },
  year: '2026',
  code: { es: 'Repositorio privado', en: 'Private repository' },
  problem: {
    es: 'Pasarse a Linux da miedo por tres cosas: perder archivos, no saber qué será de los programas y que una herramienta rompa el equipo. Además, muchas personas abandonan justo después de instalar, sin saber qué hacer. Mi Linux, la plataforma de Christian, ataca esa segunda parte con Lin. Faltaba la primera: llevar lo que ya tienes.',
    en: 'Moving to Linux is scary for three reasons: losing files, not knowing what happens to your programs, and a tool breaking the machine. Many people also give up right after installing, unsure what to do next. Mi Linux, Christian\'s platform, tackles that second part with Lin. The first one was missing: carrying over what you already have.',
  },
  goal: {
    es: 'Un solo camino: Lin te ayuda a elegir e instalar Linux y la mudanza lleva tus archivos. La mudanza analiza el equipo sin tocarlo, explica qué pasa con cada programa y guarda lo que elijas en un respaldo verificado.',
    en: 'One path: Lin helps you choose and install Linux, and the move carries your files. The move reads the machine without changing it, explains what happens to each program, and saves what you pick in a verified backup.',
  },
  participation: {
    es: 'Christian Estrada hizo la plataforma Mi Linux, a Lin y la identidad de marca. Yo hice tres cosas dentro de su proyecto: secciones de la landing (hero, tarjetas apiladas con scroll y CTA final, en julio de 2026; Christian después rehízo su identidad), cambios en el flujo de perfil y script (Arch Linux como distro soportada, filtro de alcance a equipos personales y arreglos del botón del script) y Mi Linux Migration, la mudanza, completa. Migration la desarrollé con un equipo de modelos de IA coordinados (uno planifica, otro implementa y otro revisa); yo diseñé la arquitectura y el modelo de amenazas, y decidí qué entraba.',
    en: 'Christian Estrada built the Mi Linux platform, Lin and the brand identity. I did three things inside his project: sections of the landing page (hero, scroll-stacked cards and the final CTA, in July 2026; Christian later redid its identity), changes to the profile and script flow (Arch Linux as a supported distro, a scope filter for personal machines and fixes to the script button) and Mi Linux Migration, the move, end to end. I built Migration with a team of coordinated AI models (one plans, one implements, one reviews); I designed the architecture and the threat model, and decided what went in.',
  },
  decisions: {
    es: [
      { title: 'El respaldo es una entrada hostil', why: 'Puede venir dañado o manipulado, aunque lo haya hecho el mismo usuario. El formato no admite enlaces ni tar, y la restauración usa descriptores de directorio (openat con O_NOFOLLOW) y nunca sobrescribe.' },
      { title: 'Formato propio en lugar de restic', why: 'Para poder garantizar la restauración frente a un respaldo hostil, ofrecer cifrado opcional con age y no depender de un proceso externo.' },
      { title: 'El respaldo aporta datos, nunca comandos', why: 'Las acciones salen de una lista cerrada dentro del programa: copiar un archivo, instalar un paquete del catálogo, cargar un ajuste permitido. Sin shell y sin comandos escritos por una IA.' },
      { title: 'Catálogo con evidencia', why: 'Un nombre parecido no es una equivalencia. Cada una de las 50 apps lleva su fuente oficial, su fecha y su nivel de confianza.' },
    ],
    en: [
      { title: 'The backup is hostile input', why: 'It can arrive damaged or tampered with, even if the user made it. The format allows no links or tar, and restore uses directory descriptors (openat with O_NOFOLLOW) and never overwrites.' },
      { title: 'Own format instead of restic', why: 'To guarantee restore against a hostile backup, offer optional age encryption and not depend on an outside process.' },
      { title: 'The backup brings data, never commands', why: 'Actions come from a closed list inside the program: copy a file, install a catalog package, load an allowed setting. No shell and no AI-written commands.' },
      { title: 'A catalog with evidence', why: 'A similar name is not an equivalence. Each of the 50 apps carries its official source, its date and its confidence level.' },
    ],
  },
  architecture: {
    title: { es: 'Dos partes del mismo camino', en: 'Two parts of the same path' },
    caption: {
      es: 'Lin y la plataforma son de Christian; la mudanza es mía. Todo lo de Migration corre en el equipo y no hay telemetría.',
      en: 'Lin and the platform are Christian\'s; the move is mine. Everything in Migration runs on the machine and there is no telemetry.',
    },
    layers: [
      [{ id: 'person', label: { es: 'Persona', en: 'Person' }, note: { es: 'Windows 11 · Ubuntu · Fedora', en: 'Windows 11 · Ubuntu · Fedora' } }],
      [
        { id: 'lin', label: { es: 'Lin · milinux.app', en: 'Lin · milinux.app' }, note: { es: 'de Christian: elige e instala', en: 'Christian\'s: choose and install' } },
        { id: 'migration', label: { es: 'Mi Linux Migration', en: 'Mi Linux Migration' }, note: { es: 'mío: GUI Tauri 2 y CLI', en: 'mine: Tauri 2 GUI and CLI' }, core: true },
      ],
      [{ id: 'engine', label: { es: 'Motor en Rust', en: 'Rust engine' }, note: { es: 'ocho crates · el mismo para GUI y CLI', en: 'eight crates · same for GUI and CLI' }, core: true }],
      [{ id: 'backup', label: { es: 'Respaldo .milinux', en: '.milinux backup' }, note: { es: 'manifiesto · packs zstd · SHA-256 · age opcional', en: 'manifest · zstd packs · SHA-256 · optional age' } }],
      [{ id: 'restore', label: { es: 'Restauración', en: 'Restore' }, note: { es: 'openat + O_NOFOLLOW · nunca sobrescribe', en: 'openat + O_NOFOLLOW · never overwrites' } }],
    ],
  },
  challenges: {
    es: [
      { challenge: 'Un respaldo dañado o manipulado no debe escribir fuera del destino ni ejecutar nada.', solution: 'Formato sin enlaces, topes antes de construir (64 MiB y 500,000 entradas en el manifiesto), pruebas adversariales, fuzzing y varias rondas de revisión, cada hallazgo con su prueba de regresión.' },
      { challenge: 'Las pruebas unitarias y los contenedores no encontraban lo que un escritorio real sí.', solution: 'Máquinas virtuales desechables con QEMU/KVM. Las corridas sacaron bugs reales (archivos dispersos, copias duplicadas con rename, htop mal clasificado, un pánico por tubería rota) y se corrigieron y volvieron a verificar.' },
      { challenge: 'Los ajustes de VS Code y los alias de git podían ejecutar programas al restaurarse.', solution: 'Lista positiva para VS Code y extensiones una por una. Con git, tras cinco revisiones se vio que filtrar alias no converge: ya no se aplican nunca y se muestran como paso manual.' },
    ],
    en: [
      { challenge: 'A damaged or tampered backup must not write outside the destination or run anything.', solution: 'A format with no links, caps applied before building (64 MiB and 500,000 entries in the manifest), adversarial tests, fuzzing and several review rounds, each finding with its regression test.' },
      { challenge: 'Unit tests and containers did not find what a real desktop does.', solution: 'Disposable QEMU/KVM virtual machines. The runs surfaced real bugs (sparse files, rename-made duplicate copies, htop misclassified, a broken-pipe panic) that were fixed and re-verified.' },
      { challenge: 'VS Code settings and git aliases could run programs when restored.', solution: 'An allow list for VS Code and extensions one by one. For git, after five reviews filtering aliases did not converge: they are never applied now and show as a manual step.' },
    ],
  },
  stack: {
    es: [
      { name: 'Rust (workspace de 8 crates)', why: 'Un motor que funciona sin interfaz y que la GUI y la CLI comparten.' },
      { name: 'Tauri 2 + Svelte', why: 'Una GUI delgada que solo llama comandos tipados, en español de México e inglés.' },
      { name: 'zstd, SHA-256 y age', why: 'Compresión, verificación por bloque, archivo y pack, y cifrado opcional con frase.' },
      { name: 'QEMU/KVM y Docker', why: 'Máquinas virtuales desechables para probar las rutas y compilación reproducible en contenedor.' },
    ],
    en: [
      { name: 'Rust (8-crate workspace)', why: 'An engine that works without a UI, shared by the GUI and the CLI.' },
      { name: 'Tauri 2 + Svelte', why: 'A thin GUI that only calls typed commands, in Mexican Spanish and English.' },
      { name: 'zstd, SHA-256 and age', why: 'Compression, per-block, per-file and per-pack verification, and optional passphrase encryption.' },
      { name: 'QEMU/KVM and Docker', why: 'Disposable virtual machines to test the routes and reproducible builds in a container.' },
    ],
  },
  facts: [
    { value: '289 / 289', label: { es: 'archivos idénticos por hash, Ubuntu ↔ Fedora', en: 'files identical by hash, Ubuntu ↔ Fedora' }, source: { es: 'Rutas R1 y R2 con los paquetes de rc.2, VMs QEMU/KVM, datos sintéticos, 10 dic 2026; una corrida por ruta', en: 'Routes R1 and R2 with the rc.2 packages, QEMU/KVM VMs, synthetic data, Dec 10, 2026; one run per route' } },
    { value: '187 / 187', label: { es: 'archivos idénticos por hash, Windows 11 → Ubuntu y Fedora', en: 'files identical by hash, Windows 11 → Ubuntu and Fedora' }, source: { es: 'Rutas W1 y W2 con rc.2, respaldo hecho con el instalador de Windows como usuario estándar, VMs, datos sintéticos, 10 dic 2026; una corrida por ruta', en: 'Routes W1 and W2 with rc.2, backup made with the Windows installer as a standard user, VMs, synthetic data, Dec 10, 2026; one run per route' } },
    { value: '4.97 M', label: { es: 'ejecuciones de fuzzing del lector del manifiesto, sin fallos', en: 'fuzzing executions of the manifest reader, no failures' }, source: { es: 'cargo-fuzz, 5 minutos, 10 dic 2026 (corrida de rc.1). Es una prueba corta, no una campaña', en: 'cargo-fuzz, 5 minutes, Dec 10, 2026 (an rc.1 run). A short test, not a campaign' } },
    { value: '50', label: { es: 'apps en el catálogo, cada una con fuente y fecha', en: 'apps in the catalog, each with a source and a date' }, source: { es: 'Validador del catálogo de Migration (README de rc.2)', en: 'Migration catalog validator (rc.2 README)' } },
  ],
  testing: {
    es: 'Pruebas automáticas del motor y de la interfaz, pruebas adversariales y fuzzing del manifiesto. Las rutas completas se corrieron en máquinas virtuales con Ubuntu 26.04, Fedora 45 y Windows 11, con datos sintéticos que incluyen nombres difíciles (acentos, emoji, rutas largas), enlaces y secretos falsos. También se instalaron y desinstalaron el .deb, el .rpm y el instalador de Windows en máquinas limpias. Ningún dato real de nadie entró a las pruebas.',
    en: 'Automated tests of the engine and the interface, adversarial tests and manifest fuzzing. The full routes were run in virtual machines with Ubuntu 26.04, Fedora 45 and Windows 11, using synthetic data that includes tricky names (accents, emoji, long paths), links and fake secrets. The .deb, the .rpm and the Windows installer were also installed and uninstalled on clean machines. No real person\'s data went into the tests.',
  },
  media: [
    { src: '/projects/milinux/bienvenida.webp', width: 930, height: 563, kind: 'screenshot', frame: 'desktop', alt: { es: 'Pantalla de bienvenida de Mi Linux Migration con tres cajas: lo que hace, lo que nunca hace y lo que te toca a ti.', en: 'Welcome screen of Mi Linux Migration with three boxes: what it does, what it never does and what is up to you.' }, caption: { es: 'Bienvenida de Migration en Ubuntu 26.04, datos sintéticos. La app está en español de México.', en: 'Migration\'s welcome screen on Ubuntu 26.04, synthetic data. The app is in Mexican Spanish.' } },
    { src: '/projects/milinux/archivos.webp', width: 930, height: 563, kind: 'screenshot', frame: 'desktop', alt: { es: 'Paso 5 de 11: carpetas y ajustes que se van a respaldar, con interruptores y el tamaño de cada una.', en: 'Step 5 of 11: folders and settings to back up, with switches and the size of each.' }, caption: { es: 'Qué se va a copiar. Lo que no se puede o no se debe copiar se dice, por ejemplo un archivo de sesión del navegador.', en: 'What will be copied. What cannot or should not be copied is stated, for example a browser session file.' } },
    { src: '/projects/milinux/plan-restauracion.webp', width: 930, height: 563, kind: 'screenshot', frame: 'desktop', alt: { es: 'Plan de restauración: qué se crea, qué ya existe y qué se omite, con la opción de omitir o guardar con otro nombre.', en: 'Restore plan: what is created, what already exists and what is skipped, with the option to skip or save under another name.' }, caption: { es: 'El plan antes de tocar nada. Los archivos que ya existen no se sobrescriben.', en: 'The plan before anything is touched. Files that already exist are not overwritten.' } },
    { src: '/projects/milinux/verificacion.webp', width: 930, height: 300, kind: 'screenshot', alt: { es: 'Verificación final: «Todo coincide con el respaldo».', en: 'Final verification: "Todo coincide con el respaldo" (everything matches the backup).' }, caption: { es: 'Verificación final: cada archivo restaurado se compara con el respaldo.', en: 'Final verification: every restored file is compared with the backup.' } },
  ],
  limitations: {
    es: [
      'Migration es una Release Candidate privada: sin publicar, sin usuarios, sin descargas ni testimonios.',
      'Solo se probó en máquinas virtuales con datos sintéticos. No está lista para personas todavía; el siguiente paso sería una beta con personas reales.',
      'Los instaladores de Windows no están firmados: Windows los muestra de «Editor desconocido».',
      'No hay revisión de seguridad externa; las revisiones fueron internas, hechas por modelos de IA.',
      'No existe una medición de cuánto tiempo ahorra frente a migrar a mano, así que no lo afirmo.',
      'OneDrive con archivos solo en la nube, los juegos de Steam y el lector de pantalla siguen como experimentales. Ubuntu 24.04 y Fedora 44 como origen no se probaron.',
      'milinux.app está en vista previa con lista de espera. La plataforma y Lin son de Christian, y publicar Migration requiere el visto bueno de los dos.',
    ],
    en: [
      'Migration is a private Release Candidate: unpublished, with no users, downloads or testimonials.',
      'It was only tested in virtual machines with synthetic data. It is not ready for people yet; the next step would be a beta with real people.',
      'The Windows installers are unsigned: Windows shows them as from an "Unknown publisher".',
      'There is no external security review; the reviews were internal, done by AI models.',
      'There is no measurement of how much time it saves compared with moving by hand, so I do not claim it.',
      'OneDrive with cloud-only files, Steam games and screen-reader use are still experimental. Ubuntu 24.04 and Fedora 44 as a source were not tested.',
      'milinux.app is a preview with a waitlist. The platform and Lin are Christian\'s, and publishing Migration needs both of our approval.',
    ],
  },
}

export const caseStudies: Partial<Record<ProjectSlug, CaseStudy>> = {
  ardang,
  'lanza-proof': lanzaProof,
  lanza,
  milinux,
}

// ─────────────────────────────────────── Notas de los proyectos existentes

export const caseNotes: Partial<Record<ProjectSlug, CaseNotes>> = {
  'eclipse-rojo': {
    slug: 'eclipse-rojo',
    status: {
      kind: 'production',
      label: { es: 'Publicado · premiado', en: 'Live · awarded' },
      detail: {
        es: 'Se juega en el navegador. 1er lugar en la sede local de NASA Space Apps 2026; la etapa global no tiene resultado todavía.',
        en: 'Playable in the browser. 1st place at the local NASA Space Apps 2026 venue; the global stage has no result yet.',
      },
    },
    type: { es: 'Hackatón · equipo', en: 'Hackathon · team' },
    year: '2026',
    code: { es: 'Repositorio público del equipo', en: 'Team\'s public repository' },
    decisions: {
      es: [
        { title: 'Límites reales de una misión', why: 'Masa, potencia, costo y espacios obligan a elegir. Sin límites, diseñar la misión no tendría decisiones.' },
        { title: 'Rojo para actuar, cian para leer', why: 'La guía de interfaz separa acciones y datos por color para que el HUD se lea en medio de la tormenta.' },
      ],
      en: [
        { title: 'Real mission constraints', why: 'Mass, power, cost and slots force choices. Without limits, designing the mission would have no decisions in it.' },
        { title: 'Red to act, cyan to read', why: 'The interface guide splits actions and data by color so the HUD stays readable during the storm.' },
      ],
    },
    evidence: {
      es: ['Build WebGL publicada en GitHub Pages.', 'Publicación del premio en Instagram.', 'Constancia oficial en la sección de constancias.'],
      en: ['WebGL build published on GitHub Pages.', 'Award post on Instagram.', 'Official certificate in the certificates section.'],
    },
    limitations: {
      es: ['La versión publicada es la del concurso; su último cambio es del 16 de noviembre de 2026.'],
      en: ['The published build is the contest version; its last change is from November 16, 2026.'],
    },
  },
  'gym-zong': {
    slug: 'gym-zong',
    status: {
      kind: 'development',
      label: { es: 'En desarrollo', en: 'In development' },
      detail: {
        es: 'Probada en emulador, con flujos automatizados de Maestro. Todavía no está en tienda ni probada en un teléfono real.',
        en: 'Tested on an emulator with automated Maestro flows. Not in a store yet and not tested on a real phone.',
      },
    },
    type: { es: 'Producto propio', en: 'Personal product' },
    year: '2026',
    code: { es: 'Repositorio privado · vitrina pública', en: 'Private repository · public showcase' },
    decisions: {
      es: [
        { title: 'Primero sin conexión', why: 'En el gimnasio la señal falla. Los datos viven en el teléfono con SQLite y nada depende de la red para entrenar.' },
        { title: 'Rachas con congelaciones', why: 'Perder una racha por un día de descanso desanima. Las congelaciones guardan la constancia sin castigar el descanso.' },
      ],
      en: [
        { title: 'Offline first', why: 'Gym signal is unreliable. Data lives on the phone in SQLite and nothing needed to train depends on the network.' },
        { title: 'Streaks with freezes', why: 'Losing a streak for a rest day is discouraging. Freezes keep consistency without punishing rest.' },
      ],
    },
    evidence: {
      es: ['Flujos de Maestro que pasan en emulador.', 'Kit de marca propio: paleta, logos y tipografías.', 'Vitrina pública con capturas.'],
      en: ['Maestro flows passing on an emulator.', 'Own brand kit: palette, logos and type.', 'Public showcase with screenshots.'],
    },
    limitations: {
      es: ['El catálogo de ejercicios depende de ApiGym, que hoy está fuera de línea.', 'Sin pruebas en un teléfono real.'],
      en: ['The exercise catalog depends on ApiGym, which is offline today.', 'No real-phone testing yet.'],
    },
  },
  apigym: {
    slug: 'apigym',
    status: {
      kind: 'offline',
      label: { es: 'API fuera de línea', en: 'API offline' },
      detail: {
        es: 'El servidor en Railway dejó de responder en diciembre de 2026. El repositorio sigue público.',
        en: 'The Railway server stopped responding in December 2026. The repository is still public.',
      },
    },
    type: { es: 'Proyecto de equipo', en: 'Team project' },
    year: '2026',
    code: { es: 'Repositorio público del equipo', en: 'Team\'s public repository' },
    decisions: {
      es: [
        { title: 'Tres cuadros en bucle', why: 'Un SVG de tres cuadros explica el movimiento mejor que una foto y pesa poco.' },
        { title: 'Lectura sin llave', why: 'Los GET no piden API key para que cualquiera pueda probar el catálogo.' },
      ],
      en: [
        { title: 'Three looping frames', why: 'A three-frame SVG explains the movement better than a photo and weighs little.' },
        { title: 'Keyless reads', why: 'GET requests need no API key so anyone can try the catalog.' },
      ],
    },
    evidence: {
      es: ['Repositorio público con el catálogo de 1,257 ejercicios.', 'Capturas del sitio cuando estaba en línea.'],
      en: ['Public repository with the 1,257-exercise catalog.', 'Screenshots of the site while it was online.'],
    },
    limitations: {
      es: ['La API pública no responde hoy; no hay enlace en vivo hasta que vuelva.'],
      en: ['The public API does not respond today; there is no live link until it returns.'],
    },
  },
  imoney: {
    slug: 'imoney',
    status: {
      kind: 'demo',
      label: { es: 'Demo pública', en: 'Public demo' },
      detail: {
        es: 'La demo web está en línea con datos de ejemplo. La app móvil es un proyecto escolar del equipo.',
        en: 'The web demo is online with sample data. The mobile app is a team school project.',
      },
    },
    type: { es: 'Proyecto escolar · equipo', en: 'School project · team' },
    year: '2026',
    code: { es: 'Repositorio privado', en: 'Private repository' },
    decisions: {
      es: [
        { title: 'La IA propone, la persona decide', why: 'Leer un ticket con IA se equivoca a veces. Nada se guarda hasta que la persona revisa y confirma.' },
      ],
      en: [
        { title: 'AI proposes, the person decides', why: 'Reading a receipt with AI sometimes gets it wrong. Nothing is saved until the person reviews and confirms.' },
      ],
    },
    evidence: {
      es: ['Demo web pública en Vercel.', 'Capturas de la demo, pantalla por pantalla.'],
      en: ['Public web demo on Vercel.', 'Demo screenshots, screen by screen.'],
    },
    limitations: {
      es: ['La demo usa datos de ejemplo; no es una app publicada en tienda.'],
      en: ['The demo uses sample data; it is not an app published in a store.'],
    },
  },
  catstore: {
    slug: 'catstore',
    status: {
      kind: 'school',
      label: { es: 'Proyecto escolar · en línea', en: 'School project · live' },
      detail: {
        es: 'Entrega universitaria en línea en Railway. La tienda es de demostración: no cobra ni envía pedidos reales.',
        en: 'A university assignment live on Railway. The shop is a demo: it does not charge or ship real orders.',
      },
    },
    type: { es: 'Proyecto escolar', en: 'School project' },
    year: '2026',
    code: { es: 'Repositorio público', en: 'Public repository' },
    decisions: {
      es: [
        { title: 'Carrito que persiste', why: 'El carrito se guarda con la cuenta: quien vuelve a iniciar sesión lo encuentra como lo dejó.' },
      ],
      en: [
        { title: 'A persistent cart', why: 'The cart is saved with the account: sign back in and it is where you left it.' },
      ],
    },
    evidence: {
      es: ['Sitio en línea.', 'Repositorio público con el código en PHP.'],
      en: ['Live site.', 'Public repository with the PHP code.'],
    },
    limitations: {
      es: ['Es una entrega escolar: la tienda sirve para demostrar cuentas, carrito y pedidos, no para vender.'],
      en: ['It is a school assignment: the shop demonstrates accounts, cart and orders; it does not sell anything.'],
    },
  },
}
