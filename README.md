# Portafolio de Diego Esparza (ARIOT117)

Sitio personal publicado en https://ariot117.vercel.app. Muestra nueve proyectos como carpetas sobre una mesa de trabajo. Cuatro de ellos (ARDANG, Lanza Proof, Lanza y Mi Linux) tienen caso de estudio completo. Está en español y en inglés, con el inglés en `/en`.

## Correr el proyecto

Necesitas Node 22 o más reciente.

```
npm install
npm run dev        # servidor de desarrollo en http://localhost:5173
npm test           # Vitest con jsdom
npm run typecheck  # TypeScript sin emitir
npm run build      # tsc -b y vite build, deja todo en dist/
npm run preview    # sirve dist/ como lo serviría Vercel
```

`npm run images` regenera las variantes AVIF y WebP de `public/projects/`. `npm run fonts` recorta las fuentes de las portadas a los caracteres que usan.

El sitio no usa variables de entorno ni tiene backend.

## Cómo está hecho

- Vite 8, React 19, TypeScript estricto y react-router.
- CSS Modules con los tokens en `src/styles/tokens.css`. Papel `#f8f6f1`, tinta `#16150f`, acento ultramar `#2a479a`, tipografías Geist y Geist Mono.
- `motion/react` para la intro, la entrada de las secciones al hacer scroll y el carrusel. Todo respeta `prefers-reduced-motion`.

Carpetas que conviene conocer:

| Ruta | Qué hay |
|---|---|
| `src/content/` | Textos y datos: proyectos, casos de estudio (`cases.ts`), perfil y método (`home.ts`), constancias y contacto. Todo texto visible está aquí en ES y EN. |
| `src/i18n/` | Idioma según la URL (`/en` o sin prefijo) y textos de la interfaz. |
| `src/components/Intro/` | La intro de plano de taller. |
| `src/components/layouts/` | Un layout por proyecto. `CaseLayout` sirve a los cuatro casos de estudio. |
| `src/components/case/` | Piezas de los casos: ficha, decisiones, retos, límites, diagrama, galería. |
| `src/components/Lin/` | Lin, la mascota de Mi Linux: cruza la home una vez por visita, se oculta desde el Footer y saluda en su caso. Arte en `src/assets/lin/` (con permiso de Christian Estrada; ver `NOTICE.md`). |
| `src/components/motion/` | `ScrollScene` y `Build`, las entradas al hacer scroll. |
| `public/projects/<slug>/` | Capturas e imágenes de cada proyecto. |

## Rutas y SEO

Hay 20 rutas con HTML propio: la home y los nueve proyectos (`/p/<slug>`), en español y en inglés. El plugin `seoPages` de `vite.config.ts` escribe un `index.html` por ruta al terminar el build, con título, descripción, canonical, hreflang y Open Graph, y genera `sitemap.xml`. La home lleva además JSON-LD de tipo Person.

`vercel.json` reescribe esas rutas a su HTML. Si agregas un proyecto, súmalo a la lista de slugs de `vercel.json`; una prueba falla si la lista no coincide con `src/content/projects.ts`.

## Documentos

| Archivo | Para qué |
|---|---|
| `DESIGN.md` | Sistema visual: tokens, tipografía, retícula, componentes. |
| `MOTION_DESIGN.md` | Intro, entradas al hacer scroll, tiempos y movimiento reducido. |
| `PROJECT_CASE_STUDIES.md` | Los tres casos de estudio y de dónde sale cada dato. |
| `ASSET_INVENTORY.md` | Cada imagen del sitio, de dónde viene y cuáles son generadas. |
| `QA_REPORT.md` | Pruebas en Chromium, Firefox y WebKit, accesibilidad y teclado. |
| `PERFORMANCE_REPORT.md` | Lighthouse y Lanza Proof antes y después. |
| `DEPLOYMENT.md` | Cómo se publica, qué revisar antes y cómo regresar a la versión anterior. |

## Imágenes generadas

Los casos de ARDANG y Lanza Proof tienen cada uno una imagen de ambiente generada con ElevenLabs. Su pie de foto dice que es una imagen ilustrativa generada con IA, y `ASSET_INVENTORY.md` las registra con su prompt. Se generó una tercera para Lanza y no se usó. Todas las demás imágenes son capturas de los proyectos.

## Publicar

Vercel publica `main`. No se publica nada sin la aprobación de Diego. Los pasos están en `DEPLOYMENT.md`.
