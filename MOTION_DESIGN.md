# Diseño de movimiento

Corte: 25 de diciembre de 2026. Rama `renovacion-integral`.

Todo lo de este documento sale del código. Archivos principales: `src/styles/motion.ts`, `src/styles/tokens.css`, `src/components/Intro/`, `src/components/motion/ScrollScene.tsx`, `src/components/Ring/`, `src/components/case/` y `src/components/ProjectView/`. La librería es `motion/react` (v14); la única escena WebGL es el muñeco del inicio (`three`, carga diferida).

## 1. Principios

1. Movimiento con propósito. Cada animación hace una de tres cosas: orienta (la marca vuela a la Nav, la pantalla crece hasta ser la página), construye (el anillo se ensambla al llegar) o muestra estado (el carrusel avanza, el caption cambia). El único movimiento continuo es el giro del anillo, con botón de pausa. En la home solo Hero y Proyectos tienen entrada.
2. Nunca bloquea. La intro se salta con cualquier gesto, el scroll nunca se desactiva, el carrusel sigue el dedo mientras se arrastra y ninguna animación espera a que termine otra para dejar leer.
3. Todo tiene un estado reducido. Con `prefers-reduced-motion: reduce` el contenido aparece ya armado, sin intro, sin carrusel animado y sin vuelos. Ver la sección 9.
4. Barato en equipos modestos. La intro automática es corta (1 s), se evita el desenfoque en móvil, se pausan las animaciones fuera de pantalla y como mucho hay un video montado.
5. Una sola fuente de tiempos. La línea de tiempo de la intro vive en `INTRO_TIMELINE` y se comparte con el CSS por variables `--t-*`. Las curvas y duraciones viven en `tokens.css` y se espejan en `motion.ts`.

## 2. Intro

Archivos: `src/components/Intro/index.tsx`, `introStore.ts`, `Scramble.tsx`, `Intro.module.css`.

### Modos

| Modo | Qué pasa | Total |
|---|---|---|
| Completo (botón del Footer) | ARIOT117 se decodifica (200 a 1300 ms), se cierra el tracking, entra "Diego Esparza" (1700 ms), se desvanece (2800 ms) y la marca vuela | 3.3 s más 400 ms de vuelo |
| Corto (primera visita) | Solo decodificación y vuelo | 1 s |

Los tiempos viven en `INTRO_TIMELINE`.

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

Desde diciembre de 2026 solo lo usan las vistas de proyecto; la home no.

Archivo: `src/components/motion/ScrollScene.tsx`.

Cada `<Build>` sigue su propia posición en el visor, no la del bloque. Todo es función del scroll, por lo tanto es reversible, y sale de `MotionValue`s: no hay re-render por fotograma. El scroll de cada contenedor se comparte (un solo listener por contenedor, con conteo de usuarios). El visor puede ser la ventana o un contenedor con `overflow` (la vista de proyecto).

Posiciones en fracción del alto del visor (0 arriba, 1 abajo):

| Fase | Rango | Efecto |
|---|---|---|
| Entrada | El borde superior recorre de 1 a 0.94 | opacidad 0 a 1, `y` de 40 a 0 |
| Retraso por índice | Empieza `i × 0.005` más tarde, con tope en `i = 6`; todos terminan en 0.94 | Cada elemento de una secuencia entra un poco después |
| Salida | No hay | Lo que ya entró se queda armado y legible |

Reglas:

- En reposo, todo lo que tiene su borde superior por encima del 94 % del visor está a opacidad 1. El armado solo ocurre en la franja inferior.
- No hay desenfoque: el texto se quedaba borroso al detener el scroll.
- Lo que ya está a la vista con scroll 0 nace construido.
- Si la página no llega a tener scroll suficiente para construir lo de abajo, la construcción se comprime al scroll disponible.
- La variante `line` se dibuja con `scaleX` de 0 a 1 desde la izquierda.
- Se vuelve a medir con `ResizeObserver`, al cambiar el tamaño de la ventana, al cargar y cuando las fuentes están listas.

Por qué no hay salida: la primera versión borraba los elementos al irse por arriba (opacidad, escala y desenfoque). En la revisión se vio que el texto quieto cerca de los bordes se quedaba borroso o a media opacidad mientras nadie hacía scroll, y que axe lo marcaba como falta de contraste. Se quitó el borrado y se comprimió la entrada.

Con movimiento reducido no se aplica ningún estilo: el contenido está siempre armado.

### Opciones de `Build`

- `line`: variante de línea con `scaleX`.

## 4. Anillo de proyectos

`src/components/Ring/`. Anillo 3D real: radio 1.6 anchos de pantalla, cámara a 4.3 anchos, inclinado 8° para que las traseras asomen. Bajo 768 px es el mismo anillo con otra geometría: pantalla de 80vw, radio 1.42, cámara a 3.4 e inclinación de 13°. Solo cambian el `transform` del anillo y la opacidad de una capa oscura por cara.

| Qué | Cómo |
|---|---|
| Entrada | Una vez: giro de 110° que desacelera en 1.7 s, con escala de 0.86 a 1 y fundido |
| Giro | Continuo a 7° por segundo, sin reposo (lo pidió Diego: «que nunca pare»). En celular va de 0.4x con una pantalla centrada a 1.6x entre dos, sin llegar a cero (`dwell`) |
| Clic, flechas y arrastre | Se suman al giro, así que no hay parada al terminar (0.45 a 1.2 s); el arrastre es 1:1 con inercia |
| Pausa | Solo el botón y el foco visible de teclado, con freno suave; el mouse no lo frena. Sección fuera de vista, pestaña oculta o diálogo abierto detienen el bucle |
| Abrir | La pantalla frontal se centra en 180 ms y después vuela |
| Video | Vista previa: solo con el mouse encima de la pantalla frontal. En táctil no hay |
| Pie | Cruce de opacidad y desplazamiento; `aria-live` solo tras interactuar |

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

### Vuelo desde el anillo

Solo si se abre desde la pantalla al frente y a la vista, sin movimiento reducido. Una copia de la imagen (o el cuadro actual del video) crece a pantalla completa en 780 ms, `cubic-bezier(0.32, 0.72, 0, 1)`; el fondo aparece a los 440 ms y después el contenido. Al cerrar vuelve a su pantalla en 620 ms y el foco regresa a ella.

### Sin vuelo

Entrada directa, enlaces de la lista u otras secciones, o movimiento reducido: fundido con escala de 0.985 a 1 en 320 ms (150 ms y sin escala con movimiento reducido).

## 7. Otros movimientos

| Elemento | Qué hace | Tiempo |
|---|---|---|
| Nav | La marca llega volando (`layoutId`); el grupo derecho aparece con fundido | 400 ms y 600 ms (retraso 0.3 s) |
| Nav, sección activa | Cambio de color del enlace con `aria-current` | 180 ms |
| Hero | El bloque sube 18 px una vez | 800 ms |
| Firma del inicio | Un muñeco 3D de Diego entra, agita la lata, pinta «ARIOT117» y se queda a un lado (`src/components/Tag/`). Una vez por carga, después de la intro; al terminar el bucle se detiene y solo queda un parpadeo ocasional. Sin WebGL el mismo muñeco sale grabado (`muneco.webm`, de `scripts/muneco`, con la firma al reloj del video); en Safari, con movimiento reducido o si el video falla, solo su cuadro final | 5.7 s |
| Firma de Contacto | Firma en aerosol junto a «Hablemos», sin muñeco: sus 5 trazos se pintan en orden con CSS (`src/components/Contact/Signature.tsx`) la primera vez que se ve el 40 %. Una vez por carga; sin `IntersectionObserver` sale completa | 1.4 s |
| Video de la portada de Lanza | En bucle y sin sonido; se pausa fuera de vista y tiene botón. Con movimiento reducido no arranca solo | |
| Diálogo de constancias | Fundido del fondo y subida de la tarjeta | 320 ms y 600 ms |

### Lin (mascota de Mi Linux)

Archivos: `src/components/Lin/` y `MilinuxLayout.tsx`. Sprites en pixel art de 8 cuadros animados con `steps(8)`, sin `requestAnimationFrame`: mudanza y error 1.6 s, hola y codeando 1.2 s, asomada 2.4 s. Cada Lin solo se anima mientras está en pantalla (`IntersectionObserver`). «Saludar a Lin» cambia a hola 5 s con una frase en un `<p role="status">`. «Pausar a Lin» (`aria-pressed`) detiene todas (WCAG 2.2.2). Con movimiento reducido queda el primer cuadro. Solo existen en `/p/milinux` y `/en/p/milinux`.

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

Resortes definidos en `motion.ts`: `soft` (260, 32, 1), `layout` (220, 30, 1) y `snappy` (420, 34, 0.8). El anillo usa su propio bucle (sección 4).

## 9. Movimiento reducido por componente

| Componente | Con `prefers-reduced-motion: reduce` |
|---|---|
| Regla global (`global.css`) | `animation-duration` y `transition-duration` a 0.01 ms, una sola iteración y `scroll-behavior: auto` |
| Intro | No se muestra. El botón de repetir tampoco |
| Hero | El bloque no se desplaza (`y: 0`) y usan `reducedTransition` |
| `ScrollScene` y `Build` | Modo `static`: sin estilos, el contenido siempre está armado |
| Firma del inicio | Alias pintado y muñeco en su pose final, sin animación |
| Firma de Contacto | Completa desde el principio |
| Anillo | Quieto: sin entrada, giro, video ni botón de pausa. Flechas y clics cambian al instante |
| Diagrama y galería | Las reglas de movimiento están dentro de `@media (prefers-reduced-motion: no-preference)`: se ve el estado final desde el principio |
| Diálogo de proyecto | Sin vuelo. Aparece con fundido de 150 ms, sin escala |
| Diálogo de constancias | Sin animación |

## 10. Qué se evaluó y se descartó

| Opción | Decisión | Por qué |
|---|---|---|
| GSAP | Descartada | `motion` ya estaba instalada y cubre resortes, `layoutId` y animación imperativa. Sumar otra librería de animación duplicaría peso. |
| Canvas o WebGL | Solo en las firmas del inicio y de Contacto (esta, sin WebGL) | Para la intro o el fondo costaría rendimiento en equipos sin GPU: la intro usa SVG y CSS, y el anillo CSS 3D. El muñeco sí lo necesita; `three` (145 kB gzip) se descarga aparte y al terminar solo dibuja un parpadeo ocasional. |
| Video de fondo o loops | Descartado | Rompería la identidad de papel y costaría rendimiento en equipos sin GPU (`ASSET_INVENTORY.md`). |
| Partículas | Descartadas | Decoración sin función, con costo continuo de pintura. No dicen nada del trabajo. |
| Sonido en la intro | Descartado | Obligaba a añadir un control más y peso a la primera carga, para una intro que se ve una vez por sesión (`ASSET_INVENTORY.md`). |
| Texturas de papel en mapa de bits | Descartadas | El papel ya es un color plano; una textura subiría el peso de cada pantalla sin ayudar a leer. |

Criterio común: sin dependencias pesadas en la primera carga. El `package.json` trae `motion`, `react`, `react-dom`, `react-router` y `three` (diferida) en tiempo de ejecución, además de fuentes.
