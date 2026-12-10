# Reporte de QA

## Qué se probó

Candidato a release del portafolio, rama `renovacion-integral`, commit `4d6aa6e`. El código compilado es idéntico al auditado en `a43963b` más las cifras reales de la auditoría con Lanza Proof en la sección Método (`src/content/home.ts`). El HEAD actual (`29add3e`) solo añade `README.md` y `PERFORMANCE_REPORT.md`, sin cambios en `src/`, `public/` ni configuración.

Se ejecutó `npm run build` y se sirvió `dist/` con `vite preview` en el puerto 4320. Todas las pruebas son automáticas con Playwright y axe-core, desde 2026-12-10. No se modificó código fuente.

## Entorno

| Elemento | Valor |
|---|---|
| Fecha | 2026-12-10 |
| SO | Ubuntu 26.04.1 LTS, kernel 7.0.0-48, 12 núcleos, 30 GB de RAM |
| Chromium | 159.0.8154.6 (Playwright) |
| Firefox | 159.0 (Playwright) |
| WebKit | 27.2 (compilación de Playwright, no es Safari) |
| Playwright / axe-core / Node | 1.65.2 / 4.14.1 / 22.23.5 |

## Resultados

| # | Prueba | Resultado | Números |
|---|---|---|---|
| 1 | Matriz de navegadores | Pasa | 54 de 54 combinaciones (3 navegadores x 390/768/1440 x 6 rutas: `/`, `/en`, `/p/ardang`, `/p/lanza-proof`, `/p/lanza`, `/p/gym-zong`). 0 errores de página, 0 errores de consola, 0 peticiones propias fallidas o 4xx/5xx, 0 desbordes horizontales (documento y diálogo), 1 h1 en todas, `lang` correcto (`en` en `/en`, `es` en el resto). Firefox emitió el warning de fuente descrito en limitaciones en 18 combinaciones (todas las de Firefox). |
| 2 | axe-core, tags wcag2a, wcag2aa, wcag21a, wcag21aa, wcag22aa | Pasa con 1 hallazgo | 18 rutas x 2 anchos (1440 y 390), tras 4.5 s de espera con la intro saltada: 36 de 36 sin violaciones. Home y `/en` al final del scroll: 390 sin violaciones; 1440 con `color-contrast` (1 nodo en cada una, ver hallazgo abajo). |
| 3 | Teclado, en Chromium, Firefox y WebKit | Pasa | 11 comprobaciones por navegador, 33 de 33. Primer Tab cae en "Saltar al contenido" y Enter lleva al `main`. 40 paradas de Tab en la home con indicador de foco visible en las 40 (outline sólido 2 px; en Chromium 1 parada quedó fuera del viewport, en Firefox y WebKit 0). Enter en la carpeta abre el diálogo. 60 Tab y 30 Shift+Tab seguidos: 0 salidas del diálogo. Escape en el visor de imágenes cierra solo el visor y el proyecto sigue abierto. El foco vuelve al botón de la imagen. Escape cierra el proyecto, la ruta vuelve a `/` y el foco vuelve a la carpeta. |
| 4 | Intro | Pasa | Chromium 1440 y 390, Firefox 1440, WebKit 1440. Aparece en la primera visita, botón Saltar, Escape y Enter la cierran, no se repite al recargar ni en `/en` dentro de la sesión (tras saltarla o tras dejarla terminar). "Ver la intro otra vez" la repite y termina. Con `prefers-reduced-motion`: sin intro, 0 animaciones activas, h1 con opacidad 1, 0 elementos ocultos en la home, 0 secciones ocultas en el caso (11 secciones), sin botón de repetir. 0 elementos `audio` y `video` en la intro y en el código fuente de la app. Duración del overlay medida: modo completo 6.36 s (1440) y 6.35 s (390); modo corto (`hardwareConcurrency` = 2) 1.64 s en ambos anchos. |
| 5 | Idioma y metadatos | Pasa | Recorrido funcional: 108 de 108 pasos (27 por combinación: Chromium 1440, Chromium 390, Firefox 1440, WebKit 1440). El cambio ES a EN conserva la ruta (`/` a `/en`, `/p/ardang` a `/en/p/ardang`) y regresa. En `dist/**/index.html`, 18 de 18 rutas con `<title>`, meta description (146 a 320 caracteres), canonical, hreflang `es`, `en` y `x-default`, y `<html lang>` correcto. 11 títulos distintos: en los casos el título es el mismo en ES y EN (nombre del proyecto más "Diego Esparza (ARIOT117)"), cambia en home, Eclipse Rojo (Operation Red Eclipse) y la descripción. |
| 6 | Videos | Hecho | `intro-desktop.mp4` 8.3 s, `intro-mobile.mp4` 8.3 s, `navegacion-desktop.mp4` 89.2 s, `navegacion-mobile.mp4` 42.1 s, H.264 sin audio, con una hoja de contacto por video (1 cuadro por segundo). Se revisaron las hojas de intro desktop y navegación desktop: secuencia completa, sin cuadros en blanco. Las de móvil no se revisaron visualmente. |
| 7 | Nav móvil a 390 | Pasa | En los 3 navegadores: Nav fija de 57 px con Proyectos, Constancias y Contacto (más ES y EN), todos dentro del viewport (derecha máxima 372 de 390). 0 textos de la página bajo la Nav en reposo. Al hacer clic en cada enlace, el hash cambia y el contenido de la sección queda debajo de la Nav. |

En el recorrido funcional también pasaron: abrir los 8 proyectos desde el índice, "Siguiente proyecto" (abre arriba), los enlaces de la Nav a `#perfil`, `#metodo` y `#contacto`, y el botón "Volver". A 390 la Nav oculta Perfil y Método por diseño; por eso ahí solo se probaron Proyectos, Constancias y Contacto.

## Hallazgos y problemas conocidos

Hallazgo de accesibilidad (menor, no corregido):

- Contraste del texto "and" de la portada de la carpeta Catstore ("Snacks and Cats"), axe `color-contrast`, severidad serious, 1 nodo, 3.13:1 (primer plano #ba674d sobre #e4e1da, 22.8 px, peso normal; se exigen 4.5:1). Código: `src/components/Folder/cover.tsx:222` (`<em>and</em>`) y `src/components/Folder/covers.module.css:700` (`.csTitle em`, declarado #b04a2c; el valor medido es el color atenuado: el carrusel baja la opacidad de las carpetas que no están al frente, y al terminar el scroll la de Catstore quedó atrás). Cómo reproducir: Chromium 1440, `/`, saltar la intro, esperar 4.5 s, bajar hasta el final de la página y correr axe (tags WCAG 2.2 AA). Se repite en `/en`. Con la página recién cargada, sin bajar, no aparece. Es texto decorativo de una portada, así que el riesgo real es bajo.

Limitaciones:

- Firefox imprime en consola un warning por fuente: `downloadable font: glyf: Glyph bbox was incorrect; adjusting` (fuente Rajdhani Cover). Es ruido del navegador, no afecta el render y no se contó como error.
- Una corrida de la intro en WebKit con reduced motion midió 18 animaciones a los 600 ms mientras corría otra prueba pesada en paralelo. Repetida dos veces sin carga: 0 animaciones. Se trata como medición contaminada, no como falla, pero queda anotada.
- Las pruebas automáticas no sustituyen una prueba con lector de pantalla (NVDA, VoiceOver, TalkBack). axe cubre solo una parte de WCAG.
- No hubo pruebas en dispositivos reales. El móvil es Chromium, Firefox y WebKit de escritorio con viewport de 390 x 844.
- WebKit es la compilación de Playwright, no Safari. Safari en iOS puede comportarse distinto.
- Las pruebas funcionales en 390 solo se corrieron en Chromium. Firefox y WebKit en 390 solo pasaron la matriz, la prueba de Nav móvil y no el recorrido completo.
- La intro en Firefox y WebKit se probó solo a 1440. La intro y el modo corto se midieron en Chromium.
- El modo corto se simuló forzando `navigator.hardwareConcurrency = 2`, no en un equipo lento real.
- No se midió rendimiento en esta ronda (ver `PERFORMANCE_REPORT.md`).
- axe se corrió solo en Chromium.
- La hoja de contacto de los videos móviles no se revisó a mano.

## Dónde está la evidencia

Todo en `.review/after/` (carpeta ignorada por git):

| Carpeta | Contenido |
|---|---|
| `browsers/` | `RESULTS.md`, `results.json` y 54 capturas de la matriz; `nav-movil.json` y capturas de la Nav a 390 |
| `a11y/` | `axe.json` (36 corridas con detalle de nodos), `kbd-<navegador>.json`, `kbd-<navegador>-tab-home.json`, capturas de teclado, `tab-home.json` y `focus-trap.json` de la ronda anterior (Chromium) |
| `functional/` | `<navegador>-<ancho>.json` y capturas del recorrido, `meta-dist.txt` con title, canonical y hreflang de las 18 rutas |
| `motion/` | `intro-<navegador>-<ancho>.json`, capturas con movimiento reducido |
| `videos/` | 4 mp4 y 4 hojas de contacto `contacto-*.jpg` |
| `compare/` | capturas antes (rama `main`) y después, y las láminas `lamina-home-1440.png` y `lamina-home-390.png` |
| `showcase/` | capturas para README |
| `logs/` | salida de consola de cada script |

Los scripts están en `/tmp/claude-1000/s/371068607089/scratchpad/qa/` (`matrix.js`, `axe3.js`, `kbd3.js`, `intro3.js`, `func.js`, `rm.js`, `rm2.js`, `mnav.js`, `videos.js`, `compare.js`). No están dentro del repo; hay una copia en `ARIOT-PORTFOLIO-REVIEW.zip`, carpeta `qa-scripts/`.
