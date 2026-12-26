import {
  CanvasTexture,
  DirectionalLight,
  HemisphereLight,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene as ThreeScene,
  Sprite,
  SpriteMaterial,
  Vector3,
  WebGLRenderer,
} from 'three'
import { createFigure } from './figure'
import { clamp01, T } from './reveal'
import { VIEW } from './tagPaths'

export interface Scene {
  render(t: number, tip: { x: number; y: number; painting: boolean }, blink?: boolean): void
  dispose(): void
}

const FOV = 18
/** Posición final, a la derecha de la firma (coordenadas del lienzo). */
const END_X = 840 - VIEW.w / 2

const ease = (v: number) => v * v * (3 - 2 * v)
const mix = (a: number, b: number, p: number) => a + (b - a) * p

/** Mancha radial para la sombra de contacto y la nube del spray. */
function dot(color: string) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const g = canvas.getContext('2d')!
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32)
  grad.addColorStop(0, `rgb(${color} / 1)`)
  grad.addColorStop(1, `rgb(${color} / 0)`)
  g.fillStyle = grad
  g.fillRect(0, 0, 64, 64)
  return new CanvasTexture(canvas)
}

export function createScene(host: HTMLElement, redraw: () => void): Scene {
  const renderer = new WebGLRenderer({ alpha: true, antialias: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  host.appendChild(renderer.domElement)

  // El plano z=0 coincide exactamente con el viewBox de la firma
  const camera = new PerspectiveCamera(FOV, VIEW.w / VIEW.h, 100, 6000)
  const centerY = VIEW.floor - VIEW.h / 2
  camera.position.set(0, centerY, VIEW.h / 2 / Math.tan((FOV * Math.PI) / 360))

  const scene = new ThreeScene()
  const key = new DirectionalLight('#fff4e6', 1.9)
  key.position.set(500, 900, 900)
  const rim = new DirectionalLight('#cdd8ff', 1.6)
  rim.position.set(-700, 500, -200)
  // Relleno bajo y de frente: levanta la mitad baja de la cara
  const fill = new DirectionalLight('#ffe6dc', 0.55)
  fill.position.set(-100, -150, 900)
  scene.add(new HemisphereLight('#ffffff', '#b49c96', 1.5), key, rim, fill)

  const figure = createFigure()
  scene.add(figure.root)

  const shadowMap = dot('14 14 16')
  const shadow = new Mesh(new PlaneGeometry(300, 190), new MeshBasicMaterial({ map: shadowMap, transparent: true, opacity: 0.4, depthWrite: false }))
  shadow.rotation.x = -Math.PI / 2
  const mistMap = dot('42 71 154')
  const mist = new Sprite(new SpriteMaterial({ map: mistMap, transparent: true, depthWrite: false }))
  scene.add(shadow, mist)

  const nozzle = new Vector3()

  // El lienzo llega hasta el borde de la pantalla aunque la caja no, para que entre desde fuera
  let enterX = 0
  const fit = () => {
    const { clientWidth: w, clientHeight: h } = host
    const extra = Math.max(0, Math.floor(document.body.getBoundingClientRect().right - host.getBoundingClientRect().right))
    renderer.setSize(w + extra, h)
    camera.setViewOffset(w, h, 0, 0, w + extra, h)
    enterX = VIEW.w / 2 + (extra / (w || 1)) * VIEW.w + 150
  }
  const resize = new ResizeObserver(() => {
    fit()
    redraw()
  })
  resize.observe(host)
  // El lienzo llega al borde de la página, que cambia aunque la caja no
  resize.observe(document.body)
  fit()
  renderer.domElement.addEventListener('webglcontextrestored', redraw)

  return {
    render(t, tip, blink = false) {
      const world = { x: tip.x - VIEW.w / 2, y: VIEW.floor - tip.y }
      const paintX = world.x + 138
      const startX = 28 - VIEW.w / 2 + 138
      let x: number
      if (t < T.walk) x = mix(enterX, startX, 1 - (1 - t / T.walk) ** 1.6)
      else if (t < T.shake) x = startX
      else if (t < T.paint) x = paintX
      else x = mix(figure.paintedX, END_X, ease(clamp01((t - T.paint) / (T.back - T.paint))))
      if (t < T.paint) figure.paintedX = x

      nozzle.set(world.x, world.y, 0)
      figure.pose({ t, x, nozzle, blink })
      shadow.position.set(x, 1, figure.root.position.z)

      mist.visible = tip.painting && t < T.paint
      mist.position.copy(nozzle)
      mist.scale.setScalar(46 + Math.sin(t * 40) * 6)
      renderer.render(scene, camera)
    },
    dispose() {
      resize.disconnect()
      scene.traverse((o) => {
        if (o instanceof Mesh) {
          o.geometry.dispose()
          o.material.dispose()
        }
      })
      mist.material.dispose()
      shadowMap.dispose()
      mistMap.dispose()
      renderer.domElement.removeEventListener('webglcontextrestored', redraw)
      renderer.dispose()
      renderer.forceContextLoss()
      renderer.domElement.remove()
    },
  }
}
