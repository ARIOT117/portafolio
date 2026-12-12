# Reporte de rendimiento

Comparación del portafolio antes y después de la renovación, medido con Lanza Proof (Lighthouse 13.7.0, 5 corridas por perfil, se reporta la mediana).

## Qué se comparó

| | Antes | Después |
|---|---|---|
| Código | `main` en `aab0f59` (lo que hoy está en producción) | `renovacion-integral` en `a43963b` |
| Corrida de Lanza Proof | `45564a` | `5e0857` |
| Dónde | build local servido con `vite preview` en `localhost:4173` | igual |
| Aislamiento | bwrap, local autorizada | igual |
| Fecha | 2026-12-10, 16:00 UTC | 2026-12-10, 18:02 UTC |

Las dos corridas usaron la misma máquina, el mismo comando y las mismas tres URL (`/`, `/p/gym-zong`, `/p/eclipse-rojo`). Lighthouse mide solo `/`.

```
cd lanza-proof
npm run -s proof -- auditar ariot-portafolio-local --allow-local --lighthouse-runs 5
```

`a43963b` es el commit auditado. El commit siguiente (`4d6aa6e`) solo agrega estas cifras a la sección Método; no cambia código.

## Resultados en móvil (mediana de 5)

| Métrica | Antes | Después | Cambio |
|---|---|---|---|
| Rendimiento | 79 | 91 | +12 |
| Accesibilidad | 100 | 100 | igual |
| Buenas prácticas | 96 | 96 | igual |
| SEO | 91 | 100 | +9 |
| LCP | 3,893 ms | 1,851 ms | -2,042 ms |
| FCP | 1,836 ms | 1,851 ms | igual dentro del ruido |
| TBT | 349 ms | 331 ms | -18 ms |
| CLS | 0 | 0 | igual |
| Speed Index | 1,990 ms | 1,974 ms | igual dentro del ruido |

El LCP de móvil sale en dos grupos: 756 ms en dos corridas y entre 1,851 y 2,005 ms en las otras tres. En todas, LCP y FCP coinciden, o sea que el elemento más grande ya está en la primera pintura. La variación viene del momento de la primera pintura en la simulación de Lighthouse, no de que el hero llegue tarde. Antes, el LCP llegaba unos 2 segundos después del FCP.

## Resultados en escritorio (mediana de 5)

| Métrica | Antes | Después |
|---|---|---|
| Rendimiento | 100 | 100 |
| Accesibilidad | 100 | 100 |
| Buenas prácticas | 96 | 96 |
| SEO | 91 | 100 |
| LCP | 746 ms | 206 ms |
| TBT | 32 ms | 28 ms |
| CLS | 0 | 0.0001 |

## Incidencias de Lanza Proof

| | Antes (`45564a`) | Después (`5e0857`) |
|---|---|---|
| Total | 24 | 10 |
| Críticas / altas | 0 / 0 | 0 / 0 |
| Medias | 12 | 1 |
| Bajas | 12 | 9 |

Las 10 que quedan:

- **TBT en móvil de 331 ms** (media). Es la única que depende del código. Ver "Lo que falta" abajo.
- **Sin HTTPS** en las tres URL (baja). Es el servidor local; Vercel sirve HTTPS.
- **Enlace externo que no se pudo verificar** en las tres URL (baja). Un sitio externo bloquea bots; el enlace funciona en el navegador.
- **Objetivos táctiles menores a 44 px** en las tres URL (baja). Es el criterio AAA de WCAG 2.2. Ninguno mide menos de 24 px, que es el mínimo AA; ese sí se cumple.

axe-core dio 0 violaciones en las tres URL, en móvil y en escritorio.

## Producción como referencia

También se auditó el sitio publicado (`ariot117.vercel.app`, corrida `29b378`, aislamiento bwrap para sitios externos). En móvil: rendimiento 87, LCP 2,977 ms, TBT 329 ms, SEO 91. En escritorio: rendimiento 99, LCP 887 ms.

No es comparable uno a uno con las corridas locales: cambian la red, el CDN y la compresión. Sirve para saber de dónde parte producción. La versión nueva en producción solo se puede medir después de publicarla.

## Qué cambió para llegar ahí

- **El hero se pinta desde el primer render.** La intro se dibuja encima del hero ya pintado y luego se levanta. Por eso el LCP coincide con el FCP aunque haya intro.
- **La home no se vuelve a renderizar en cada fase de la intro.** El precargado de los layouts de proyecto vive en un componente aparte (`PreloadLayouts`), así que los cambios de fase de la intro no tocan `App` ni `Home`.
- **IBM Plex Mono solo carga en el caso de ARDANG.** El resto del sitio usa Geist y Geist Mono.
- **HTML por ruta con metadatos.** Cada una de las 18 rutas tiene su `index.html` con título, descripción, canonical, hreflang y Open Graph, más `sitemap.xml` y `robots.txt` reales. Esto explica el SEO de 91 a 100.
- **Imágenes nuevas en AVIF y WebP** con `srcset` de 640, 960 y tamaño completo.

## Peso del build

| Archivo (gzip) | Antes | Después |
|---|---|---|
| `react` | 67.5 kB | 67.5 kB |
| `motion` | 57.2 kB | 57.2 kB |
| `index` (JS de la app) | 26.9 kB | 49.9 kB |
| `index` (CSS) | 10.8 kB | 14.1 kB |
| `router` | 13.0 kB | 13.0 kB |
| Carpeta `dist` completa | 7.4 MB | 9.9 MB |

El JS de la app casi se duplicó por la intro, las secciones nuevas (perfil, método, índice) y el contenido bilingüe de los tres casos de estudio. No se agregaron dependencias. La carpeta `dist` creció por las capturas nuevas de ARDANG, Lanza Proof y Lanza y por las 18 páginas HTML; las imágenes de cada caso solo se descargan al abrirlo.

## Lo que falta

El TBT en móvil sigue en unos 330 ms. Con la CPU 4 veces más lenta, el montaje inicial de la home es una tarea larga de unos 560 ms: la cuadrícula de carpetas pesa unos 270 ms y los hooks de animación de scroll unos 90 ms. Se probó `content-visibility` en las portadas de las carpetas y se descartó: movía el texto 1 px y la mejora quedaba dentro del ruido.

Dos caminos si se quiere bajar más, ninguno aplicado:

1. Montar la cuadrícula de carpetas y las secciones de abajo cuando se acercan a la pantalla, no en el primer render.
2. Cargar `motion` después de la primera pintura para las animaciones que no están arriba del pliegue.

Los dos cambian cuándo aparece el contenido y piden otra ronda de QA, por eso no entraron en esta candidata.

## Dónde está la evidencia

- Corridas de Lanza Proof: `lanza-proof/data/runs/ariot-portafolio-local/` (`45564a`, `f2d5ac`, `3af740`, `5e0857`) y `lanza-proof/data/runs/ariot-portafolio-produccion/` (`29b378`). Cada una trae `summary.json`, `incidencias.json`, los 10 JSON de Lighthouse, axe, capturas e `informe.html`.
- Comparación visual antes y después: `lanza-proof/data/comparaciones/45564a_vs_5e0857/`.
- Copia de todo lo anterior en `ARIOT-PORTFOLIO-REVIEW.zip`.

## Producción, 12 de diciembre de 2026

Medianas de 5 corridas de Lighthouse sobre `https://ariot117.vercel.app/` con Lanza Proof (proyecto `ariot-portafolio-produccion`, aislamiento bwrap).

| Métrica | Sitio previo (`29b378`) | Renovación con intro de 6 s (`18373c`) | Intro de 1 s (`3cee0e`, commit `7ac401f`) |
|---|---|---|---|
| Rendimiento móvil | 87 | 80 | 91 |
| LCP móvil | 2.98 s | 2.84 s | 1.93 s |
| TBT móvil | 329 ms | 324 ms | 332 ms |
| Rendimiento escritorio | 99 | 77 | 100 |
| SEO | 91 | 100 | 100 |
| Accesibilidad | 100 | 100 | 100 |
| Incidencias (c/a/m/b) | 24 (0/0/12/12) | 14 (0/0/5/9) | 10 (0/0/1/9) |

La intro completa tapaba la página unos 6 s, y en celular con CPU limitada el contenido aparecía hasta los ~13 s (Speed Index 9.5 s). Con la intro automática de 1 s se recupera y supera al sitio previo. La versión completa sigue disponible desde el botón «Ver la intro otra vez» del pie de página. La sección Método muestra estas cifras de producción.
