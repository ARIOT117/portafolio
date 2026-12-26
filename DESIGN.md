# Diseño del portafolio

Corte: 10 de diciembre de 2026. Rama `renovacion-integral`. Sitio publicado desde `main` en ariot117.vercel.app.

Este documento describe el sistema visual tal como está en el código. Los valores salen de `src/styles/tokens.css`, `src/styles/global.css` y los módulos CSS de cada componente. El movimiento tiene su propio documento: `MOTION_DESIGN.md`. Los casos de estudio están en `PROJECT_CASE_STUDIES.md`.

Stack: Vite 8, React 19, TypeScript, `motion/react`, `react-router` 8, CSS Modules. Textos en `src/i18n/es.ts` y `src/i18n/en.ts` (inglés bajo `/en`).

## 1. Dirección actual

Corte: 25 de diciembre de 2026. Fondo blanco neutro (`#fafafa`), tinta casi negra (`#0e0e10`), botones en tinta. El ultramar `#2a479a` queda para foco, enlaces, el grafiti del inicio y la firma de Contacto. El color lo ponen las miniaturas de los proyectos, sobre un escenario casi negro (`#0a0a0b`) en Proyectos.

Se conservan Geist, la intro de ARIOT117 (decodificación y vuelo de la marca a la Nav) y las vistas de proyecto con sus tonos propios. Se retiraron las carpetas, sus portadas y el lenguaje "plano de taller" de la home e intro.

Evitar: etiquetas en mayúsculas sobre títulos, numeración decorativa, degradados, brillos, texto que entra con desenfoque, puntos de estado y animaciones de aparición en cada bloque.

## 2. Márgenes

La Nav y la home usan el mismo margen lateral, `clamp(20px, 4.5vw, 64px)`, a todo el ancho (`global.css`). Las vistas de proyecto conservan `--content-max` y `--gutter`.

## 3. Tokens

Todos viven en `src/styles/tokens.css`. Los valores de abajo son los reales.

### Color

| Token | Valor | Uso |
|---|---|---|
| `--color-bg` | `#fafafa` | Fondo |
| `--color-surface` | `#ffffff` | Superficies elevadas |
| `--color-surface-sunken` | `#f1f1f2` | Superficies hundidas |
| `--color-line` | `#e4e4e7` | Línea suave |
| `--color-line-strong` | `#cbcbd0` | Línea marcada |
| `--color-ink` | `#0e0e10` | Tinta |
| `--color-ink-2` | `#4a4b50` | Texto secundario |
| `--color-ink-3` | `#66676d` | Texto terciario (4.92:1 sobre el papel) |
| `--color-accent` | `#2a479a` | Acento único |
| `--color-accent-hover` | `#213a82` | Acento en hover |
| `--color-accent-ink` | `#ffffff` | Texto sobre el acento (8.3:1) |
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

Orden en `src/App.tsx`: `Hero`, `Ring` (Proyectos), `Profile`, `Certificates`, `Method`, `Contact` y `Footer`.

| Sección | Id | Contenido |
|---|---|---|
| Hero | `inicio` | Nombre (5.5 rem como máximo), rol, premio de NASA Space Apps, dos botones y ubicación con disponibilidad |
| Proyectos | `proyectos` | Anillo 3D de 9 miniaturas, también en celular, pie del proyecto al frente y lista con nombre, tipo y estado |
| Quién soy | `perfil` | Presentación y cuatro competencias con evidencia y enlaces |
| Constancias | `constancias` | Una fila por evento; la constancia se asoma al apuntar o enfocar y abre su diálogo |
| Cómo trabajo | `metodo` | Tres líneas. La auditoría con Lanza Proof vive en el caso de Lanza Proof |
| Contacto | `contacto` | WhatsApp, LinkedIn y GitHub |

La Nav marca la sección activa con `aria-current="location"`.

## 5. Proyectos

El orden de `src/content/projects.ts` es el del anillo, la lista y "Siguiente proyecto". Cada pantalla es una miniatura tipo YouTube (gancho de 5 palabras o menos, un sujeto grande y la paleta del proyecto), en español e inglés. Se generan con `scripts/miniaturas/`; `src/components/Ring/Screen.tsx` elige por idioma.

## 6. Páginas de proyecto

ARDANG, Lanza y Lanza Proof comparten `CaseLayout`; su texto está en `caseStudies` (`src/content/cases.ts`). Mi Linux tiene landing propia. Eclipse Rojo, Gym Zong, ApiGym, iMoney y CATSTORE tienen su layout y cierran con `CaseNotes` (`caseNotes`): ficha, decisiones, evidencia y límites.

Orden de `CaseLayout`: portada (`CaseCover`: título, una frase, enlaces y el producto), ficha, resultados, problema y objetivo con «Mi participación», decisiones, galería, un `<details>` «Detalles técnicos» (arquitectura, desafíos y stack), límites, auditoría del portafolio (solo Lanza Proof) y siguiente proyecto.

| Caso | Portada |
|---|---|
| ARDANG | Texto a la izquierda y la captura completa de la app a la derecha |
| Lanza | Video `demo.mp4` a todo lo ancho, con botón de pausa; con movimiento reducido no arranca solo |
| Lanza Proof | El informe como hoja junto al texto |

La ficha (`CaseSheet`) es texto, sin cuadrícula ni chips: estado, tipo, año, código, rol, stack, equipo y créditos. No hay numeración decorativa ni etiquetas en mayúsculas.

Cada cifra de los resultados lleva su fuente y su condición de medida. Ejemplo: "518 ms, búsqueda semántica p95, 5,000 notas sintéticas, mi computadora; la meta era 300 ms y no se cumplió". Una cifra sin esa condición no entra.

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

### CATSTORE: terracota y Bricolage

Crema `#faf8f4`, tinta `#231d19` y terracota `#a93f2a`, con Bricolage Grotesque (OFL, `src/assets/fonts/bricolage/`), la fuente del sitio real; se descarga solo con este caso. Texto arriba, captura a todo lo ancho y «Qué tiene» separado entre lo que funciona en la muestra y lo que necesita servidor.

### Mi Linux: una mudanza, con Lin en cada tramo

Landing propia (`MilinuxLayout`). Fondo `#15151c` (dentro de `#14141A` a `#1D1D26`, lo que pide el kit para que Lin se distinga), panel `#1c1c25`, tinta `#f5f5f7`, tinta secundaria `#a7aec0` y lavanda `#d3d5fd` para el botón principal y los acentos. Esquinas de 6 px. No se usan las tipografías del kit (el permiso no las cubre). Los colores de Lin viven solo en sus sprites, nunca en la interfaz.

Lin es el pixel art del kit nuevo (`public/projects/milinux/lin/`, sin alterar; todavía no es la versión final), en escala entera con `image-rendering: pixelated`: mudanza y hola en la primera pantalla (2x desde 60rem, 1x debajo), asomada sobre la captura de bienvenida, codeando en «Quién hizo qué» y error junto a los límites (2x desde 60rem). «Saludar a Lin» la pone en hola 5 s con una frase; «Pausar a Lin» detiene todas.

Orden: primera pantalla, la app, quién hizo qué, cómo es la mudanza (tres capturas alternadas), resultados con su condición, decisiones con un `details` de detalles técnicos, límites completos y cierre con la línea de crédito.

| Par | Colores | Contraste |
|---|---|---|
| Tinta sobre fondo | `#f5f5f7` sobre `#15151c` | 16.69:1 |
| Tinta secundaria sobre fondo | `#a7aec0` sobre `#15151c` | 8.18:1 |
| Tinta secundaria sobre panel | `#a7aec0` sobre `#1c1c25` | 7.61:1 |
| Lavanda sobre fondo | `#d3d5fd` sobre `#15151c` | 12.72:1 |
| Texto del botón y del globo | `#0b0b0d` sobre `#d3d5fd` | 13.77:1 |
| Texto del globo | `#0b0b0d` sobre `#f5f5f7` | 18.06:1 |
| Borde de botón (no texto) | `#77778a` sobre `#15151c` | 4.14:1 |

La línea `#34343e` es decorativa, no lleva texto. `DARK_SLUGS` incluye `milinux`.

Todos los pares de texto de los tres primeros casos superan 4.5:1. Estas cifras son un cálculo sobre los valores del CSS, no una auditoría del sitio completo.

La vista de proyecto sabe qué fondos son oscuros: `DARK_SLUGS` en `ProjectView/index.tsx` (`eclipse-rojo`, `apigym`, `imoney`, `ardang`, `lanza`) cambia la barra superior y el botón Volver para que tomen el fondo y la tinta del layout.

## 8. Reglas de imágenes

1. Las capturas salen de productos reales o de su demo con datos ficticios. ARDANG usa una bóveda ficticia de jardinería. Lanza se capturó del sitio publicado.
2. Las páginas de proyecto solo muestran capturas e informes reales. Las ilustraciones generadas con IA se quitaron (los archivos `ambiente*` siguen en `public/`, sin referencia).
3. Nunca se usa una imagen de IA como foto de la persona, de un cliente, de una oficina ni de un producto.
4. Las imágenes se sirven con `Picture`: AVIF y WebP responsivos, generados por `npm run images` (`scripts/optimize-images.mjs`) a `src/content/imageVariants.json`.
5. Cada imagen lleva texto alternativo y pie propios en los dos idiomas. Las capturas se amplían en un `<dialog>` nativo.

El detalle de archivos, modelo y créditos está en `ASSET_INVENTORY.md`.

## 9. Qué se evitó a propósito

| Se evitó | Cómo se ve en el sitio |
|---|---|
| Tarjetas en exceso | Las secciones usan filas, reglas y espacio. Las tarjetas se reservan para el diálogo de constancias y las vistas de proyecto. |
| Glassmorfismo como estilo | Ninguna superficie de contenido es de vidrio. El desenfoque (`backdrop-filter`) aparece solo en el velo del fondo de los diálogos, en la barra superior y el botón Volver de la vista de proyecto. |
| Neón y brillos | Un acento sobrio. Los colores vivos (lima, ocre, naranja) viven solo dentro de la vista de su proyecto. |
| Partículas y fondos animados | No hay canvas, WebGL ni video de fondo; solo las demos de la pantalla al frente. Ver `MOTION_DESIGN.md`. |
| Fondos de código | Ningún bloque de código decorativo detrás del texto. |
| Secuestro del scroll | El scroll nunca se bloquea ni se redirige. La intro escucha la rueda solo para saltarse, con listener pasivo. |
| Secuestro del cursor | No hay cursor personalizado. El único cambio es `grab` y `grabbing` sobre el carrusel, que se arrastra. |
| Barras de habilidades | El perfil lista competencias con una línea de evidencia y enlaces a los casos. No hay porcentajes. |
| Métricas inventadas | Cada cifra lleva su fuente y su condición de medida, o no se muestra. |
| Capturas de producto inventadas | Ver reglas de imágenes. |
