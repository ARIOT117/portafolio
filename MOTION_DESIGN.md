# Diseño de movimiento

Corte: 10 de diciembre de 2026. Rama `renovacion-integral`.

Todo lo de este documento sale del código. Archivos principales: `src/styles/motion.ts`, `src/styles/tokens.css`, `src/components/Intro/`, `src/components/motion/ScrollScene.tsx`, `src/components/FolderGrid/`, `src/components/Folder/`, `src/components/case/` y `src/components/ProjectView/`. La librería es `motion/react` (v14); no se añadió ninguna dependencia de animación.

## 1. Principios

1. Movimiento con propósito. Cada animación hace una de tres cosas: orienta (la marca vuela a la Nav, la hoja sale de su carpeta), construye (los elementos se arman al entrar) o muestra estado (el carrusel avanza, el caption cambia). No hay movimiento decorativo continuo fuera de la portada de la carpeta que está al frente.
2. Nunca bloquea. La intro se salta con cualquier gesto, el scroll nunca se desactiva, el carrusel se detiene si el usuario lo toca y ninguna animación espera a que termine otra para dejar leer.
3. Todo tiene un estado reducido. Con `prefers-reduced-motion: reduce` el contenido aparece ya armado, sin intro, sin carrusel animado y sin vuelos. Ver la sección 9.
4. Barato en equipos modestos. La intro automática es corta (1 s), se evita el desenfoque en móvil, se pausan las animaciones fuera de pantalla y solo una carpeta usa 3D real.
5. Una sola fuente de tiempos. La línea de tiempo de la intro vive en `INTRO_TIMELINE` y se comparte con el CSS por variables `--t-*`. Las curvas y duraciones viven en `tokens.css` y se espejan en `motion.ts`.

## 2. Intro

Archivos: `src/components/Intro/index.tsx`, `introStore.ts`, `Scramble.tsx`, `Intro.module.css`.

### Línea de tiempo (modo completo)

Los milisegundos son los de `INTRO_TIMELINE` y se cuentan desde que arranca la intro. Las duraciones salen de `Intro.module.css` y `index.tsx`.

| ms | Qué pasa | Duración |
|---|---|---|
| 0 | Marcas de registro: las cuatro esquinas se dibujan (`draw`, trazo con `pathLength`) | 900 |
| 200 | Guías horizontales crecen (`grow`) | 700 |
| 300 | Rótulos mono de la hoja aparecen (`ARIOT117 · HOJA 01` y coordenadas) | 500 |
| 900 | ARIOT117 empieza a decodificarse, letra por letra de izquierda a derecha. Cada letra bloquea 120 ms después de la anterior y cicla glifos 260 ms antes de fijarse. La última queda fija a los 2000 ms | hasta 2000 |
| 1300 | La línea de cota bajo la palabra se dibuja; sus terminales aparecen a los 1900 | 900 |
| 1900 | La anotación sobre la cota (`8 caracteres · Geist 600`) | 400 |
| 2200 | Golpe: destello de la capa (`flash`, hasta 0.85 de opacidad), la palabra escala 1 a 1.04 a 1 y un barrido de luz cruza la palabra | 420, 270 y 360 |
| 2600 | El tracking de la palabra se cierra, de 0.04em a `--tracking-display` | 1000 |
| 2700 | Primera fila del cajetín; cada fila siguiente llega 300 ms después (2700, 3000, 3300, 3600). Cada texto se decodifica con paso de 18 ms y ciclo de 90 ms | 200 por fila |
| 3100 | Subrayado azul bajo "Diego Esparza" | 400 |
| 4400 | Entra el nombre; la cota, sus terminales, las guías y la anotación se retraen | 600 el nombre, 700 las líneas, 400 la anotación |
| 4800 | Las marcas de registro y los rótulos se desvanecen | 1000 |
| 5400 | Todo, menos la palabra, se desvanece | 400 |
| 5800 | Termina la fase `type` (`TYPE_MS`) y empieza el vuelo | |
| 6200 | La palabra llega a la Nav; la intro termina (`FLY_MS` 400) | 400 |

Total de la versión completa: 6.2 s, de los cuales 5.8 s son la fase `type` y 0.4 s el vuelo. Solo se ve al pulsar el botón del Footer.

### Modo corto

`TYPE_MS_SHORT` es 600 ms, más 400 ms de vuelo: 1 s en total. Es la intro automática de la primera visita. En este modo no se dibujan marcas, guías, cota, nombre ni cajetín. La palabra se decodifica desde el primer cuadro (inicio 0, paso 40 ms, ciclo 100 ms) y el golpe cae a los 300 ms. El tracking no se anima.

### Cuándo se elige cada modo

`getIntroMode()` en `introStore.ts` lee un flag: `short` por defecto (intro automática) y `full` solo después de `replayIntro()`. Ya no hay heurística de dispositivo.

### Cuándo se muestra

`shouldSkipIntro()` decide. La intro no se muestra si:

- La ruta empieza con `/p/` o `/en/p/` (entrada directa a un proyecto).
- Ya hay una marca en `sessionStorage` (`intro-seen`). Se escribe al arrancar la fase `type`, así que una recarga en la misma sesión ya no la repite.
- El usuario pidió movimiento reducido.

Es decir: primera visita por sesión, y solo en la home. Si `sessionStorage` no está disponible, se muestra.

### Cómo se salta

Mientras la fase es `type` (`leave()` → `skipIntro()`):

- Cualquier tecla, salvo las modificadoras solas (Shift, Control, Alt, Meta). `preventDefault` se aplica a todas menos Tab y las combinaciones con Ctrl, Cmd o Alt, para no romper atajos del navegador. Con Tab, el foco cae en el contenido.
- Rueda del ratón (listener pasivo).
- Toque (`touchstart`, pasivo).
- Clic en cualquier parte del escenario o del overlay.
- El botón "Saltar" (`aria-label`: "Saltar la animación de entrada"), abajo a la derecha.

Si el foco estaba dentro de la intro, pasa a `#contenido` antes de desmontarla. Saltar no corta el vuelo: lleva la fase a `fly` y la palabra viaja a la Nav en los mismos 400 ms.

### El vuelo y el truco del LCP

El Hero se pinta debajo del overlay desde el primer cuadro. En `Hero/index.tsx`, el estado `hidden` de sus elementos conserva `opacity: 1` y solo los desplaza 14 px (`y: 14`). Así el navegador pinta el texto del Hero de inmediato y el LCP no espera a la intro. El overlay (`position: fixed`, fondo `--color-bg`, `z-index: var(--z-intro)`) lo tapa, y al terminar `type` sale hacia arriba:

- Overlay: `exit` con `y: -100%`, 400 ms, `easeInOutQuart`.
- Palabra: el escenario se desmonta y la Nav monta su marca con el mismo `layoutId="brand"`. `motion` anima el cambio de posición con `brandFlight` (400 ms, `easeInOutQuart`).
- Hero: pasa a `show`. Cada elemento sube a `y: 0` en 800 ms con `easeOutExpo` y un retraso de `0.1 + i × 0.08` s.

Durante la intro, la Nav oculta su grupo derecho (`opacity: 0`, `visibility: hidden`), el enlace de la marca queda con `tabIndex={-1}` y el lugar de la marca está reservado pero invisible.

### Botón para repetir

El Footer tiene "Ver la intro otra vez" (`Replay intro` en inglés). Llama a `replayIntro()`: sube al inicio con scroll instantáneo y pone la fase en `type`. Marca el modo completo. Con movimiento reducido el botón no se muestra.

## 3. ScrollScene y Build

Archivo: `src/components/motion/ScrollScene.tsx`.

Cada `<Build>` sigue su propia posición en el visor, no la del bloque. Todo es función del scroll, por lo tanto es reversible, y sale de `MotionValue`s: no hay re-render por fotograma. El scroll de cada contenedor se comparte (un solo listener por contenedor, con conteo de usuarios). El visor puede ser la ventana o un contenedor con `overflow` (la vista de proyecto).

Posiciones en fracción del alto del visor (0 arriba, 1 abajo):

| Fase | Rango | Efecto |
|---|---|---|
| Entrada | El borde superior recorre de 1 a 0.88 | opacidad 0 a 1, `y` de 40 a 0, desenfoque de 8 px a 0 |
| Retraso por índice | Empieza `i × 0.01` más tarde, con tope en `i = 6`; todos terminan en 0.88 | Cada elemento de una secuencia entra un poco después |
| Salida | No hay | Lo que ya entró se queda armado y legible |

Reglas:

- En reposo, todo lo que tiene su borde superior por encima del 88 % del visor está a opacidad 1 y sin filtro. El armado solo ocurre en la franja inferior.
- Con un elemento más alto que 0.22 del visor no se aplica desenfoque (rasterizar un desenfoque grande es caro); solo opacidad y movimiento.
- Lo que ya está a la vista con scroll 0 nace construido.
- Si la página no llega a tener scroll suficiente para construir lo de abajo, la construcción se comprime al scroll disponible.
- La variante `line` se dibuja con `scaleX` de 0 a 1 desde la izquierda. La usa la línea de plano del Método.
- Se vuelve a medir con `ResizeObserver`, al cambiar el tamaño de la ventana, al cargar y cuando las fuentes están listas.

Por qué no hay salida: la primera versión borraba los elementos al irse por arriba (opacidad, escala y desenfoque). En la revisión se vio que el texto quieto cerca de los bordes se quedaba borroso o a media opacidad mientras nadie hacía scroll, y que axe lo marcaba como falta de contraste. Se quitó el borrado y se comprimió la entrada.

Modos (`useSceneMode`):

| Modo | Cuándo | Qué hace |
|---|---|---|
| `full` | Ancho de 768 px o más con puntero fino | Opacidad, movimiento, escala y desenfoque |
| `lite` | Móvil o puntero grueso | Igual, sin desenfoque |
| `static` | Movimiento reducido | Sin estilos: el contenido está siempre armado |

### Opciones de `Build`

- `blur={false}`: se apaga el desenfoque sobre contenido pesado (el carrusel y las filas del Perfil y del Método).
- `line`: variante de línea con `scaleX`.

## 4. Carrusel de carpetas

Archivos: `src/components/FolderGrid/index.tsx`, `src/components/Folder/Folder.module.css`.

### Geometría

Ocho carpetas en un anillo de 360°, un paso de 45° (`STEP = 360 / N`). El anillo se dibuja en 2D. Cada carpeta recibe un `translate` y un `scale` calculados por JavaScript; la profundidad se emula con escala (la perspectiva de 1500 px del anillo 3D original se pliega en la fórmula) y con opacidad (`0.15 + 0.85 × k^1.6`). Las carpetas del fondo (`cos < -0.3`) pasan a `visibility: hidden` para no pintarse ni componerse. No se usa `rotateY` en el anillo.

### Solo la carpeta del frente usa 3D

La solapa de una carpeta se abre con `rotateX` y `perspective`. Esa composición es cara sin GPU. Por eso, mientras el anillo gira o la carpeta no es la del frente, los atributos `data-moving` y `data-still` aplanan la solapa a `scaleY(0.9659)` (el coseno de 15°), sin perspectiva ni transición. Solo la carpeta exactamente al frente y quieta conserva el 3D real, con su apertura (`rotateX(-15deg - 30deg × k)`, 850 ms). Durante el vuelo a la vista de proyecto (`data-flying`) la carpeta conserva su 3D.

### Rendimiento sin GPU

Medido con Chromium `--disable-gpu` durante la renovación (no hay script de medición en el repo):

| Ancho | Cuadros por segundo |
|---|---|
| 1440 px | 56.5 fps |
| 390 px | 59.7 fps |

Lo que lo hace posible:

- El bucle `requestAnimationFrame` solo corre con la sección en pantalla y la pestaña visible.
- Fuera de pantalla, `data-offscreen` pausa todas las animaciones CSS de la sección.
- Las carpetas que no están al frente, o con el anillo en giro, pausan el vaivén y la sombra (`data-still`, `data-moving`).
- El estado vive en una referencia mutable: no hay re-render por fotograma.

### Tiempos y gestos

| Parámetro | Valor |
|---|---|
| Reposo de cada carpeta antes de avanzar | 3500 ms (`DWELL_MS`) |
| Reposo tras una interacción del usuario | 5500 ms (`USER_DWELL_MS`) |
| Espera antes de reanudar | 1400 ms (`RESUME_DELAY`) |
| Giro entre carpetas | Resorte `stiffness 140`, `damping 24`, `mass 1`, sin rebote |
| Arrastre | 0.32° por píxel, umbral de 6 px, inercia con proyección de 0.22 s y ajuste al paso más cercano |
| Entrada de las carpetas | Escalonada de 0.09 s; cada una sube 24 px en 0.8 s con `easeOutExpo` |
| Cambio del pie (nombre y estado) | 0.22 s `easeOutExpo`, 6 px de desplazamiento, sale antes de que entre el siguiente |

El carrusel se detiene con hover del ratón, foco de teclado (`:focus-visible`), arrastre, sección fuera de pantalla, pestaña oculta, el botón de pausa o un proyecto abierto. Un clic en una carpeta lateral la trae al frente; un clic en la del frente abre el proyecto. Un arrastre nunca navega. El anuncio al lector de pantalla (`aria-live`) se activa solo tras una interacción, no con el avance automático.

Hay flechas, un botón de pausa y chips por proyecto como alternativas al arrastre.

### Portadas

Cada portada tiene animaciones propias en `covers.module.css` (bucles de 1.8 s a 70 s). `data-still` y `data-offscreen` las pausan. Con movimiento reducido se apagan.

## 5. Diagramas y galería

Archivos: `src/components/case/ArchitectureDiagram.tsx`, `Gallery.tsx`, `shared.tsx` (`useSeen`), `case.module.css`.

Ambos se disparan con `useSeen`, un observador de intersección de un solo uso: el estado pasa a `true` cuando el elemento entra al visor y no vuelve atrás.

### Diagrama de arquitectura

Se dispara con 25 % visible. Las capas entran en cascada, 90 ms entre una y otra (`STEP`), por la variable `--d`:

| Elemento | Efecto | Duración y curva |
|---|---|---|
| Capa | opacidad 0 a 1 y `translateY(10px)` a 0 | 600 ms, `easeOutExpo` |
| Conector (línea) | `scaleY` de 0 a 1 | 320 ms, `easeOutExpo`, con el retraso de su capa más 45 ms |
| Conector (punta) | opacidad 0 a 1 | 180 ms lineal, con retraso de la capa más 220 ms |

La figura está oculta a lectores de pantalla (`aria-hidden`); una lista ordenada `sr-only` describe cada capa con sus nodos.

### Galería

Se dispara con 15 % visible. El marco se revela con `clip-path`, de `inset(0 0 100% 0)` a `inset(0)`, en 600 ms con `easeOutExpo`. Las capturas se amplían en un `<dialog>` nativo con `showModal()`: se cierra con Escape, con clic fuera o con el botón. Las ilustraciones de IA llevan su rótulo siempre.

## 6. Diálogo de proyecto (`/p/:slug`)

Archivo: `src/components/ProjectView/index.tsx`. La home sigue montada debajo del diálogo y queda `inert`. El scroll del documento se bloquea mientras el diálogo está abierto (con compensación del ancho de la barra de scroll) y el visor tiene su propio scroll. El foco pasa al título al abrir; Escape cierra; Tab queda atrapado dentro.

### Vuelo desde la carpeta

Solo si el diálogo se abre desde la home (hay `backgroundLocation`) y no hay movimiento reducido. Se mide la hoja de la carpeta y se anima una copia (`flyer`):

1. La carpeta se congela con su pose actual (`data-flying`). La hoja de la carpeta solo se oculta cuando las imágenes de la copia ya están decodificadas.
2. La copia vuela hasta ocupar la pantalla: 780 ms, curva `cubic-bezier(0.32, 0.72, 0, 1)`.
3. A la vez sale del panel frontal: `clip-path` en 340 ms con `easeOutExpo`.
4. A los 440 ms el fondo de la vista aparece por fundido (320 ms).
5. Al terminar el vuelo, la copia se desvanece (280 ms) y el contenido aparece en 350 ms, con un retraso de 160 ms.

### Salida

El contenido se apaga en 120 ms. La copia reaparece (160 ms), vuelve a la carpeta en 620 ms con la misma curva y se recorta con `clip-path` (300 ms, `easeIn`). El foco regresa a la carpeta (con anillo de foco solo si se cerró con teclado). Hay un límite de seguridad de 1600 ms. Si la ventana o la carpeta cambiaron de tamaño desde que se abrió, la salida es un fundido de 200 ms.

### Sin vuelo

Con entrada directa, sin carpeta visible o con movimiento reducido: el diálogo entra con opacidad de 0 a 1 y escala de 0.985 a 1 en 320 ms (`--duration-base`). Con movimiento reducido, 150 ms y sin escala.

## 7. Otros movimientos

| Elemento | Qué hace | Tiempo |
|---|---|---|
| Nav | La marca llega volando (`layoutId`); el grupo derecho aparece con fundido | 400 ms y 600 ms (retraso 0.3 s) |
| Nav, sección activa | Cambio de color del enlace con `aria-current` | 180 ms |
| Hero | Los elementos suben 14 px | 800 ms, retraso `0.1 + i × 0.08` s |
| Diálogo de constancias | Fundido del fondo y subida de la tarjeta | 320 ms y 600 ms |
| Carpeta (hover o foco) | Se abre con `--k` | 320 ms la carpeta, 850 ms la solapa |
| Vaivén de la portada al frente | `bob` y `floor` | 3.6 s en bucle |

### Lin (mascota de Mi Linux)

Archivos: `src/components/Lin/` (`LinFigure.tsx`, `LinGreeting.tsx`). Lin vive solo en el caso `/p/milinux` (y `/en/p/milinux`), en su propio chunk con `lazy()`. La home ya no lo monta. Todo es CSS con `transform` y `opacity` sobre grupos del SVG oficial.

| Animación | Qué hace | Tiempo |
|---|---|---|
| Idle vivo | Respira (escala 1 a 1.02), parpadea y la antena se mece | 4 s y 2.6 s en bucle |
| Saludo | Salto y antena que da una vuelta | 0.7 s por salto, 3 saltos |
| Pensando | Cabeza inclinada 7° y la bolita de la antena pulsa | 0.5 s y 1 s en bucle |
| Festejo | Salto alto y seis chispas cian y naranja | 0.8 s por salto, 3 saltos |
| Mareado | Sacudida corta y antena que tambalea | 0.5 s, dos veces |
| Caminar | Balanceo de 3° y rebote de 6 px | 0.46 s en bucle |
| Cruce | 1.5 s después de abrir el caso, Lin cruza de izquierda a derecha la franja inferior de la vista, una vez por sesión (`lin-crossed` en `sessionStorage`). `aria-hidden`, `pointer-events: none`, por debajo del botón de cerrar | 5 s |

«Saludar a Lin» es repetible: cada pulsación pasa a la siguiente reacción (saludo, pensando, festejo, mareado) y a su frase en un `<p role="status">`. «Pausar a Lin» (`aria-pressed`) detiene todas las animaciones y cancela el cruce (WCAG 2.2.2). El cruce también se pausa con la pestaña oculta. Con movimiento reducido no hay cruce ni bucles: los botones solo cambian la expresión y la frase.

## 8. Tabla de duraciones y curvas

Duraciones (`tokens.css` y `motion.ts`):

| Token | Valor | Uso típico |
|---|---|---|
| `--duration-fast` | 180 ms | Cambios de color y hover |
| `--duration-base` | 320 ms | Fundido de diálogos, transformaciones cortas |
| `--duration-slow` | 600 ms | Capas del diagrama, galería, subidas |
| `--duration-intro` | 1100 ms | Definido; la línea de tiempo de la intro usa `INTRO_TIMELINE` |
| `reducedTransition` | 120 ms, lineal | Reemplazo con movimiento reducido |

Curvas:

| Nombre | `cubic-bezier` | Uso |
|---|---|---|
| `easeOutExpo` | `(0.16, 1, 0.3, 1)` | Entradas, diagramas, galería, carrusel (curva por defecto) |
| `easeOutQuart` | `(0.25, 1, 0.5, 1)` | Hover, color, dibujo de la intro, destello |
| `easeInOutQuart` | `(0.76, 0, 0.24, 1)` | Vuelo de la marca, salida del overlay, barrido |
| Vuelo de la hoja | `(0.32, 0.72, 0, 1)` | Entrada y salida del diálogo de proyecto |
| Solapa | `(0.3, 1.3, 0.6, 1)` | Apertura de la carpeta (con un rebote leve) |

Resortes definidos en `motion.ts`: `soft` (260, 32, 1), `layout` (220, 30, 1) y `snappy` (420, 34, 0.8). El carrusel usa su propio resorte (140, 24, 1).

## 9. Movimiento reducido por componente

| Componente | Con `prefers-reduced-motion: reduce` |
|---|---|
| Regla global (`global.css`) | `animation-duration` y `transition-duration` a 0.01 ms, una sola iteración y `scroll-behavior: auto` |
| Intro | No se muestra. El botón de repetir tampoco |
| Hero | Los elementos no se desplazan (`y: 0`) y usan `reducedTransition` |
| `ScrollScene` y `Build` | Modo `static`: sin estilos, el contenido siempre está armado |
| Carrusel | No se monta. Las carpetas van en una fila estática (`<ul>`), sin giro, sin pausa ni flechas |
| Carpeta | No se abre en hover ni en foco; sin vaivén ni sombra animada |
| Portadas | Animaciones apagadas (`animation: none`) |
| Diagrama y galería | Las reglas de movimiento están dentro de `@media (prefers-reduced-motion: no-preference)`: se ve el estado final desde el principio |
| Diálogo de proyecto | Sin vuelo. Aparece con fundido de 150 ms, sin escala |
| Diálogo de constancias | Sin animación |

## 10. Qué se evaluó y se descartó

| Opción | Decisión | Por qué |
|---|---|---|
| GSAP | Descartada | `motion` ya estaba instalada y cubre resortes, `layoutId` y animación imperativa. Sumar otra librería de animación duplicaría peso. |
| Canvas o WebGL | Descartado | Un lienzo para la intro o el fondo costaría rendimiento en equipos sin GPU. La intro se resolvió con SVG y CSS. El carrusel tuvo anillo 3D y se pasó a 2D por esa razón. |
| Video de fondo o loops | Descartado | Rompería la identidad de papel y costaría rendimiento en equipos sin GPU (`ASSET_INVENTORY.md`). |
| Partículas | Descartadas | Decoración sin función, con costo continuo de pintura. No dicen nada del trabajo. |
| Sonido en la intro | Descartado | Obligaba a añadir un control más y peso a la primera carga, para una intro que se ve una vez por sesión (`ASSET_INVENTORY.md`). |
| Texturas de papel en mapa de bits | Descartadas | El papel ya es un color plano; una textura subiría el peso de cada pantalla sin ayudar a leer. |

Criterio común: sin dependencias pesadas. El `package.json` solo trae `motion`, `react`, `react-dom` y `react-router` en tiempo de ejecución, además de fuentes.
