import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import react from '@vitejs/plugin-react'
import type { Plugin } from 'vite'
import { defineConfig } from 'vitest/config'
import { GITHUB_URL, LINKEDIN_URL } from './src/content/contact.ts'
import { projects } from './src/content/projects.ts'
import { en } from './src/i18n/en.ts'
import { es } from './src/i18n/es.ts'

/** Precarga la fuente Geist (latin) con su nombre hashed: es la del texto de la home. */
function preloadGeist(): Plugin {
  return {
    name: 'preload-geist-latin',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        const file = Object.keys(ctx.bundle ?? {}).find((f) => /geist-latin-wght-normal-.*\.woff2$/.test(f))
        if (!file) return []
        return [
          { tag: 'link', attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href: `/${file}` }, injectTo: 'head' },
        ]
      },
    },
  }
}

const SITE = 'https://ariot117.vercel.app'
const dicts = { es, en }
type L = 'es' | 'en'
const OWNER = 'Diego Esparza (ARIOT117)'
const LOCALE = { es: 'es_MX', en: 'en_US' }
const JOB = { es: 'Estudiante de Ingeniería de Software', en: 'Software Engineering student' }
const KNOWS = ['Python', 'TypeScript', 'React', 'Node.js', 'SQLite', 'Playwright']
const esc = (v: string) => v.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Ruta pública de una página en un idioma: `/`, `/p/x`, `/en`, `/en/p/x`. */
const urlPath = (lang: L, path: string) => (lang === 'en' ? (path === '/' ? '/en' : `/en${path}`) : path)

/** Tras el build escribe un index.html por ruta (con su propio <head>), sitemap.xml y robots ya viene de public/. */
function seoPages(): Plugin {
  return {
    name: 'seo-pages',
    apply: 'build',
    closeBundle() {
      const dist = join(process.cwd(), 'dist')
      const base = readFileSync(join(dist, 'index.html'), 'utf8')
      const paths = ['/', ...projects.map((p) => `/p/${p.slug}`)]
      const entries: string[] = []

      for (const path of paths) {
        const project = projects.find((p) => `/p/${p.slug}` === path)
        for (const lang of ['es', 'en'] as L[]) {
          const d = dicts[lang]
          const text = project ? (d as unknown as Record<string, { name: string; summary: string }>)[project.i18nKey]! : null
          const title = text ? `${text.name} · ${OWNER}` : d.meta.title
          const description = text ? text.summary : d.meta.description
          const url = SITE + urlPath(lang, path)
          const other: L = lang === 'es' ? 'en' : 'es'
          const person = {
            '@context': 'https://schema.org',
            '@type': 'Person',
            name: 'Diego Esparza',
            alternateName: 'ARIOT117',
            url,
            jobTitle: JOB[lang],
            address: { '@type': 'PostalAddress', addressLocality: 'Chihuahua', addressCountry: 'MX' },
            sameAs: [GITHUB_URL, LINKEDIN_URL],
            knowsAbout: KNOWS,
          }
          const head = [
            `<title>${esc(title)}</title>`,
            `<meta name="description" content="${esc(description)}" />`,
            `<link rel="canonical" href="${url}" />`,
            `<link rel="alternate" hreflang="es" href="${SITE + urlPath('es', path)}" />`,
            `<link rel="alternate" hreflang="en" href="${SITE + urlPath('en', path)}" />`,
            `<link rel="alternate" hreflang="x-default" href="${SITE + urlPath('es', path)}" />`,
            `<meta property="og:title" content="${esc(title)}" />`,
            `<meta property="og:description" content="${esc(description)}" />`,
            `<meta property="og:url" content="${url}" />`,
            `<meta property="og:locale" content="${LOCALE[lang]}" />`,
            `<meta property="og:locale:alternate" content="${LOCALE[other]}" />`,
            ...(project ? [] : [`<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`]),
          ].join('\n    ')
          const html = base
            .replace('<html lang="es">', `<html lang="${lang}">`)
            .replace(/<title>[^<]*<\/title>\s*/, '')
            .replace(/<meta\s+(?:name|property)="(?:description|og:title|og:description|og:url|og:locale|og:locale:alternate)"[^>]*>\s*/g, '')
            .replace('</head>', `    ${head}\n  </head>`)
          const file = join(dist, urlPath(lang, path), 'index.html')
          mkdirSync(dirname(file), { recursive: true })
          writeFileSync(file, html)
          if (lang === 'es') entries.push(path)
        }
      }

      const loc = (lang: L, path: string) => `<xhtml:link rel="alternate" hreflang="${lang}" href="${SITE + urlPath(lang, path)}" />`
      const urls = entries.flatMap((path) =>
        (['es', 'en'] as L[]).map(
          (lang) => `  <url>\n    <loc>${SITE + urlPath(lang, path)}</loc>\n    ${loc('es', path)}\n    ${loc('en', path)}\n  </url>`,
        ),
      )
      writeFileSync(
        join(dist, 'sitemap.xml'),
        `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
      )
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), preloadGeist(), seoPages()],
  build: {
    rolldownOptions: {
      output: {
        // Librerías en chunks propios: se cachean aparte y un deploy de la app no las invalida.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/, priority: 30 },
            { name: 'router', test: /node_modules[\\/]react-router[\\/]/, priority: 20 },
            { name: 'motion', test: /node_modules[\\/](motion|framer-motion|motion-dom|motion-utils)[\\/]/, priority: 10 },
          ],
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
})
