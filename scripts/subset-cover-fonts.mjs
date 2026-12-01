// Recorta las fuentes de las portadas de carpeta (src/components/Folder/cover.tsx) a los
// caracteres que usan y a los pesos que usa covers.module.css, y las escribe como woff2 en
// src/assets/fonts/cover/. Las referencia src/styles/fonts/covers.css.
// Uso: npm run fonts
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import subsetFont from 'subset-font'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const outDir = join(root, 'src/assets/fonts/cover')
const nm = (p) => join(root, 'node_modules', p)

// ASCII imprimible + acentos del español y signos tipográficos; margen para editar textos.
let text = ''
for (let c = 0x20; c <= 0x7e; c++) text += String.fromCharCode(c)
text += 'áéíóúÁÉÍÓÚñÑüÜ¿¡·—–‘’“”€×→'

const V = '@fontsource-variable'
/** `axes`: instancia de la fuente variable (peso fijo o rango); sin `axes` = fuente estática. */
const fonts = [
  { out: 'fraunces-600', src: `${V}/fraunces/files/fraunces-latin-wght-normal.woff2`, axes: { wght: 600 } },
  { out: 'fraunces-italic-400', src: `${V}/fraunces/files/fraunces-latin-wght-italic.woff2`, axes: { wght: 400 } },
  { out: 'manrope-600-800', src: `${V}/manrope/files/manrope-latin-wght-normal.woff2`, axes: { wght: { min: 600, max: 800 } } },
  { out: 'figtree-800', src: `${V}/figtree/files/figtree-latin-wght-normal.woff2`, axes: { wght: 800 } },
  { out: 'ibm-plex-mono-400', src: '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2' },
  { out: 'ibm-plex-mono-500', src: '@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff2' },
  { out: 'jetbrains-mono-400', src: '@fontsource/jetbrains-mono/files/jetbrains-mono-latin-400-normal.woff2' },
  { out: 'rajdhani-600', src: '@fontsource/rajdhani/files/rajdhani-latin-600-normal.woff2' },
]

mkdirSync(outDir, { recursive: true })
let before = 0
let after = 0
for (const f of fonts) {
  const src = nm(f.src)
  const buf = await subsetFont(readFileSync(src), text, {
    targetFormat: 'woff2',
    // Solo kerning (+ numerales tabulares); sin hinting: en pantalla ya no aporta.
    keepFeatures: ['kern', 'tnum'],
    noHinting: true,
    ...(f.axes ? { variationAxes: f.axes } : {}),
  })
  writeFileSync(join(outDir, `${f.out}.woff2`), buf)
  before += statSync(src).size
  after += buf.length
  console.log(`${f.out}.woff2  ${(buf.length / 1024).toFixed(1)} kB`)
}
console.log(`Total: ${(before / 1024).toFixed(1)} kB -> ${(after / 1024).toFixed(1)} kB`)
