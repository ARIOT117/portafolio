# Despliegue

Corte: 12 de diciembre de 2026. Este documento explica cómo se publica el portafolio y qué revisar antes y después. Publicar en `main` requiere la aprobación de Diego.

## Cómo se publica hoy

- Hosting: Vercel, proyecto conectado al repositorio `ARIOT117/portafolio`.
- Cada push a `main` genera un despliegue de producción en `https://ariot117.vercel.app`. El dominio `ariot.vercel.app` no es de este proyecto (responde 404).
- Es un sitio estático: Vercel ejecuta `npm run build` (`tsc -b && vite build`) y sirve la carpeta `dist/`. No hay funciones ni variables de entorno.
- Producción en el corte: `main` con la renovación, el caso de Mi Linux, Lin solo dentro de ese caso y la intro automática de 1 s (desde `7ac401f`). La versión previa a la renovación era `aab0f59`.

## Qué genera el build

| Salida | Qué es |
|---|---|
| `dist/index.html` y `dist/en/index.html` | Home en español e inglés, con su `<head>` propio |
| `dist/p/<slug>/index.html` y `dist/en/p/<slug>/index.html` | Una página por proyecto e idioma (8 × 2) con título, descripción, canonical, hreflang y Open Graph |
| `dist/sitemap.xml` | 18 URL con alternativas `es`/`en` |
| `dist/robots.txt` | Copiado de `public/robots.txt` |
| `dist/assets/` | JS y CSS con hash; chunks aparte para React, router y motion, y uno por layout de proyecto |

El HTML por ruta lo escribe el plugin `seoPages` de `vite.config.ts` al cerrar el build, a partir de `src/content/projects.ts` y de los diccionarios `src/i18n/es.ts` y `en.ts`.

## Rutas y caché (`vercel.json`)

- `/en` va a `/en/index.html`.
- `/p/:slug` y `/en/p/:slug` van a su `index.html` solo para los 8 slugs reales. Una prueba (`src/content/projects.test.ts`) falla si la lista de `vercel.json` no coincide con `projects`.
- Todo lo demás cae en la SPA (`/index.html`), salvo `assets/`, `projects/`, `certificates/`, `robots.txt` y `sitemap.xml`. Un slug inexistente muestra el aviso "No encontré ese proyecto" de la app.
- `assets/`: caché de un año, `immutable`. Imágenes de `projects/` y `certificates/`: una semana con `stale-while-revalidate`.

## Antes de publicar

1. `npm ci`
2. `npm run typecheck`
3. `npm test`
4. `npm run build` y revisar que existan los 18 `index.html`, `sitemap.xml` y `robots.txt`.
5. `npx vite preview` y recorrer `/`, `/en`, `/p/ardang`, `/en/p/lanza`.
6. Auditoría local con Lanza Proof sobre el build servido en `127.0.0.1:4173` (`--allow-local`).

## Publicar (cuando Diego lo apruebe)

1. Fusionar `renovacion-integral` en `main` (merge o PR en GitHub).
2. Push a `main`. Vercel despliega solo.
3. Esperar el estado "Ready" del despliegue en el panel de Vercel.

## Después de publicar

- `https://ariot117.vercel.app/robots.txt` y `/sitemap.xml` deben devolver texto y XML, no la página de la app.
- `/en`, `/p/ardang` y `/en/p/lanza-proof` deben responder 200 con su `<title>` propio (ver código fuente).
- `/p/no-existe` debe mostrar el aviso de la app.
- Repetir la auditoría externa de Lanza Proof sobre producción (proyecto `ariot-portafolio-produccion`, aislamiento con bwrap) y compararla con la última corrida, `971e01` (2026-12-25, commit `1f770c1`; antes era `3cee0e`).

## Volver atrás

En el panel de Vercel, en Deployments, se promueve el despliegue anterior a producción (el de `622b31c` si falla lo de Mi Linux; el de `aab0f59` para volver al sitio previo a la renovación). No hace falta tocar git. Si además se quiere deshacer en el repositorio, se revierte el merge con `git revert -m 1 <merge>` y se hace push.

## Lo que no se tocó

No se cambiaron DNS, dominios ni la configuración del proyecto en Vercel. No se hizo ningún despliegue durante la renovación.
