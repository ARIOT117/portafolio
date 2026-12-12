import vercel from '../../vercel.json'
import { projects } from './projects'

describe('projects', () => {
  it('tiene 9 proyectos ordenados por madurez y relevancia', () => {
    expect(projects.map((p) => p.slug)).toEqual([
      'ardang',
      'lanza-proof',
      'lanza',
      'milinux',
      'eclipse-rojo',
      'gym-zong',
      'imoney',
      'apigym',
      'catstore',
    ])
  })

  it('cada proyecto tiene slug único y sus links son https (los privados no tienen)', () => {
    const slugs = projects.map((p) => p.slug)
    expect(new Set(slugs).size).toBe(slugs.length)
    for (const p of projects) {
      for (const l of p.links) expect(l.href).toMatch(/^https:\/\//)
    }
  })

  it('los rewrites de vercel.json listan exactamente los slugs de projects', () => {
    const expected = projects.map((p) => p.slug).sort()
    const sources = vercel.rewrites.map((r) => r.source).filter((s) => s.includes('/p/:slug('))
    expect(sources).toHaveLength(2)
    for (const s of sources) expect(s.match(/:slug\(([^)]+)\)/)![1]!.split('|').sort()).toEqual(expected)
  })
})
