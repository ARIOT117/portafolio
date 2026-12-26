// Captura scripts/miniaturas/index.html a 1440x900 y escribe en public/projects/<slug>/
// miniatura-{es,en} en webp y avif, con los anchos que pide Screen.tsx.
// Necesita la ruta de un Chromium (no es dependencia del proyecto), de preferencia chrome-headless-shell:
//   CHROMIUM=/ruta/al/binario node scripts/miniaturas/generar.mjs
import assert from 'node:assert'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, statSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sharp from 'sharp'

const chromium = process.env.CHROMIUM
assert(chromium, 'Falta CHROMIUM=/ruta/al/binario')
const here = fileURLToPath(new URL('.', import.meta.url))
const tmp = mkdtempSync(join(tmpdir(), 'miniaturas-'))
const slugs = ['ardang', 'lanza-proof', 'lanza', 'milinux', 'eclipse-rojo', 'gym-zong', 'imoney', 'apigym', 'catstore']

for (const slug of slugs) {
  for (const lang of ['es', 'en']) {
    const shot = join(tmp, `${slug}-${lang}.png`)
    const url = `${pathToFileURL(join(here, 'index.html'))}?slug=${slug}&lang=${lang}`
    // La ventana sobra de alto porque el Chromium completo le resta su marco; luego se recorta.
    execFileSync(chromium, ['--headless', '--no-sandbox', '--hide-scrollbars', '--allow-file-access-from-files',
      '--force-device-scale-factor=1', '--window-size=1440,1100', '--virtual-time-budget=5000', `--screenshot=${shot}`, url], { stdio: 'ignore' })
    const full = await sharp(shot).extract({ left: 0, top: 0, width: 1440, height: 900 }).toBuffer()
    for (const width of [640, 960, 1440]) {
      const base = join(here, '../../public/projects', slug, `miniatura-${lang}${width === 1440 ? '' : `-${width}`}`)
      const img = sharp(full).resize({ width })
      await img.clone().webp({ quality: 82, effort: 6 }).toFile(`${base}.webp`)
      await img.clone().avif({ quality: 58, effort: 6 }).toFile(`${base}.avif`)
      for (const ext of ['webp', 'avif']) assert(statSync(`${base}.${ext}`).size < 120_000, `${base}.${ext} pesa más de 120 KB`)
    }
  }
}
rmSync(tmp, { recursive: true })
console.log(`${slugs.length * 2} miniaturas generadas`)
