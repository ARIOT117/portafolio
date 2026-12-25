# Casos de estudio

Corte de datos: 10 de diciembre de 2026. Rama `renovacion-integral`.

Este documento resume los casos de estudio del portafolio. El texto completo, en español e inglés, está en `src/content/cases.ts` (`caseStudies` para los tres casos nuevos y `caseNotes` para los otros cinco). Los componentes que los muestran están en `src/components/case/` y la plantilla de 14 partes se explica en `DESIGN.md`.

## Cómo leer este documento

- Verificado quiere decir que la cifra o el dato lleva su fuente y la condición en que se midió, tal como está escrito en `cases.ts`.
- Límite quiere decir una limitación declarada del proyecto. Se muestra en el sitio tal cual, en la sección "Límites conocidos".
- Las cifras y estados de los repositorios privados los reportó el autor con su condición de medida. Este documento no las repite desde una ejecución propia: solo las transcribe con su contexto.
- Una cifra sin condición de medida no se publica.
- Los tres proyectos fueron construidos con agentes de IA bajo la dirección del autor, y el sitio lo dice en la parte "Participación" de cada caso.

## 1. ARDANG

Asistente personal local-first para Linux.

### Estado

En desarrollo, v2.0. La versión 2.0 se cerró como candidata el 10 de diciembre de 2026. Corre en el equipo del autor y no hay instalador público. Tipo: producto propio. Año: 2026. Código: repositorio privado.

### Problema

Años de notas en Obsidian y varios repositorios de código. Preguntarle a un modelo de lenguaje sobre ese material obliga a mandarlo a un servicio externo, y la respuesta puede sonar segura sin apoyarse en nada que el autor haya escrito.

### Objetivo

Un asistente que corra completo en la computadora, responda con las notas y el código del autor, y muestre de dónde sale cada dato: archivo, líneas y huella. La memoria la controla el autor y todo lo demás está negado por defecto.

### Participación

Proyecto propio de principio a fin: el autor definió el producto, la arquitectura y las reglas de seguridad, y aprobó cada fusión. Trabajó con agentes de IA en dos papeles, uno que implementa y otro que audita. El autor decidía qué entraba y revisaba las pruebas antes de fusionar.

### Decisiones

| Decisión | Razón |
|---|---|
| Evidencia al centro, no un chat | La pieza principal de la interfaz es la ficha de evidencia: fragmento literal, ruta, líneas y huella sha256. Las burbujas de mensajería esconden justo lo que da confianza. |
| Comprobar lo que dice el modelo | Un modelo de 3B casi nunca escribe sus citas. En vez de pedírselo, ARDANG compara cada frase con las fuentes y atenúa la que no tiene respaldo. |
| Memoria solo cuando se pide | Las memorias son notas Markdown con su origen, visibles en Obsidian. Para olvidar hay que ver el texto y escribir «olvidar». El modelo no puede escribir ni borrar nada. |
| Núcleo sin dependencias | El núcleo usa solo la biblioteca estándar de Python y SQLite. Una prueba verifica que no importe la interfaz gráfica. Hay menos código que auditar y la CLI corre en cualquier Python. |

### Arquitectura por capas

Título del diagrama: "De la pregunta a la evidencia". Todo corre en la misma máquina. La única salida de red es descargar los modelos.

1. Entrada: escritorio PySide6 ("sala de lectura") y CLI (`python -m ardang`).
2. Sesión y permisos: negar por defecto. Es el núcleo del sistema.
3. Fuentes: bóveda Markdown (solo lectura), repositorios autorizados (`git ls-files`, sin shell) y filtro de secretos antes de indexar.
4. Índice SQLite: FTS5 y vectores, con fusión RRF.
5. Ollama local: en 127.0.0.1, con `qwen2.5:3b`. También es núcleo.
6. Respaldo por frase: las fichas de evidencia.

### Desafíos y soluciones

| Desafío | Solución |
|---|---|
| La búsqueda por significado rompió 4 de 40 casos del banco de recuperación: metía notas que no tenían nada que ver. | Se midieron los cosenos de los intrusos (0.22 a 0.36) y de las respuestas correctas, y se puso un piso de 0.48 en el hueco. El modo híbrido volvió a 40 de 40. |
| Una palabra suelta como «controla» metía código ajeno en preguntas de jardinería. | El código solo entra al contexto si además pasa el piso semántico. Las preguntas reales de código quedan entre 0.52 y 0.66. |
| Leer repositorios sin arriesgar que se ejecute nada de ellos. | Git corre con argumentos fijos, sin shell, sin hooks y sin la configuración del usuario. Se probaron 12 vectores de configuración de git sin que se ejecutara nada. |

### Stack y por qué

| Tecnología | Razón |
|---|---|
| Python 3.14 + SQLite FTS5 | Un núcleo auditable y un índice de un solo archivo que se borra y se reconstruye. |
| Ollama | Sirve los modelos en loopback y permite apagar la nube. |
| `qwen2.5:3b` y `qwen3-embedding:0.6b` | Caben en una GPU de 4 GB. |
| whisper.cpp | Transcribe la voz en la máquina; el audio no sale. |
| PySide6 | Escritorio nativo, micrófono con Qt Multimedia y pruebas sin pantalla. |

### Cómo se probó

Pruebas unitarias, de frontera y adversariales (borrado, historial, derechos de la evidencia), carreras con plazos y la interfaz con Qt sin pantalla. La demo se verificó desde un clon limpio con una bóveda ficticia de jardinería.

### Resultados

| Cifra | Qué es | Fuente y condición |
|---|---|---|
| 2,330 | Pruebas en verde | Suite completa con Qt, cierre de la v2.0, 10 de diciembre de 2026 |
| 40/40 | Casos de recuperación | Banco propio, modos literal e híbrido |
| 10.2 ms | Búsqueda literal, p95 | 5,000 notas sintéticas, equipo del autor |
| 518 ms | Búsqueda semántica, p95 | Mismo banco. La meta era 300 ms y no se cumplió |

### Capturas

| Archivo | Qué muestra |
|---|---|
| `public/projects/ardang/conversacion.webp` (1440×900, captura) | Respuesta con fichas de evidencia. Solo 1 de 4 frases tiene respaldo y la interfaz lo dice. Es la imagen principal del caso. |
| `public/projects/ardang/codigo.webp` (1440×900, captura) | Las fichas también citan código, con archivo y rango de líneas. |
| `public/projects/ardang/memoria.webp` (1440×900, captura) | Memoria: solo lo que se pidió recordar. |
| `public/projects/ardang/estado.webp` (1440×900, captura) | Estado: el modelo responde en 127.0.0.1, con 87 notas y 1,148 fragmentos indexados. |
| `public/projects/ardang/ambiente.webp` (1280×720, ilustración) | Imagen ilustrativa generada con IA. No es una captura del producto. Siempre con rótulo. |

Las capturas usan una bóveda ficticia de jardinería.

### Límites

- El respaldo es por palabras, no por significado: una paráfrasis fiel puede salir «sin respaldo» y una frase que niega la fuente puede salir respaldada.
- La búsqueda semántica tarda 518 ms en p95 con 5,000 notas; la meta era 300 ms.
- Solo está probado en Linux, con una GPU de 4 GB. No tiene síntesis de voz.
- El modelo de respuestas tiene una licencia que no permite uso comercial.

### Enlaces

Ninguno. El repositorio es privado y no hay instalador público. El caso se apoya en capturas.

## 2. Lanza Proof

Herramienta interna para auditar un sitio antes de entregarlo.

### Estado

Herramienta interna, v0.1. La usa el autor en su equipo para revisar entregas; no es un servicio público. Revisó la renovación de Lanza y este portafolio. Tipo: herramienta interna. Año: 2026. Código: repositorio privado.

### Problema

Entregar un sitio a un cliente casi siempre termina en «a mí me funciona». No queda registro de cómo estaba el sitio al entregarlo, qué se revisó ni quién aprobó qué.

### Objetivo

Auditorías que se puedan repetir con las mismas condiciones, evidencia verificable por hash y una cadena de aprobaciones que no se edita en silencio.

### Participación

El autor la diseñó y la construyó para el trabajo de Lanza: definió qué revisa, cómo se aísla el navegador y qué puede afirmar un informe. La implementación la hizo con agentes de IA bajo su dirección, con pruebas de aislamiento contra tráfico real antes de confiar en ella.

### Decisiones

| Decisión | Razón |
|---|---|
| Fallar cerrado | Si la comprobación del aislamiento no sale en verde, la auditoría externa no corre. La salida es arreglar el aislamiento, no apagarlo. |
| Lenguaje prudente en el informe | Nunca dice «accesible» ni «cumple WCAG». Dice cuántos problemas automáticos detectó y que la revisión manual queda fuera. |
| Aprobaciones que solo se agregan | Una tabla SQLite con triggers que abortan cualquier UPDATE o DELETE, y cada registro encadenado al anterior con SHA-256. |
| bubblewrap en lugar de Docker | Pertenecer al grupo docker equivale a ser root. bubblewrap aísla con namespaces de usuario sin privilegios extra. |

### Arquitectura por capas

Título del diagrama: "De la URL al informe firmado". El navegador corre aislado y todo su tráfico sale por un proxy que valida la IP resuelta.

1. Entrada: CLI `proof` e interfaz local (solo 127.0.0.1).
2. Guardia de URL: bloquea IP privadas.
3. Ejecución: Chromium aislado (bubblewrap y systemd, núcleo del sistema) y proxy de salida que valida la IP resuelta.
4. Revisiones: Playwright (3 tamaños), axe-core, Lighthouse (mediana de N corridas), enlaces y metadatos.
5. Análisis: clasificador (nueva, persiste, resuelta) y comparador visual (pixelmatch).
6. Salida: informe HTML y PDF, manifiesto SHA-256 (núcleo) y aprobaciones encadenadas.

### Desafíos y soluciones

| Desafío | Solución |
|---|---|
| Un sitio auditado podía apuntar el navegador a la red interna (SSRF) o cambiar su DNS a mitad de la visita. | Todo el tráfico de Chromium pasa por un proxy propio que resuelve el nombre, valida la IP y se conecta a esa IP. Se probó el bloqueo de 127.0.0.1, rangos privados, IPv6 local, metadatos de nube y DNS rebinding con tráfico real. |
| WebRTC y QUIC pueden abrir caminos por UDP que no pasan por el proxy. | Chromium arranca con esas vías apagadas y una prueba con control positivo confirma que no sale UDP. |
| Una sola corrida de Lighthouse tiene mucho ruido. | Cada auditoría guarda la mediana de varias corridas y el informe cita la mediana, nunca la mejor. |

### Stack y por qué

| Tecnología | Razón |
|---|---|
| Node 22 + TypeScript | TypeScript ejecutado directo, sin paso de build, con `node:sqlite` y `node:http`. |
| Playwright, axe-core y Lighthouse | Las herramientas de referencia, fijadas a versiones exactas para que dos auditorías sean comparables. |
| pixelmatch | Comparación visual por píxel entre dos corridas, emparejando páginas por ruta. |
| bubblewrap + systemd-run | Aislamiento y límites de memoria, CPU y tiempo sin privilegios de root. |

### Cómo se probó

Pruebas de la cadena de aprobaciones, exportación verificable, clasificación, política de destinos y servidor local. Las de aislamiento corren con Chromium real y la suite falla si no hay aislamiento verificado.

### Resultados

| Cifra | Qué es | Fuente y condición |
|---|---|---|
| 47 | Pruebas unitarias | `npm test`, en verde al 9 de diciembre de 2026 |
| 22 | Pruebas de aislamiento | Chromium real; SSRF y DNS rebinding bloqueados |
| 86/86 | Enlaces bien en Lanza | Revisión de la renovación de Lanza, build local |
| 0 | Violaciones de axe en Lanza | 5 páginas, móvil y escritorio, build local |

### Capturas

| Archivo | Qué muestra |
|---|---|
| `public/projects/lanza-proof/informe-lanza.webp` (880×720, informe) | Informe real de la candidata de Lanza (build local). Avisa que la revisión manual queda fuera. Es la imagen principal. |
| `public/projects/lanza-proof/lighthouse-lanza.webp` (880×416, informe) | Lighthouse como mediana de varias corridas, celular y escritorio. |
| `public/projects/lanza-proof/ambiente.webp` (1280×720, ilustración) | Imagen ilustrativa generada con IA. No es una captura del producto. Siempre con rótulo. |

Las dos primeras ya las había publicado Lanza en su sitio.

### Límites

- Chromium corre con `--no-sandbox` incluso dentro de bubblewrap; el perfil de AppArmor está escrito pero sin aplicar.
- La cadena de aprobaciones frena errores, no a quien edite la base y recalcule los hashes.
- Solo Chromium. Firefox y WebKit quedaron fuera de la v0.1.
- Detecta problemas automáticos; no sustituye una revisión con lector de pantalla.

### Enlaces

Ninguno. Es una herramienta interna con repositorio privado.

## 3. Lanza

Sitio comercial de Lanza, estudio de software de Chihuahua.

### Estado

En producción. Publicado en lanzaiacuu.com desde el 10 de diciembre de 2026. La recepción de formularios y el panel siguen cerrados a propósito. Tipo: sitio comercial. Año: 2026. Código: repositorio privado.

### Problema

Lanza es el estudio de software que el autor lleva con un socio en Chihuahua. El sitio anterior apuntaba sus metadatos a otro dominio, no tenía sitemap, prometía una versión en inglés que no existía y un enlace a un proyecto daba 404.

### Objetivo

Que un negocio local entienda qué hacen desde el celular y empiece una conversación: un diagnóstico gratuito o un mensaje de WhatsApp.

### Participación

Diseño y desarrollo del sitio completo, de la herramienta con la que se revisó (Lanza Proof) y la decisión de publicar. El socio lleva ventas y atención. El sitio se construyó con agentes de IA bajo la dirección del autor y con rondas de revisión externa antes de cada fase.

### Decisiones

| Decisión | Razón |
|---|---|
| Reglas antes que un modelo de lenguaje | El diagnóstico es una función pura con 22 reglas: las mismas respuestas dan el mismo resultado, se puede auditar y no cuesta nada por consulta. El servidor lo recalcula y no confía en el cliente. |
| Recepción cerrada hasta tener aviso legal | Mientras el aviso de privacidad sea borrador, el sitio no pide datos personales: el diagnóstico muestra el resultado y la conversación sigue por WhatsApp. |
| Rutas propias por idioma | Español sin prefijo e inglés bajo `/en` con sus propios slugs. Una sola tabla genera rewrites, redirecciones 308 y el sitemap con hreflang. |
| Citar la mediana, no la mejor corrida | Cuatro auditorías del mismo código dieron un TBT de 80 a 123 ms. La hoja de entrega cita la de 99 y 123 ms, no la mejor. |

### Arquitectura por capas

Título del diagrama: "Cómo está armado". La recepción existe en código y está probada en local, pero en producción responde 503 a propósito.

1. Visitante: es-MX y en-US.
2. Vercel con Next.js 16: rewrites y redirecciones 308 por idioma.
3. Páginas `app/[lang]` (núcleo) y contenido y rutas (una tabla para los dos idiomas).
4. Motor de diagnóstico (22 reglas, función pura, núcleo) y `POST /api/leads`, hoy cerrado con 503 (atenuado en el diagrama).
5. Lanza Proof: audita el sitio publicado.

### Desafíos y soluciones

| Desafío | Solución |
|---|---|
| La política de seguridad de contenido con nonce quita la caché del CDN en las páginas que la usan. | El nonce solo va donde hay formulario o sesión. Las páginas estáticas siguen en caché. El TTFB local pasó de 2.45 ms a 12.9 ms solo donde hace falta. |
| Medir el antes y el después sin engañarse con el ruido. | Las dos versiones se auditaron con Lanza Proof en las mismas condiciones. La diferencia de TBT no fue concluyente y así quedó escrito. |

### Stack y por qué

| Tecnología | Razón |
|---|---|
| Next.js 16 + React 19 | Rutas bilingües, páginas estáticas con caché de CDN y API en el mismo proyecto. |
| CSS Modules y tokens propios | Sin librerías de UI ni de animación: control visual y menos JavaScript. |
| Zod 4 | Validación estricta de lo que llega a la API. |
| Vitest + Playwright con axe | Pruebas de reglas, formularios, teclado, CSP y desborde a 320 px en cinco navegadores o tamaños. |

### Cómo se probó

Pruebas unitarias del motor de reglas y de la API, y pruebas de extremo a extremo con axe en Chromium, Firefox, WebKit, tableta y un iPhone emulado. En producción se revisaron 19 rutas, las redirecciones y la consola. No hubo pruebas en teléfonos reales.

### Resultados

| Cifra | Qué es | Fuente y condición |
|---|---|---|
| 265 | Pruebas e2e en verde | Playwright y axe, 5 navegadores o tamaños, local, 10 de diciembre de 2026 |
| 99 | Lighthouse móvil | Producción, mediana de 5 corridas, 10 de diciembre de 2026 |
| 1.20 s | LCP móvil | Producción, misma corrida (CLS 0) |
| 342 KB | Peso del inicio | Build local. El sitio anterior pesaba 401 KB |

### Capturas

| Archivo | Qué muestra |
|---|---|
| `public/projects/lanza/inicio.webp` (1440×900, captura) | El sitio publicado, capturado el 10 de diciembre de 2026. La foto de fondo es ilustrativa y el sitio lo declara. Es la imagen principal. |
| `public/projects/lanza/diagnostico.webp` (1440×900, captura) | Diagnóstico: modo rápido de 5 preguntas o completo de 13 pasos. |
| `public/projects/lanza/en-movil.webp` (780×1688, captura de teléfono) | La versión en inglés vive en `/en` con sus propias rutas. |
| `public/projects/lanza/diagnostico-movil.webp` (780×1688, captura de teléfono) | El diagnóstico en un celular de 390 px de ancho. |
| `public/projects/lanza/antes-despues.webp` (2880×970, captura) | Antes y después del primer pantallazo, mismo tamaño de ventana. |

No se usó una ilustración de IA en este caso: el propio sitio publicado cumple esa función con material real.

### Límites

- No guarda solicitudes: producción no tiene base de datos conectada y `/api/leads` responde 503.
- El panel de administración existe y está probado en local, pero está deshabilitado en producción.
- El aviso de privacidad es un borrador.
- Sin pruebas en iPhone, Android ni Safari reales.

### Enlaces

Sitio en producción: https://www.lanzaiacuu.com/. El repositorio es privado.

## 4. Los otros cinco proyectos

Estos proyectos tienen su propia vista con diseño propio. Su ficha común usa `caseNotes`: estado, decisiones, evidencia y límites. El estado real manda sobre cualquier otra cosa.

### Eclipse Rojo

- Estado: publicado y premiado. Se juega en el navegador. 1er lugar en la sede local de NASA Space Apps 2026; la etapa global no tiene resultado todavía.
- Tipo: hackatón, en equipo. Código: repositorio público del equipo.
- Enlaces: juego en GitHub Pages, repositorio y la publicación del premio en Instagram.
- Decisiones: límites reales de una misión (masa, potencia, costo y espacios obligan a elegir) y rojo para actuar, cian para leer (el HUD se lee en medio de la tormenta).
- Evidencia: build WebGL publicada, publicación del premio y constancia oficial en la sección de constancias.
- Límite: la versión publicada es la del concurso; su último cambio es del 16 de noviembre de 2026.

### Gym Zong

- Estado: en desarrollo. Probada en emulador, con flujos automatizados de Maestro. Todavía no está en tienda ni probada en un teléfono real.
- Tipo: producto propio. Código: repositorio privado y vitrina pública.
- Enlaces: la vitrina pública con capturas.
- Decisiones: primero sin conexión (los datos viven en el teléfono con SQLite) y rachas con congelaciones (guardan la constancia sin castigar el descanso).
- Evidencia: flujos de Maestro que pasan en emulador, kit de marca propio y vitrina con capturas.
- Límites: el catálogo de ejercicios depende de ApiGym, que hoy está fuera de línea. Sin pruebas en un teléfono real.

### iMoney

- Estado: demo pública. La demo web está en línea con datos de ejemplo. La app móvil es un proyecto escolar del equipo.
- Tipo: proyecto escolar, en equipo. Código: repositorio privado.
- Enlaces: solo la demo web en Vercel.
- Decisión: la IA propone, la persona decide. Leer un ticket con IA se equivoca a veces, y nada se guarda hasta que la persona revisa y confirma.
- Evidencia: demo web pública y capturas pantalla por pantalla.
- Límite: la demo usa datos de ejemplo; no es una app publicada en tienda.

### ApiGym

- Estado: API fuera de línea. El servidor en Railway dejó de responder en diciembre de 2026. El repositorio sigue público.
- Tipo: proyecto de equipo. Código: repositorio público del equipo.
- Enlaces: solo el repositorio. El enlace en vivo se quitó porque responde 404.
- Decisiones: tres cuadros en bucle (un SVG de tres cuadros explica el movimiento mejor que una foto y pesa poco) y lectura sin llave (los GET no piden API key).
- Evidencia: repositorio público con el catálogo de 1,257 ejercicios y capturas del sitio de cuando estaba en línea.
- Límite: la API pública no responde hoy; no hay enlace en vivo hasta que vuelva.

### CATSTORE

- Estado: muestra sin servidor en https://catstore-puce.vercel.app. Railway dejó de responder; cuentas, carrito y pedidos están en el código (PHP y MySQL), no en la muestra.
- Tipo: proyecto escolar. Código: repositorio público.
- Enlaces: muestra en línea y repositorio.
- Decisión: el carrito persiste. Se guarda con la cuenta: quien vuelve a iniciar sesión lo encuentra como lo dejó.
- Evidencia: muestra en línea y repositorio con el código en PHP.
- Límite: es una entrega escolar; sirve para demostrar cuentas, carrito y pedidos, no para vender.

## 5. Criterio de orden

El orden del arreglo `projects` (`src/content/projects.ts`) es el del carrusel, el índice y el botón "Siguiente proyecto". El índice lo rotula "Ordenados por relevancia".

1. Primero los tres con caso de estudio completo: ARDANG, Lanza Proof y Lanza. Son los que tienen pruebas con cifras, condiciones de medida y límites por escrito.
2. Después los que se pueden abrir y comprobar en línea o con evidencia pública: Eclipse Rojo (con premio comprobable), Gym Zong (en desarrollo), iMoney (demo), ApiGym (repositorio público, API caída) y CATSTORE (proyecto escolar).
3. El estado se dice con una etiqueta de texto y un punto de color. El texto siempre está; el color solo acompaña.

## 6. Qué no se incluyó y por qué

Se revisaron los demás proyectos del autor al 10 de diciembre de 2026 y se dejaron fuera. Las razones, agrupadas:

| Motivo | Alcance |
|---|---|
| Sin código ni producto, solo investigación o maqueta | Un proyecto de investigación sin repositorio y una propuesta web en HTML estático |
| Cancelado o archivado | Un experimento de escritorio cancelado por el autor |
| Candidata sin publicar, o en desarrollo temprano | Una herramienta de migración, una personalización de un reproductor de música y una plataforma de migración a Linux (landing con lista de espera) |
| Demo o prueba con funciones simuladas | Un capturador de facturas cuyo timbrado es simulado y sin validez fiscal |
| Repositorio privado o ajeno, sin lanzamiento | Proyectos de colaboración de otras personas, sin versión publicada |
| MVP de hackatón pausado | Un planeador de comidas, sin trabajo posterior ni resultado documentado |
| Sin revisión completa todavía | Un proyecto de equipo en desarrollo que no se verificó a tiempo |
| No es del autor | Un clon de referencia de terceros |

Criterio general: un proyecto entra si se puede decir su estado real con evidencia y sin inflarlo. Si no hay nada que comprobar, o el estado exigiría una salvedad más larga que la propia ficha, se queda fuera. Los repositorios privados ajenos no se muestran. Los proyectos con funciones simuladas o sin lanzamiento no se presentan como terminados.

Notas sobre los que sí entraron:

- ARDANG se presenta como "en desarrollo", no como publicado: la versión 2.0 está cerrada como candidata, sin instalador público.
- Lanza Proof es una herramienta interna; se muestra porque auditó trabajo real, pero no se enlaza un repositorio privado.
- ApiGym conserva su ficha con el enlace en vivo retirado y su estado "API fuera de línea".
- Eclipse Rojo se presenta como "1er lugar local", no como ganador global.
