/**
 * Importador único del visor de proyectos (chunk propio). Lo comparten App (lazy) y la
 * precarga de layouts: ambos reutilizan la misma promesa, así que no se descarga dos veces.
 */
export const loadProjectView = () => import('.')

/** Empieza a descargar el visor sin montarlo. */
export function preloadProjectView(): void {
  void loadProjectView().catch(() => undefined)
}
