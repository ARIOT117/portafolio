# Revisión final: renovación del portafolio ARIOT117

Documento para que Diego y ChatGPT revisen la candidata antes de publicarla. Dice qué se hizo, cómo se comprobó, qué decidí por mi cuenta, qué no se hizo y qué le toca decidir a Diego.

Nada de esto está publicado. La rama `renovacion-integral` existe solo en local: no hubo push, ni deploy, ni cambios en Vercel o DNS.

## La candidata

| | |
|---|---|
| Rama | `renovacion-integral`, sale de `main` en `aab0f59` (lo que hoy está en producción) |
| Código auditado | `a43963b` |
| Código candidato | `4d6aa6e`: `a43963b` más las cifras de la auditoría en la sección Método |
| Commits después de `4d6aa6e` | Solo documentación (README, reportes, este archivo) |
| Commit exacto empaquetado | En `COMMIT.txt` dentro del zip |
| Tamaño del cambio | 16 commits, 167 archivos, unas 6,250 líneas agregadas |
| Verificación | `tsc` sin errores, 67 de 67 pruebas, build correcto |

Una aclaración sobre el historial: reescribí los commits de esta rama con `git filter-branch` para quitar una línea de `ASSET_INVENTORY.md` que traía el plan de ElevenLabs de Diego, su saldo de créditos y un identificador de flujo. El código final quedó idéntico (mismo árbol de git) y solo cambiaron los hashes. Por eso `a43963b` es el mismo código que en mis notas se llamaba `72e10fa`. El historial viejo solo sobrevive en el reflog local.

## Qué se pidió y qué se entregó

### Evolución sin rediseño

Se conservaron el papel `#f8f6f1`, la tinta `#16150f`, el acento ultramar `#2a479a`, Geist y Geist Mono, la intro ARIOT117, las carpetas y el carrusel. Encima va una dirección que llamé "plano de taller": marcas de registro, líneas de cota, un cajetín de datos y anotaciones en mono. Sale de cómo se ve un plano técnico y no agrega colores. No hay glassmorphism, neón, partículas, fondos de código ni secuestro del scroll o del cursor. El detalle está en `DESIGN.md`.

### Intro

- Dura 6.35 s en modo completo y 1.64 s en el modo corto, que se activa en equipos con pocos núcleos o poca memoria.
- Solo sale en la primera visita de la sesión. Se salta con el botón, con Escape o Enter, con la rueda o con un toque.
- No bloquea: el hero ya está pintado debajo y la intro se levanta encima.
- Con movimiento reducido no aparece. No tiene audio.
- El pie de página tiene "Ver la intro otra vez".

Tiempos y fases en `MOTION_DESIGN.md`.

### Secciones

- **Hero:** el mismo, con el premio de NASA Space Apps como enlace.
- **Proyectos:** ocho carpetas con portada propia, carrusel e índice escaneable "Ordenados por relevancia".
- **Perfil:** competencias que enlazan al proyecto que las demuestra. No hay barras de habilidad.
- **Método:** cinco pasos y el bloque "Este portafolio, revisado con Lanza Proof" con las cifras reales de la auditoría.
- **Constancias** y **Contacto:** sin cambios de fondo.

### Casos de estudio

ARDANG, Lanza Proof y Lanza tienen caso completo con los 14 puntos pedidos:

1. Problema.
2. Objetivo.
3. Participación.
4. Decisiones.
5. Arquitectura.
6. Desafíos.
7. Solución.
8. Stack justificado.
9. Pruebas.
10. Resultados con fuente.
11. Capturas.
12. Límites.
13. Estado.
14. Enlaces.

Cada cifra viene de los repositorios o de corridas reales, leídos en modo solo lectura. `PROJECT_CASE_STUDIES.md` dice de dónde sale cada dato. Los otros cinco proyectos conservan su vista y ganaron una ficha corta al final.

### Imágenes generadas

Generé tres imágenes de ambiente con ElevenLabs. Costaron 285 créditos del saldo que Diego ya tenía, sin comprar créditos ni cambiar el plan. Se usan dos, una en ARDANG y otra en Lanza Proof. En las dos, la imagen lleva una insignia y el pie dice "Imagen ilustrativa generada con IA. No es una captura del producto." La de Lanza se descartó porque el sitio real ya cumple esa función. Prompts y licencia en `ASSET_INVENTORY.md`.

### Idiomas y SEO

El inglés vive en `/en` y la ruta se conserva al cambiar de idioma. Cada una de las 18 rutas tiene su HTML con:

- título y descripción;
- canonical;
- hreflang `es`, `en` y `x-default`;
- Open Graph.

También se agregaron `sitemap.xml` con alternativas por idioma, un `robots.txt` real y JSON-LD de tipo Person en la home. En producción, `robots.txt` y `sitemap.xml` respondían 200 solo porque Vercel devolvía la página de la app.

## Cómo se comprobó

### Lanza Proof, antes y después

Comparé el build de `main` contra el de la candidata, en la misma máquina y con el mismo comando. Cada valor es la mediana de 5 corridas de Lighthouse. Detalle en `PERFORMANCE_REPORT.md`.

| | Antes (`45564a`) | Después (`5e0857`) |
|---|---|---|
| Rendimiento móvil | 79 | 91 |
| LCP móvil | 3,893 ms | 1,851 ms |
| TBT móvil | 349 ms | 331 ms |
| Accesibilidad | 100 | 100 |
| SEO | 91 | 100 |
| Rendimiento escritorio | 100 | 100 |
| LCP escritorio | 746 ms | 206 ms |
| Incidencias | 24 (12 medias) | 10 (1 media) |

Hubo dos auditorías intermedias. La `3af740` encontró que el cajetín de la intro quedaba a medio desvanecer cuando Lighthouse medía, y la accesibilidad bajó a 96. Lo cambié a un barrido con `clip-path` para que el texto nunca esté a medio contraste. En la final, las 5 corridas dieron 100.

### QA

Detalle en `QA_REPORT.md`.

| Prueba | Resultado |
|---|---|
| Matriz: Chromium, Firefox y WebKit a 390, 768 y 1440 px, 6 rutas | 54 de 54, sin errores de página ni de consola, sin desbordes, un h1 |
| axe con WCAG 2.2 AA en las 18 rutas a 1440 y 390 | 36 de 36 sin violaciones |
| Teclado en los 3 navegadores | 33 de 33: skip link, foco visible, trampa de foco en el diálogo, Escape |
| Intro | Salto, no repetición, repetir, movimiento reducido, sin audio |
| Idioma y metadatos | 108 de 108 pasos y 18 de 18 HTML completos |

Videos de la intro y de la navegación, en escritorio y en móvil, en el zip.

### Revisión de cuatro perspectivas

Un agente independiente revisó el sitio como directora creativa, como reclutador técnico, como ingeniero senior y como QA. Corregí lo que era seguro y no dependía de Diego:

- **Scroll:** el texto se desvanecía y se emborronaba al salir por arriba. Ahora los bloques solo se arman al entrar y se quedan nítidos.
- **Cifras de Lighthouse:** las de Lanza y Lanza Proof decían "la mejor corrida". Ahora citan medianas y dicen cuál auditoría es.
- **Perfil y Método:** tres frases afirmaban más de lo que muestran los casos y se ajustaron.
- **Escape:** en el visor de imágenes cerraba todo el proyecto. Ahora cierra solo el visor.
- **Menú móvil:** volvió "Constancias".
- **Textos menores:** el pie del carrusel en móvil, el botón de pausa, "mi equipo" cambiado a "mi computadora" y la etiqueta de la Nav en inglés.

## Decisiones que tomé sin preguntar

1. **El idioma sale de la URL, no del navegador.** Antes, quien tenía el navegador en inglés veía el sitio en inglés en `/`. Ahora `/` es español y `/en` es inglés, con un botón para cambiar. Así cada idioma tiene su URL indexable. Si Diego quiere detectar el idioma del navegador en la primera visita, se puede agregar sin perder las URL.
2. **HTML por ruta en el build, no SSR.** Un plugin de Vite escribe los 18 HTML al terminar el build. No hace falta servidor y Vercel lo sirve como estático.
3. **El scroll solo construye, ya no borra.** La revisión mostró que el borrado al salir dejaba media pantalla desvanecida y fallaba contraste.
4. **En móvil el menú muestra Proyectos, Constancias y Contacto.** Perfil y Método se alcanzan con el scroll. No caben cinco enlaces a 390 px sin achicarlos debajo del área táctil mínima.
5. **Un solo layout para los tres casos nuevos (`CaseLayout`).** Los cinco proyectos anteriores conservan su vista hecha a mano.
6. **Medianas, nunca la mejor corrida.** Se aplica en los casos y en el bloque de Método.
7. **No se usó la imagen generada para Lanza.**
8. **Se reescribió el historial de la rama** para sacar los datos de la cuenta de ElevenLabs (ver arriba).

## Lo que no se hizo y por qué

De la revisión de cuatro perspectivas quedaron abiertos:

- **Cajetín en el hero.** La revisión dice que el primer pantallazo casi no cambió y que el lenguaje "plano de taller" solo aparece en la intro y en los casos. Lo dejé así para no rediseñar el hero sin que Diego lo vea antes.
- **Chips debajo del carrusel.** Repiten los nombres que ya muestran el carrusel y el índice. Se pueden quitar, pero es una decisión de diseño.
- **Destello radial de la intro.** La revisión lo marca como el único "glow" de la identidad. Venía de la versión publicada y lo conservé.
- **Alineación de los títulos de sección con la cabecera dentro del caso.**
- **Deuda de código:**
  - `ScrollScene` crea un `ResizeObserver` por elemento.
  - Los textos de la interfaz viven en varios diccionarios sueltos.
  - `DARK_SLUGS` duplica un dato del proyecto.
  - No hay lint ni CI.

Además:

- **TBT móvil en 331 ms.** Es la única incidencia media que queda. `PERFORMANCE_REPORT.md` propone dos caminos y explica por qué no entraron.
- **Contraste en el carrusel.** Cuando la carpeta de Catstore queda atrás, el carrusel la atenúa y su "and" baja a 3.13:1. Es decorativo y pasajero, pero axe lo cuenta.
- **Pruebas que no se hicieron:**
  - Sin lector de pantalla y sin dispositivos reales.
  - WebKit es el de Playwright, no Safari.
  - axe solo corrió en Chromium.
  - El modo corto de la intro se simuló forzando 2 núcleos.
- **Producción sin medir.** La versión nueva solo se puede auditar en producción después de publicarla.

## Lo que tiene que decidir Diego

1. **Número de WhatsApp.** Su número personal aparece en Contacto. Ya estaba publicado en `main` y no lo toqué. Si prefiere no exponerlo, se puede dejar solo LinkedIn.
2. **Nombre del equipo "Gangbangers".** Aparece en la constancia del Innovathon, en español e inglés. Es el nombre real del equipo y de su organización en GitHub, pero un reclutador lo puede leer mal. ¿Se queda, se cambia por "mi equipo del Innovathon" o se quita?
3. **Qué busca.** El sitio no dice qué puesto busca, semestre, universidad ni disponibilidad. La revisión de reclutador lo marcó como lo más importante que falta. Necesito esos datos de Diego.
4. **Correo profesional y CV.** No hay ninguno de los dos. El componente de contacto ya muestra el botón de correo en cuanto haya una dirección.
5. **Pendientes de antes:**
   - Bio y repos fijados en GitHub.
   - Capturas nuevas de Gym Zong.
   - Resultado global de Space Apps.
6. **Publicar.** Si aprueba, los pasos están en `DEPLOYMENT.md`: fusionar `renovacion-integral` en `main` y Vercel publica solo. También explica cómo regresar a la versión anterior.

## Qué hay en el zip

| Carpeta | Contenido |
|---|---|
| `docs/` | Este archivo, README, DESIGN, MOTION_DESIGN, PROJECT_CASE_STUDIES, ASSET_INVENTORY, QA_REPORT, PERFORMANCE_REPORT, DEPLOYMENT |
| `antes/` | Capturas de la versión publicada a 390, 768 y 1440 px |
| `despues/` | Capturas, matriz de navegadores, accesibilidad, teclado, movimiento, comparación y videos |
| `proof/` | Corridas de Lanza Proof: `45564a` y `5e0857` completas; `f2d5ac`, `3af740` y la de producción `29b378` con resumen, incidencias e informe; comparación visual `45564a` contra `5e0857` |
| `assets/` | Capturas e imágenes de los tres casos nuevos |
| `qa-scripts/` | Scripts de Playwright con los que se hizo la QA |
| `fuente/` | El código de la candidata (`git archive`) |
| `COMMIT.txt` | Rama, commit exacto y verificación |

No incluye secretos, variables de entorno, prompts internos ni contenido de la bóveda de Diego. Los únicos datos personales son los que el sitio ya publica (LinkedIn, GitHub y el WhatsApp del punto 1).
