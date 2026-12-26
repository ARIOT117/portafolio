# Inventario de activos

Corte: 10 de diciembre de 2026. Rama `renovacion-integral`.

Regla que se siguió: las capturas de productos salen de los productos reales (o de su demo con datos ficticios). Lo generado con IA se usa solo como ambiente, siempre rotulado en pantalla como «Imagen ilustrativa generada con IA», y nunca como foto de Diego, de un cliente, de una oficina o de un producto.

## 1. Generados con ElevenLabs

Dirección artística común: bodegón editorial sobre papel, luz de una sola fuente, sin texto legible, sin personas, sin pantallas encendidas ni logotipos. Cada imagen toma la paleta del proyecto que acompaña (grafito y ocre de ARDANG; papel, tinta y un punto lima para Lanza Proof). Encuadre horizontal con el sujeto a la derecha para dejar aire al texto.

Se usó la cuenta de ElevenLabs de Diego con los créditos que ya tenía. Se generó una sola toma por imagen (sin variaciones ni reintentos). Costo total: 285 créditos (3 × 95). No se compraron créditos ni se cambió el plan.

| Archivo en el proyecto | Propósito | Modelo | Resolución | Formato servido | Créditos | ¿Se usa? |
|---|---|---|---|---|---|---|
| `public/projects/ardang/ambiente.webp` (+ `-640/-960.webp`, `.avif`) | Ambiente del caso ARDANG («Sala de lectura») | `gpt-image-2.5-sunburst` | 1280×720 | AVIF y WebP responsivos | 95 | Sí, en la galería del caso, rotulada |
| `public/projects/lanza-proof/ambiente.webp` (+ variantes) | Ambiente del caso Lanza Proof («mesa de pruebas») | `gpt-image-2.5-sunburst` | 1280×720 | AVIF y WebP responsivos | 95 | Sí, en la galería del caso, rotulada |
| (no se copió al proyecto) | Ambiente para el caso Lanza («taller de noche») | `gpt-image-2.5-sunburst` | 1280×720 | — | 95 | No. Al revisarla, el propio sitio publicado de Lanza ya cumple esa función con material real; se prefirió la captura del producto |

### Prompts exactos

**ARDANG**
> Editorial still-life photograph for a software case study header. Scene: a warm graphite desk at night. Subject: a neat stack of blank paper index cards and an open notebook with blank cream pages, one card slightly pulled out with a thin ochre paper tab. Light: a single brass reading lamp casting a soft warm pool of light from the upper left, the rest of the frame falls into deep graphite shadow. Palette: graphite #16151A, bone white #ECE6DA, archival ochre #D9A441, a hint of verdigris. Lens: 50mm, three-quarter overhead view, shallow depth of field, fine paper texture visible. Composition: subject in the right half, calm negative space on the left, wide horizontal framing that survives a 16:9 crop. Constraints: no readable text or letters anywhere, no people, no hands, no screens, no logos, no brand marks, no watermark.

**Lanza Proof**
> Editorial still-life photograph for a software quality-assurance case study header. Scene: a pale warm paper surface on a backlit light table in a calm studio. Subject: several printed proof sheets of an abstract web page layout (grey rectangles and lines only, no readable text), overlapped and slightly offset, with thin black crop marks and registration targets at their corners, a brass magnifying loupe resting on one sheet, a steel ruler alongside. One sheet carries a small lime-green #C4F24A paper sticker dot as the only accent. Light: soft even daylight from above plus the glow of the light table, gentle shadows. Palette: warm paper #F8F6F1, ink #16150F, ultramarine pencil line #2A479A, one lime dot. Lens: 50mm, three-quarter overhead, shallow depth of field. Composition: subject in the right half, quiet negative space on the left, wide horizontal framing that survives a 16:9 crop. Constraints: no readable text or letters anywhere, no people, no hands, no screens, no logos, no watermark.

**Lanza (no usada)**
> Editorial still-life photograph for a web studio case study header. Scene: a small software workshop at night, near-black desk surface #0A0A0B. Subject: hand-drawn paper wireframe sketches of mobile and desktop web pages (boxes and lines only, no readable text) pinned and laid on the desk, a pencil, a closed laptop seen only as a dark edge. Light: a single lime-green #C4F24A task lamp glow grazing the paper from the right, everything else in deep shadow with soft falloff. Palette: near-black, warm paper, one lime light. Lens: 35mm, low three-quarter angle, shallow depth of field, visible paper grain. Composition: subject in the right half, dark negative space on the left, wide horizontal framing that survives a 16:9 crop. Constraints: no readable text or letters anywhere, no people, no hands, no glowing screens, no logos, no watermark.

### Licencia y condiciones

Las imágenes se generaron con la cuenta de pago de Diego. Las condiciones de uso las fijan los términos de ElevenLabs y del proveedor del modelo vigentes al 10 de diciembre de 2026; no se revisaron con asesoría legal. Se usan como ilustración dentro del portafolio personal, rotuladas.

### Lo que se evaluó y no se generó

- **Video y loops.** Un loop de fondo en el hero rompería la identidad de papel y costaría rendimiento en equipos sin GPU. La intro se resolvió con SVG y CSS (ver `MOTION_DESIGN.md`).
- **Diseño sonoro.** No hay audio automático. Un sonido opcional obligaba a añadir un control más y peso a la primera carga, para una intro que se ve una vez por sesión. Se descartó.
- **Texturas.** El papel ya es un color plano del sistema; una textura en mapa de bits subiría el peso de cada pantalla sin aportar lectura.

## 2. Capturas de productos (reales)

| Archivo | Origen | Datos | Notas |
|---|---|---|---|
| `public/projects/ardang/{conversacion,codigo,memoria,estado,vacio,fuentes}.webp` | Capturas oficiales de ARDANG 2.0 (`docs/ardang2/capturas/` del repo privado), 1440×900 | Bóveda sintética de jardinería y el código del propio ARDANG | Revisadas a ojo: sin rutas personales ni datos de la bóveda real |
| `public/projects/lanza/{inicio,diagnostico}.webp` | Captura propia del sitio publicado `www.lanzaiacuu.com`, 1440×900, 10 dic 2026 | Públicos | La foto de fondo del sitio es ilustrativa y el sitio lo declara |
| `public/projects/lanza/{en-movil,diagnostico-movil}.webp` | Captura propia del sitio publicado, 390×844 a 2x | Públicos | |
| `public/projects/lanza/antes-despues.webp` | Montaje del paquete de revisión de Lanza (`lanza-release-review/antes-despues/`), 2880×970 | Públicos | Mismo tamaño de ventana antes y después |
| `public/projects/lanza-proof/{informe-lanza,lighthouse-lanza}.webp` | Ya publicadas por Lanza en su sitio (`/casos/`) | Informe de un build local, sin datos personales | 880 px de ancho |
| `public/projects/milinux/{bienvenida,archivos,plan-restauracion,verificacion}.webp` | Capturas reales de Mi Linux Migration (`design/app-renders/real/` de milinux-migration: 01, 07, 14 y 16), recortadas el borde negro de la ventana (930×563; la última 930×300) | Sintéticos (carpetas Documents y Pictures de prueba, destino `root`); sin rutas ni nombres personales | Se ve `logins.json` como ejemplo de archivo que no se copia |
| `public/projects/milinux/logo.svg` | Logo de Mi Linux en lavanda, del kit de marca (`assets/logo/mi-linux-logo-lavanda.svg`) | Arte de Christian Estrada | Se usa con su permiso; no está bajo licencia abierta |
| `src/assets/lin/idle.svg`, `public/projects/milinux/lin/*.png` y `src/components/Lin/NOTICE.md` | Lin, la mascota de Mi Linux, del kit de marca: `idle.svg` copiado tal cual (portada de la carpeta); sprites en pixel art (mudanza, hola, asomada, codeando, error) del kit nuevo, copiados sin cambios; todavía no es la versión final | Arte de Christian Estrada | Se usa con su permiso por escrito (11 dic 2026). No está bajo MPL-2.0 ni CC0; no se reutiliza fuera de Mi Linux. Las tipografías de Mi Linux no se usan ni se copian |

Los activos de los cinco proyectos anteriores (Eclipse Rojo, Gym Zong, ApiGym, iMoney, CATSTORE) no cambiaron.

## 3. Formatos y optimización

`npm run images` (`scripts/optimize-images.mjs`) genera AVIF y variantes WebP por ancho y escribe `src/content/imageVariants.json`, que usa el componente `Picture`. Se agregaron los anchos de origen 1280 (variantes 640 y 960) y 2880 (variantes 960 y 1440).

## 4. Miniaturas del anillo (25 dic 2026)

`public/projects/<slug>/miniatura-{es,en}.{webp,avif}` y sus variantes `-640` y `-960`, para los nueve proyectos. Son composiciones propias en HTML, CSS y SVG, sin IA ni fotos descargadas. La fuente está en `scripts/miniaturas/index.html` y se regeneran con `CHROMIUM=/ruta/al/binario node scripts/miniaturas/generar.mjs`. Usan material ya inventariado (capturas, logos, foto de fondo del sitio de Lanza, textura de Marte, gato de la portada de CATSTORE, figura SVG de ApiGym y el sprite `mudanza` de Lin, escalado sin redibujar y con el permiso descrito arriba). La cita de ARDANG sale de la bóveda ficticia (traducida en la versión EN) y el «100» de Lanza Proof es el de su informe de Lighthouse sobre un build local.
