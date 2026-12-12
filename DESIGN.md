# Diseño del portafolio

Corte: 10 de diciembre de 2026. Rama `renovacion-integral`. Sitio publicado desde `main` en ariot117.vercel.app.

Este documento describe el sistema visual tal como está en el código. Los valores salen de `src/styles/tokens.css`, `src/styles/global.css` y los módulos CSS de cada componente. El movimiento tiene su propio documento: `MOTION_DESIGN.md`. Los casos de estudio están en `PROJECT_CASE_STUDIES.md`.

Stack: Vite 8, React 19, TypeScript, `motion/react`, `react-router` 8, CSS Modules. Textos en `src/i18n/es.ts` y `src/i18n/en.ts` (inglés bajo `/en`).

## 1. Qué se conservó y por qué

La renovación es una evolución, no un rediseño. Se conservó lo que ya identificaba al sitio y lo que ya funcionaba:

| Se conservó | Por qué |
|---|---|
| Papel cálido `#f8f6f1` y tinta `#16150f` | Es el rasgo más reconocible del sitio. Da 16.93:1 de contraste y evita el blanco y el negro puros. |
| Un solo acento, ultramar `#2a479a` | Un acento único mantiene la jerarquía clara. Sobre el papel da 7.88:1. Cada proyecto aporta su color solo dentro de su vista. |
| Geist Variable y Geist Mono | Ya estaban optimizadas y cargadas en subconjunto latino. La mono sirve para anotaciones, que el lenguaje nuevo necesita. |
| Intro de ARIOT117 con decodificación y vuelo de la marca a la Nav (`layoutId="brand"`) | Es la firma del sitio. Se rehizo por dentro, pero la idea es la misma. |
| Carrusel de carpetas tipo macOS con portada de marca por proyecto | Es la forma de presentar proyectos que ya tenía el sitio. Ahora son 9 carpetas. |
| `ScrollScene` y `Build`: los elementos se arman al entrar | Es el ritmo de lectura del sitio. Ahora se arman en la franja inferior del visor y ya no se borran al salir. |

## 2. Dirección "Plano de taller"

La dirección nueva toma el lenguaje de una hoja de dibujo técnico y lo pone sobre la misma identidad. Elementos del lenguaje:

- Marcas de registro (esquinas en L y cruces con círculo).
- Líneas de cota con terminales.
- Cajetín (el bloque de título de una hoja técnica).
- Anotaciones en Geist Mono, con numeración `01`, `02`.

Conecta con el tema de evidencia de ARDANG (fichas con ruta, líneas y huella), Lanza Proof (informes con manifiesto SHA-256) y Lanza (auditoría del sitio): una hoja técnica es un documento que se puede comprobar.

Dónde aparece, comprobado en el código:

| Lugar | Qué se ve | Archivo |
|---|---|---|
| Intro | Cuatro marcas de registro en las esquinas, rótulos mono (`ARIOT117 · HOJA 01`, coordenadas), guías horizontales, línea de cota bajo la palabra con la anotación `8 caracteres · Geist 600` y un cajetín de cuatro filas numeradas. | `src/components/Intro/index.tsx`, `Intro.module.css` |
| Método | Una línea de plano vertical (móvil) u horizontal (escritorio) con pasos numerados `01` a `05` en mono. | `src/components/Method/` |
| Caso de estudio | El cajetín: celdas Estado, Tipo, Año y Código con una línea de detalle. | `src/components/case/CaseSheet.tsx` |
| Galería de Lanza Proof | Marcas de registro (cruces) en las cuatro esquinas de cada marco. | `src/components/case/Gallery.tsx` (prop `marks`) |
| Diagrama de arquitectura | Capas de nodos unidas por conectores con punta de flecha. | `src/components/case/ArchitectureDiagram.tsx` |
| Índice de proyectos | Lista numerada con estado, tipo y año. | `src/components/ProjectIndex/` |

## 3. Tokens

Todos viven en `src/styles/tokens.css`. Los valores de abajo son los reales.

### Color

| Token | Valor | Uso |
|---|---|---|
| `--color-bg` | `#f8f6f1` | Fondo (papel) |
| `--color-surface` | `#fdfcf9` | Superficies elevadas |
| `--color-surface-sunken` | `#f0ede6` | Superficies hundidas |
| `--color-line` | `#e3dfd5` | Línea suave |
| `--color-line-strong` | `#cfcabd` | Línea marcada |
| `--color-ink` | `#16150f` | Tinta |
| `--color-ink-2` | `#4f4c44` | Texto secundario |
| `--color-ink-3` | `#6f6b62` | Texto terciario (4.92:1 sobre el papel) |
| `--color-accent` | `#2a479a` | Acento único |
| `--color-accent-hover` | `#213a82` | Acento en hover |
| `--color-accent-ink` | `#fdfcf9` | Texto sobre el acento (8.3:1) |
| `--color-accent-soft` | `#e6eaf6` | Fondo suave del acento |
| `--color-selection` | `#d6dcf0` | Selección de texto |

El color de foco es el acento (`--color-focus`).

### Tipografía

- Familias: `--font-sans` (Geist Variable, con respaldo del sistema) y `--font-mono` (Geist Mono Variable).
- Escala fluida con `clamp()`, de 320 px a 1440 px:

| Token | Mínimo | Máximo |
|---|---|---|
| `--text-xs` | 0.75rem | 0.8125rem |
| `--text-sm` | 0.8125rem | 0.9rem |
| `--text-base` | 1rem | 1.0625rem |
| `--text-lg` | 1.125rem | 1.3125rem |
| `--text-xl` | 1.375rem | 1.75rem |
| `--text-2xl` | 1.75rem | 2.5rem |
| `--text-3xl` | 2.25rem | 3.75rem |
| `--text-display` | 2.75rem | 6rem |

- Interlineado: `--leading-tight` 1.04, `--leading-snug` 1.2, `--leading-body` 1.6.
- Tracking: `--tracking-display` -0.035em, `--tracking-heading` -0.02em, `--tracking-wide` 0.04em.
- Medida de línea: `--measure` 68ch.
- Pesos: 400, 500 y 600.

### Espaciado

Base de 4 px con saltos amplios.

| Token | Valor |
|---|---|
| `--space-1` a `--space-4` | 0.25, 0.5, 0.75 y 1 rem |
| `--space-5` a `--space-7` | 1.5, 2 y 3 rem |
| `--space-8` a `--space-10` | 4.5, 7 y 10 rem |
| `--space-section` | `clamp(4.5rem, 4rem + 8vw, 10rem)` |
| `--gutter` | `clamp(1.25rem, 0.8rem + 2.2vw, 3rem)` |
| `--content-max` | 76rem |

### Radios y sombras

| Token | Valor |
|---|---|
| `--radius-sm` | 0.5rem |
| `--radius-md` | 0.875rem |
| `--radius-lg` | 1.5rem |
| `--radius-xl` | 2rem |
| `--radius-full` | 999px |

Hay tres sombras (`--shadow-sm`, `--shadow-md`, `--shadow-lg`), teñidas con la tinta (`rgb(22 21 15 / ...)`), con offset vertical y desenfoque. Ninguna es de color.

### Capas

`--z-nav` 20, `--z-overlay` 40, `--z-intro` 100, `--z-view` 120 (la vista de proyecto queda por encima de la Nav).

Las curvas y duraciones de movimiento también son tokens. Están en `MOTION_DESIGN.md`.

## 4. Estructura de la home

El orden sale de `src/App.tsx` (`Hero`, `FolderGrid`, `Profile`, `Method`, `Certificates`, `Contact`, más `Footer`). Cada sección responde una pregunta que se hace un reclutador.

| # | Sección | Id | Pregunta que responde |
|---|---|---|---|
| 1 | Hero | `inicio` | ¿Quién es y qué hace? Nombre, rol, ubicación, una línea sobre su trabajo, el premio local de NASA Space Apps 2026, los dos proyectos en los que trabaja ahora (ARDANG 2.0 y Lanza Proof) y dos botones: ver proyectos o contactar. |
| 2 | Proyectos | `proyectos` | ¿Qué ha construido y en qué estado real está cada cosa? Carrusel de 9 carpetas, controles, chips de acceso directo e índice con estado, tipo y año. |
| 3 | Perfil | `perfil` | ¿Qué sabe hacer y dónde se ve? Cada competencia lleva una línea de evidencia y enlaces a los proyectos que la demuestran. |
| 4 | Método | `metodo` | ¿Cómo trabaja y cómo controla la calidad? Cinco pasos: leer antes de tocar, una rama por fase, pruebas que intentan romperlo, auditoría independiente y entrega con evidencia. |
| 5 | Constancias | `constancias` | ¿Hay validación externa? Carpetas de constancias de hackatones, cada una con su diálogo. |
| 6 | Contacto | `contacto` | ¿Cómo se le escribe? LinkedIn, GitHub y WhatsApp. El correo solo se muestra si hay uno configurado. |
| 7 | Footer | | Créditos y el botón para ver la intro otra vez. |

El perfil no usa barras de habilidades. Cada fila lleva una afirmación comprobable y enlaces a los casos.

La Nav marca la sección activa con `aria-current="location"`. Usa un observador de intersección con la línea media del visor (`rootMargin: -50% 0px -50% 0px`).

## 5. Sistema de carpetas y portadas

Hay 9 proyectos en `src/content/projects.ts`. El orden del arreglo es el orden del carrusel, del índice y del botón "Siguiente proyecto". El índice lo rotula "Ordenados por relevancia".

| # | Proyecto | Acento | Estado en el sitio | Evidencia |
|---|---|---|---|---|
| 1 | ARDANG | `#D9A441` | En desarrollo, v2.0 | Caso de estudio completo, capturas con bóveda ficticia |
| 2 | Lanza Proof | `#3F4A12` (con `#C4F24A`) | Herramienta interna, v0.1 | Caso de estudio completo, informe real |
| 3 | Lanza | `#C4F24A` | En producción | Caso de estudio completo, sitio publicado |
| 4 | Mi Linux | `#D3D5FD` (con `#8B8FE0`) | Vista previa; Migration en RC privada | Caso de estudio completo, capturas reales con datos sintéticos, plataforma de Christian Estrada |
| 5 | Eclipse Rojo | `#C1440E` | Publicado, premiado | Juego en línea, publicación del premio, constancia |
| 6 | Gym Zong | `#3DD9B8` | En desarrollo | Vitrina pública, flujos Maestro en emulador |
| 7 | iMoney | `#FF8A3D` | Demo pública | Demo en Vercel, capturas |
| 8 | ApiGym | `#3DD9B8` | API fuera de línea | Repositorio público, catálogo de 1,257 ejercicios |
| 9 | CATSTORE | `#C98A4B` | Proyecto escolar en línea | Sitio y repositorio públicos |

Criterio: primero los tres que tienen caso de estudio completo, porque son los que tienen más evidencia verificable (pruebas, cifras con su condición de medida, límites por escrito). Después, los que se pueden abrir en línea, ordenados por lo que hay para comprobar. El estado de cada uno se dice con palabras y con un punto de color; el color solo acompaña (`StatusLabel` en `src/components/ProjectIndex/index.tsx`).

Cada carpeta (`src/components/Folder/`) tiene un dibujo en una base de 360 por 270 con la unidad `--u` (un píxel de esa base). Todo escala sin JavaScript. La solapa se abre con la variable `--k` (de 0 a 1) en hover, en foco por teclado o con `[data-lift]`. La portada de cada proyecto es un componente propio en `cover.tsx` con sus estilos en `covers.module.css`. Las fuentes de las portadas se cargan con `styles/fonts/covers.css`.

El enlace de ApiGym a su API en Railway se quitó porque responde 404. Solo se enlaza el repositorio.

## 6. Plantilla de caso de estudio

Los cuatro casos nuevos usan una plantilla de 14 partes. El texto está en `src/content/cases.ts` (`caseStudies`), en español e inglés. Los cinco proyectos anteriores usan `caseNotes`, una versión corta con estado, decisiones, evidencia y límites.

El componente `CaseFlow` (`src/components/case/CaseFlow.tsx`) arma el cuerpo en este orden. `CaseLayout` pone encima `ProjectBasics` y debajo `ProjectClosing`.

| # | Parte | Componente | Campo en `cases.ts` |
|---|---|---|---|
| 1 | Problema | `ProblemGoal` | `problem` |
| 2 | Objetivo | `ProblemGoal` | `goal` |
| 3 | Participación | `ProblemGoal` (bloque "Mi participación") | `participation` |
| 4 | Decisiones | `Decisions` | `decisions` |
| 5 | Arquitectura | `ArchitectureDiagram` | `architecture` |
| 6 | Desafíos | `Challenges` | `challenges[].challenge` |
| 7 | Solución | `Challenges` | `challenges[].solution` |
| 8 | Stack con justificación | `StackWhy` | `stack` |
| 9 | Pruebas | `Facts` (bloque "Cómo se probó") | `testing` |
| 10 | Resultados verificables | `Facts` | `facts` (valor, etiqueta y fuente con condición de medida) |
| 11 | Capturas | `HeroMedia` y `Gallery` | `media` |
| 12 | Límites | `Limitations` | `limitations` |
| 13 | Estado | `CaseSheet` (el cajetín) | `status`, `type`, `year`, `code` |
| 14 | Enlaces | `ProjectLinks` en `ProjectBasics` y `ProjectClosing` | `links` en `projects.ts` |

La parte 13 va arriba, en el cajetín, antes del problema. Así el lector sabe en qué estado está el proyecto antes de leer nada más. La parte 14 se repite al final, junto a la tarjeta del proyecto siguiente.

Cada cifra de la parte 10 lleva su fuente y su condición de medida. Ejemplo: "518 ms, búsqueda semántica p95, 5,000 notas sintéticas, mi computadora; la meta era 300 ms y no se cumplió". Una cifra sin esa condición no entra.

Cada sección usa `Section` (`shared.tsx`): un `h2`, un ancla `caso-*` y construcción por scroll al entrar (nada se borra al salir).

## 7. Tono de cada caso

Los colores están en `src/components/layouts/CaseLayout.module.css`, con variables `--c-*` que consumen los componentes de `case/`. Los contrastes se calcularon con la fórmula WCAG 2.x de luminancia relativa.

### ARDANG: grafito y ocre

La idea es una sala de lectura de noche. Fondo grafito, tinta hueso, ocre para citas y núcleo, verdigris de apoyo. La mono es IBM Plex Mono (pesos 400 y 500), que se descarga solo con este caso (`ardangFonts.ts`). Esquinas de radio 4 px.

| Par | Colores | Contraste |
|---|---|---|
| Tinta sobre fondo | `#ece6da` sobre `#16151a` | 14.61:1 |
| Tinta secundaria sobre fondo | `#a39e94` sobre `#16151a` | 6.81:1 |
| Tinta secundaria sobre panel | `#a39e94` sobre `#1e1d23` | 6.27:1 |
| Ocre sobre fondo | `#d9a441` sobre `#16151a` | 8.07:1 |
| Ocre sobre panel | `#d9a441` sobre `#1e1d23` | 7.44:1 |
| Verdigris sobre fondo | `#5fa79a` sobre `#16151a` | 6.47:1 |

### Lanza Proof: papel y lima

La idea es una hoja de pruebas. Usa el papel y la tinta del portafolio. El lima `#c4f24a` solo aparece como trazo de marcatextos detrás del texto (`--c-hl`), nunca como color de texto. El acento del texto y de los nodos es un verde oliva oscuro, `#3f4a12`. Esquinas de radio 2 px y marcas de registro en la galería.

| Par | Colores | Contraste |
|---|---|---|
| Acento sobre papel | `#3f4a12` sobre `#f8f6f1` | 8.84:1 |
| Acento sobre superficie | `#3f4a12` sobre `#fdfcf9` | 9.31:1 |
| Tinta sobre el marcatextos | `#16150f` sobre `#c4f24a` | 14.06:1 |
| Lima sobre papel | `#c4f24a` sobre `#f8f6f1` | 1.20:1 (no se usa como texto) |

El último dato es la razón de la regla: el lima no se distingue del papel como letra o línea fina, así que solo sirve como fondo bajo tinta.

### Lanza: casi negro y lima

La idea es un taller de noche. Fondo `#0a0a0b`, panel `#141416`, tinta `#f2f2ee`, lima `#c4f24a` para el subrayado del título y el botón principal. Esquinas de radio 6 px. El botón principal lleva texto casi negro sobre fondo lima.

| Par | Colores | Contraste |
|---|---|---|
| Tinta sobre fondo | `#f2f2ee` sobre `#0a0a0b` | 17.63:1 |
| Tinta secundaria sobre fondo | `#b6b6af` sobre `#0a0a0b` | 9.71:1 |
| Tinta terciaria sobre fondo | `#9d9d96` sobre `#0a0a0b` | 7.25:1 |
| Tinta terciaria sobre panel | `#9d9d96` sobre `#141416` | 6.74:1 |
| Lima sobre fondo | `#c4f24a` sobre `#0a0a0b` | 15.22:1 |
| Lima sobre panel | `#c4f24a` sobre `#141416` | 14.15:1 |
| Texto del botón sobre lima | `#0a0a0b` sobre `#c4f24a` | 15.22:1 |
| Azul de apoyo ("demo") sobre fondo | `#7f9bf0` sobre `#0a0a0b` | 7.40:1 |

### Mi Linux: oscuro y lavanda

La idea es la identidad de Mi Linux, tomada de su kit de marca (`tokens.css` del kit): fondo `#0b0b0d`, panel `#111114`, tinta `#f5f5f7`, tinta secundaria `#929aab` y lavanda `#d3d5fd` para el botón principal y los acentos. Esquinas de 6 px. No se usan sus tipografías (el permiso no las cubre): el caso usa las del portafolio. Los colores de Lin (cian `#22d3ee` y naranja `#f97316`) viven solo dentro de su dibujo y nunca en botones ni bordes. Lin solo aparece en este caso: tarjeta con Lin grande (9 rem en escritorio, 7 rem en móvil), botón «Saludar a Lin» que rota cuatro reacciones y frases, y «Pausar a Lin». La home ya no lo muestra.

| Par | Colores | Contraste |
|---|---|---|
| Tinta sobre fondo | `#f5f5f7` sobre `#0b0b0d` | 18.06:1 |
| Tinta secundaria sobre fondo | `#929aab` sobre `#0b0b0d` | 6.96:1 |
| Tinta secundaria sobre panel | `#929aab` sobre `#111114` | 6.67:1 |
| Lavanda sobre fondo | `#d3d5fd` sobre `#0b0b0d` | 13.77:1 |
| Lavanda 2 sobre fondo | `#8b8fe0` sobre `#0b0b0d` | 6.65:1 |
| Texto del botón sobre lavanda | `#0b0b0d` sobre `#d3d5fd` | 13.77:1 |

La línea `#34343e` es decorativa, no lleva texto. `DARK_SLUGS` incluye `milinux`.

Todos los pares de texto de los tres primeros casos superan 4.5:1. Estas cifras son un cálculo sobre los valores del CSS, no una auditoría del sitio completo.

La vista de proyecto sabe qué fondos son oscuros: `DARK_SLUGS` en `ProjectView/index.tsx` (`eclipse-rojo`, `apigym`, `imoney`, `ardang`, `lanza`) cambia la barra superior y el botón Volver para que tomen el fondo y la tinta del layout.

## 8. Reglas de imágenes

1. Las capturas salen de productos reales o de su demo con datos ficticios. ARDANG usa una bóveda ficticia de jardinería. Lanza se capturó del sitio publicado.
2. Las ilustraciones generadas con IA solo dan ambiente. Siempre llevan el rótulo "Ilustración generada con IA" sobre la imagen (el tipo `illustration` de `CaseMedia` lo fuerza en `Gallery`) y el pie dice "Imagen ilustrativa generada con IA. No es una captura del producto."
3. Nunca se usa una imagen de IA como foto de la persona, de un cliente, de una oficina ni de un producto.
4. Hay dos ilustraciones usadas (ARDANG y Lanza Proof). Una tercera, para Lanza, se generó y no se usó, porque el sitio publicado ya cumple esa función con material real.
5. Las imágenes se sirven con `Picture`: AVIF y WebP responsivos, generados por `npm run images` (`scripts/optimize-images.mjs`) a `src/content/imageVariants.json`.
6. Cada imagen lleva texto alternativo y pie propios en los dos idiomas. Las capturas se amplían en un `<dialog>` nativo.

El detalle de archivos, modelo y créditos está en `ASSET_INVENTORY.md`.

## 9. Qué se evitó a propósito

| Se evitó | Cómo se ve en el sitio |
|---|---|
| Tarjetas en exceso | Las secciones usan filas, reglas y espacio. Las tarjetas se reservan para objetos con identidad propia: carpetas y constancias. |
| Glassmorfismo como estilo | Ninguna superficie de contenido es de vidrio. El desenfoque (`backdrop-filter`) aparece solo en el velo del fondo de los diálogos, en la barra superior y el botón Volver de la vista de proyecto, y en las carpetas (proyectos y constancias), que son un objeto de vidrio heredado de la identidad original. |
| Neón y brillos | Un acento sobrio. Los colores vivos (lima, ocre, naranja) viven solo dentro de la vista de su proyecto. |
| Partículas y fondos animados | No hay canvas, WebGL ni video de fondo. Ver `MOTION_DESIGN.md`. |
| Fondos de código | Ningún bloque de código decorativo detrás del texto. |
| Secuestro del scroll | El scroll nunca se bloquea ni se redirige. La intro escucha la rueda solo para saltarse, con listener pasivo. |
| Secuestro del cursor | No hay cursor personalizado. El único cambio es `grab` y `grabbing` sobre el carrusel, que se arrastra. |
| Barras de habilidades | El perfil lista competencias con una línea de evidencia y enlaces a los casos. No hay porcentajes. |
| Métricas inventadas | Cada cifra lleva su fuente y su condición de medida, o no se muestra. |
| Capturas de producto inventadas | Ver reglas de imágenes. |
