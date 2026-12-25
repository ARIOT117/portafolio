/**
 * Estado, tipo y año de cada proyecto. Vive aparte de cases.ts para que el índice de la home
 * no arrastre los textos completos de los casos (van en el chunk de los layouts).
 */
import type { Bi, CaseStatus } from './cases'
import type { ProjectSlug } from './projects'

export const caseMeta: Record<ProjectSlug, { status: CaseStatus; type: Bi<string>; year: string }> = {
  'ardang': {
    status: {
      kind: 'development',
      label: { es: 'En desarrollo · v2.0', en: 'In development · v2.0' },
      detail: {
        es: 'Versión 2.0 cerrada como candidata el 10 de diciembre de 2026. Corre en mi computadora; no hay instalador público.',
        en: 'Version 2.0 closed as a candidate on December 10, 2026. It runs on my machine; there is no public installer.',
      },
    },
    type: { es: 'Producto propio', en: 'Personal product' },
    year: '2026',
  },
  'lanza-proof': {
    status: {
      kind: 'internal',
      label: { es: 'v0.1 · uso propio', en: 'v0.1 · for my own use' },
      detail: {
        es: 'La uso en mi computadora para revisar entregas; no es un servicio público. Revisó la renovación de Lanza y este portafolio.',
        en: 'I run it on my machine to review deliveries; it is not a public service. It reviewed the Lanza redesign and this portfolio.',
      },
    },
    type: { es: 'Herramienta interna', en: 'Internal tool' },
    year: '2026',
  },
  'lanza': {
    status: {
      kind: 'production',
      label: { es: 'En producción', en: 'In production' },
      detail: {
        es: 'Publicado en lanzaiacuu.com desde el 10 de diciembre de 2026. La recepción de formularios y el panel siguen cerrados a propósito.',
        en: 'Live at lanzaiacuu.com since December 10, 2026. Form intake and the admin panel stay closed on purpose.',
      },
    },
    type: { es: 'Sitio comercial', en: 'Business website' },
    year: '2026',
  },
  'milinux': {
    status: {
      kind: 'development',
      label: { es: 'Vista previa · Migration en RC privada', en: 'Preview · Migration in private RC' },
      detail: {
        es: 'milinux.app está en vista previa con lista de espera. Migration es una Release Candidate privada (0.9.0-rc.2), sin publicar, sin usuarios y probada solo en máquinas virtuales.',
        en: 'milinux.app is a preview with a waitlist. Migration is a private Release Candidate (0.9.0-rc.2), unpublished, with no users and tested only in virtual machines.',
      },
    },
    type: { es: 'Plataforma de Christian Estrada · Migration es mío', en: 'Christian Estrada\'s platform · Migration is mine' },
    year: '2026',
  },
  'eclipse-rojo': {
    status: {
      kind: 'production',
      label: { es: 'Publicado · premiado', en: 'Live · awarded' },
      detail: {
        es: 'Se juega en el navegador. 1er lugar en la sede local de NASA Space Apps 2026; la etapa global no tiene resultado todavía.',
        en: 'Playable in the browser. 1st place at the local NASA Space Apps 2026 venue; the global stage has no result yet.',
      },
    },
    type: { es: 'Hackatón · equipo', en: 'Hackathon · team' },
    year: '2026',
  },
  'gym-zong': {
    status: {
      kind: 'development',
      label: { es: 'En desarrollo', en: 'In development' },
      detail: {
        es: 'Probada en emulador, con flujos automatizados de Maestro. Todavía no está en tienda ni probada en un teléfono real.',
        en: 'Tested on an emulator with automated Maestro flows. Not in a store yet and not tested on a real phone.',
      },
    },
    type: { es: 'Producto propio', en: 'Personal product' },
    year: '2026',
  },
  'apigym': {
    status: {
      kind: 'offline',
      label: { es: 'API fuera de línea', en: 'API offline' },
      detail: {
        es: 'El servidor en Railway dejó de responder en diciembre de 2026. El repositorio sigue público.',
        en: 'The Railway server stopped responding in December 2026. The repository is still public.',
      },
    },
    type: { es: 'Proyecto de equipo', en: 'Team project' },
    year: '2026',
  },
  'imoney': {
    status: {
      kind: 'demo',
      label: { es: 'Demo pública', en: 'Public demo' },
      detail: {
        es: 'La demo web está en línea con datos de ejemplo. La app móvil es un proyecto escolar del equipo.',
        en: 'The web demo is online with sample data. The mobile app is a team school project.',
      },
    },
    type: { es: 'Proyecto escolar · equipo', en: 'School project · team' },
    year: '2026',
  },
  'catstore': {
    status: {
      kind: 'demo',
      label: { es: 'Muestra sin servidor', en: 'Demo without a server' },
      detail: {
        es: 'Entrega universitaria. La muestra pública es estática: menú, catálogo, buscador y filtros. Cuentas, carrito y pedidos se programaron en PHP y MySQL (código en el repositorio), pero ahí no están activos.',
        en: 'A university assignment. The public demo is static: menu, catalog, search and filters. Accounts, cart and orders were built in PHP and MySQL (code in the repository), but they are not active there.',
      },
    },
    type: { es: 'Proyecto escolar', en: 'School project' },
    year: '2026',
  },
}
