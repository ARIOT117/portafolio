// Graba al muñeco para los navegadores sin WebGL: escribe muneco.webm (VP9 con alfa) y muneco.webp
// (cuadro final) en src/components/Tag/. Volver a correrlo si cambian figure.ts, scene.ts, reveal.ts o tagPaths.ts.
// Necesita ffmpeg y, sin ser dependencias del proyecto, un Chromium y playwright-core:
//   CHROMIUM=/ruta/al/binario PLAYWRIGHT=/ruta/a/playwright-core/index.mjs node scripts/muneco/generar.mjs
import assert from 'node:assert'
import { execFileSync } from 'node:child_process'
import { mkdtempSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import sharp from 'sharp'
import { createServer } from 'vite'
import { T } from '../../src/components/Tag/reveal.ts'

const { CHROMIUM, PLAYWRIGHT } = process.env
assert(CHROMIUM && PLAYWRIGHT, 'Faltan CHROMIUM=/ruta/al/binario y PLAYWRIGHT=/ruta/a/playwright-core/index.mjs')
const { chromium } = await import(pathToFileURL(PLAYWRIGHT))
const out = fileURLToPath(new URL('../../src/components/Tag/', import.meta.url))
const tmp = mkdtempSync(join(tmpdir(), 'muneco-'))
const FPS = 30
const last = Math.round(T.end * FPS)
// 16 px de aire a la derecha de la caja: ahí asoma el codo. Tag.module.css estira el video igual (1216/1200)
const WIDTH = 1216

const server = await createServer({ root: fileURLToPath(new URL('../../', import.meta.url)) })
await server.listen()
const browser = await chromium.launch({ executablePath: CHROMIUM, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] })
try {
  const page = await browser.newPage({ viewport: { width: WIDTH, height: 912 }, deviceScaleFactor: 1 })
  await page.goto(`${server.resolvedUrls.local[0]}scripts/muneco/index.html`)
  await page.waitForFunction(() => window.capture)
  let png
  for (let i = 0; i <= last; i++) {
    const url = await page.evaluate((t) => window.capture(t), Math.min(T.end, i / FPS))
    png = Buffer.from(url.slice(url.indexOf(',') + 1), 'base64')
    writeFileSync(join(tmp, `${String(i).padStart(3, '0')}.png`), png)
  }
  assert.deepStrictEqual((await sharp(png).metadata()).width, WIDTH)
  assert.strictEqual((await sharp(png).ensureAlpha().raw().toBuffer())[3], 0, 'El fondo no salió transparente')
  await sharp(png).webp({ quality: 82, alphaQuality: 90, effort: 6 }).toFile(join(out, 'muneco.webp'))
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', join(tmp, '%03d.png'),
    // La matriz va declarada para que el navegador no la adivine y cambie los colores
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuva420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:v', 'libvpx-vp9', '-auto-alt-ref', '0', '-b:v', '0', '-crf', '46', '-deadline', 'good', '-cpu-used', '1', join(out, 'muneco.webm')])
  assert(statSync(join(out, 'muneco.webm')).size < 500_000, 'El video pasa de 500 KB: sube -crf')
} finally {
  await browser.close()
  await server.close()
  rmSync(tmp, { recursive: true, force: true })
}
