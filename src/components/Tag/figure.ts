import {
  BoxGeometry,
  BufferGeometry,
  CapsuleGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Group,
  LatheGeometry,
  Mesh,
  MeshStandardMaterial,
  OctahedronGeometry,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
} from 'three'
import { clamp01, T } from './reveal'

const UP = new Vector3(0, 1, 0)
const HEAD_R = 96
const vec = (x: number, y: number, z: number) => new Vector3(x, y, z)
const ease = (v: number) => v * v * (3 - 2 * v)

const vinyl = (color: string, roughness = 0.45) => new MeshStandardMaterial({ color, roughness, side: DoubleSide })
// La luz propia rosada rellena las sombras de la piel para que no salgan cafés
const flesh = (color: string) => new MeshStandardMaterial({ color, roughness: 0.55, emissive: '#96604a', emissiveIntensity: 0.4 })

function add(parent: Group | Mesh, geometry: BufferGeometry, material: MeshStandardMaterial, x = 0, y = 0, z = 0) {
  const mesh = new Mesh(geometry, material)
  mesh.position.set(x, y, z)
  parent.add(mesh)
  return mesh
}

const tube = (points: Vector3[], radius: number) => new TubeGeometry(new CatmullRomCurve3(points), 24, radius, 8)
const lathe = (profile: [number, number][], start = 0, length = Math.PI * 2) =>
  new LatheGeometry(profile.map(([r, y]) => new Vector2(r, y)), 48, start, length)

/** Extremidad de dos tramos: se dobla hacia `bend` y, si no alcanza, se estira (es un juguete). */
function limb(parent: Group, material: MeshStandardMaterial, r1: number, r2: number, total: number) {
  const bone = (top: number, bottom: number) => add(parent, new CylinderGeometry(top, bottom, 1, 20, 1, true), material)
  const upper = bone(r2, r1)
  const lower = bone(r2 * 0.85, r2)
  const joints = [r1, r2, r2 * 0.85].map((r) => add(parent, new SphereGeometry(r, 20, 14), material))
  const elbow = new Vector3()
  const axis = new Vector3()
  const span = (mesh: Mesh, a: Vector3, b: Vector3) => {
    axis.subVectors(b, a)
    const len = axis.length()
    mesh.position.addVectors(a, b).multiplyScalar(0.5)
    mesh.scale.y = len
    mesh.quaternion.setFromUnitVectors(UP, axis.divideScalar(len || 1))
  }
  return (a: Vector3, b: Vector3, bend: Vector3) => {
    const dir = b.clone().sub(a)
    const d = dir.length()
    dir.normalize()
    const out = bend.clone().addScaledVector(dir, -bend.dot(dir)).normalize()
    elbow.addVectors(a, b).multiplyScalar(0.5).addScaledVector(out, Math.sqrt(Math.max(0, (total / 2) ** 2 - (d / 2) ** 2)))
    span(upper, a, elbow)
    span(lower, elbow, b)
    joints[0]!.position.copy(a)
    joints[1]!.position.copy(elbow)
    joints[2]!.position.copy(b)
  }
}

/** Punto en coordenadas de la cabeza: `theta` desde el frente, `phi` desde la coronilla (grados). */
function onHead(theta: number, phi: number, r: number) {
  const a = (theta * Math.PI) / 180
  const b = (phi * Math.PI) / 180
  return vec(Math.sin(b) * Math.sin(a), Math.cos(b) * 1.04, Math.sin(b) * Math.cos(a) * 0.98).multiplyScalar(HEAD_R * r)
}

/** Casquete de fondo: solo tapa el cuero cabelludo y deja libres frente y orejas; el volumen lo dan los mechones. */
function scalpGeometry() {
  const geometry = new SphereGeometry(HEAD_R, 72, 36)
  const position = geometry.getAttribute('position')
  const p = new Vector3()
  for (let i = 0; i < position.count; i++) {
    p.fromBufferAttribute(position, i)
    const theta = Math.abs(Math.atan2(p.x, p.z))
    const limit = theta < 1.4 ? 36 + Math.max(0, theta - 0.25) * 32 : theta < 1.9 ? 73 + (theta - 1.4) * 12 : Math.min(118, 79 + (theta - 1.9) * 80)
    const phi = Math.min(Math.acos(p.y / HEAD_R), (limit * Math.PI) / 180)
    p.copy(onHead((Math.atan2(p.x, p.z) * 180) / Math.PI, (phi * 180) / Math.PI, 1.04))
    position.setXYZ(i, p.x, p.y, p.z)
  }
  geometry.computeVertexNormals()
  return geometry
}

type Strand = [number, number, number][]

/**
 * Líneas de peinado del lado izquierdo, [theta, phi, radio] de la raíz a la punta; la última mete la punta
 * hacia la cabeza para que el borde tenga grosor. Van de la frente a la nuca y la piel del lado es continua.
 */
const STRANDS: Strand[] = [
  // Vuelta de abajo: cierra el canto para que no se vea hueco contra la frente
  [[0, 43, 1.04], [8, 43, 1.03], [15, 50, 1.03], [21, 60, 1.03], [27, 69, 1.03], [34, 73, 1.03], [45, 78, 1.05], [59, 79, 1.13], [54, 78, 1.07]],
  // Canto de la cortina: curva en S que baja hasta el final de la ceja y se abre en la sien
  [[0, 41, 1.09], [8, 40, 1.14], [15, 49, 1.14], [20, 62, 1.13], [25, 73, 1.12], [33, 79, 1.13], [46, 81, 1.17], [60, 80, 1.17], [55, 78, 1.09]],
  [[0, 34, 1.12], [9, 28, 1.22], [23, 33, 1.29], [33, 47, 1.27], [39, 63, 1.23], [47, 76, 1.21], [55, 82, 1.22], [66, 85, 1.2], [60, 83, 1.1]],
  [[0, 21, 1.13], [21, 17, 1.27], [45, 28, 1.33], [58, 46, 1.3], [65, 62, 1.26], [69, 75, 1.23], [73, 87, 1.23], [83, 96, 1.31], [76, 92, 1.11]],
  // Encima de la oreja
  [[0, 9, 1.14], [52, 12, 1.26], [72, 32, 1.31], [83, 52, 1.29], [89, 68, 1.25], [91, 81, 1.24], [92, 91, 1.23], [99, 101, 1.3], [93, 96, 1.08]],
  [[180, 9, 1.14], [112, 20, 1.23], [112, 43, 1.26], [113, 62, 1.23], [113, 79, 1.2], [115, 93, 1.18], [117, 105, 1.18], [122, 115, 1.25], [118, 108, 1.07]],
  // Nuca
  [[180, 22, 1.12], [146, 33, 1.21], [141, 56, 1.22], [139, 76, 1.19], [138, 96, 1.13], [137, 112, 1.1], [135, 126, 1.11], [137, 137, 1.18], [135, 130, 1.02]],
  [[180, 37, 1.09], [180, 49, 1.18], [180, 64, 1.2], [180, 80, 1.17], [180, 97, 1.12], [180, 113, 1.09], [180, 126, 1.09], [180, 137, 1.14], [180, 130, 1.0]],
]

const HAIR_LOW = new Color('#2b170d')
const HAIR_MID = new Color('#4b2c1a')
const HAIR_SHINE = new Color('#7c4e30')

/** Superficie que pasa por todas las líneas de peinado, con surcos en su dirección y reflejo arriba. */
function sheet(strands: Vector3[][], clumps: number, mirrored: boolean) {
  const U = 88
  const V = 34
  const along = strands.map((points) => new CatmullRomCurve3(points).getPoints(V))
  const position: number[] = []
  const color: number[] = []
  const index: number[] = []
  const tone = new Color()
  for (let i = 0; i <= U; i++) {
    const u = i / U
    const across = new CatmullRomCurve3(along.map((points) => points[0]!), false, 'centripetal')
    // Mechones anchos: lomo redondo y surco angosto
    const ridge = Math.abs(Math.sin(u * Math.PI * clumps)) ** 0.45
    for (let j = 0; j <= V; j++) {
      const v = j / V
      across.points = along.map((points) => points[j]!)
      const p = across.getPoint(u)
      const swell = Math.sin(Math.PI * clamp01(v * 0.9 + 0.04))
      // Vetas finas dentro de cada mechón
      const strand = Math.abs(Math.sin(u * Math.PI * clumps * 3)) ** 0.6
      // Hacia la nuca las capas se enciman: unas salen más y bajan más que otras
      const nape = clamp01((u - 0.55) / 0.2)
      const layer = Math.sin(u * 21) * nape * clamp01((v - 0.45) / 0.3)
      p.multiplyScalar(1 + ((ridge - 0.75) * 0.075 * (1 - nape * 0.5) + (strand - 0.65) * 0.022) * swell + layer * 0.045)
      // Puntas desparejas: cada mechón remata a un largo distinto
      p.y += ((1 - ridge ** 3) * 9 * (1 - nape * 0.6) + Math.sin(u * 17 + clumps) * 6) * clamp01((v - 0.55) / 0.3) - layer * 15
      position.push(p.x, p.y, p.z)
      const shine = clamp01((p.y - 40) / 55) * clamp01(1 - Math.abs(v - 0.3) / 0.25) * (p.z > -30 ? 1 : 0.3)
      tone.lerpColors(HAIR_LOW, HAIR_MID, clamp01(ridge * 0.55 + strand * 0.45))
      tone.lerp(HAIR_SHINE, shine * ridge * strand)
      color.push(tone.r, tone.g, tone.b)
      if (i < U && j < V) {
        const k = i * (V + 1) + j
        const n = k + V + 1
        // El espejo invierte las caras: se reordenan para que la de fuera quede al frente en los dos lados
        if (!mirrored) index.push(k, k + 1, n, n, k + 1, n + 1)
        else index.push(k, n, k + 1, n, n + 1, k + 1)
      }
    }
  }
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new Float32BufferAttribute(position, 3))
  geometry.setAttribute('color', new Float32BufferAttribute(color, 3))
  geometry.setIndex(index)
  geometry.computeVertexNormals()
  return geometry
}

/** Mechón: cinta achatada que nace angosta y remata en punta. */
function lock(points: Vector3[], width: number, thickness: number) {
  const curve = new CatmullRomCurve3(points)
  const geometry = new TubeGeometry(curve, 20, 1, 10)
  const position = geometry.getAttribute('position')
  const p = new Vector3()
  const centre = new Vector3()
  const out = new Vector3()
  const side = new Vector3()
  const offset = new Vector3()
  for (let i = 0; i < position.count; i++) {
    const t = Math.floor(i / 11) / 20
    curve.getPointAt(t, centre)
    out.copy(centre).normalize()
    side.crossVectors(curve.getTangentAt(t), out).normalize()
    offset.fromBufferAttribute(position, i).sub(centre)
    const taper = Math.sin(Math.PI * (0.12 + 0.86 * t)) ** 0.7
    p.copy(centre)
      .addScaledVector(side, offset.dot(side) * width * taper)
      .addScaledVector(out, offset.dot(out) * thickness * taper)
    position.setXYZ(i, p.x, p.y, p.z)
  }
  geometry.computeVertexNormals()
  return geometry
}

function addHair(skull: Group, dark: MeshStandardMaterial, sheen: MeshStandardMaterial) {
  add(skull, scalpGeometry(), dark)
  for (const side of [-1, 1]) {
    // Raya corrida hacia un lado; la cortina contraria va más llena
    const full = side < 0 ? 1.025 : 0.98
    const at = ([theta, phi, r]: [number, number, number]) =>
      onHead(side * theta + 8 * Math.max(0, 1 - theta / 60), phi + (side > 0 && theta > 20 ? 1.5 : 0), r > 1.15 ? r * full : r)
    add(skull, sheet(STRANDS.map((strand) => strand.map(at)), side > 0 ? 5 : 6, side < 0), sheen)
    // Patilla delante de la oreja
    add(skull, lock(([[68, 54, 1.13], [74, 74, 1.12], [76, 89, 1.07], [74, 101, 1.04]] as Strand).map(at), 12, 4), dark)
  }
}

/** Punto sobre la superficie de la cara (elipsoide de la cabeza). */
function face(x: number, y: number, lift = 0) {
  const z = HEAD_R * 0.96 * Math.sqrt(Math.max(0, 1 - (x / HEAD_R) ** 2 - (y / (HEAD_R * 1.04)) ** 2))
  return vec(x, y, z + lift)
}

export function createFigure() {
  const skin = flesh('#d7a48a')
  const hair = vinyl('#361f14', 0.6)
  // Blanco para que el color lo pongan los vértices
  const sheen = vinyl('#ffffff', 0.58)
  sheen.vertexColors = true
  // La cara de dentro de cada lámina va en sombra; con luz se ve como un parche gris
  sheen.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\n  if (!gl_FrontFacing) gl_FragColor.rgb *= 0.65;')
  }
  const brow = vinyl('#2e1a10', 0.6)
  const jacket = vinyl('#33201a', 0.4)
  const rib = vinyl('#0f0c0c', 0.7)
  const shirt = vinyl('#f3f1ec', 0.6)
  const pants = vinyl('#23242b', 0.65)
  const white = vinyl('#f4f4f2', 0.35)
  const ink = vinyl('#17161a', 0.25)
  const blue = vinyl('#2a479a', 0.3)
  const metal = vinyl('#8d8f96', 0.3)

  const root = new Group()
  root.position.z = 62
  const body = new Group()
  root.add(body)

  // Torso: playera completa y chamarra abierta por el frente
  const torso = new Group()
  torso.scale.z = 0.74
  body.add(torso)
  add(torso, lathe([[0, 122], [52, 124], [55, 170], [58, 215], [46, 250], [22, 266], [0, 268]]), shirt)
  const open = 0.46
  add(torso, lathe([[63, 134], [68, 150], [65, 180], [70, 220], [62, 247], [40, 264], [27, 270]], open, Math.PI * 2 - open * 2), jacket)
  add(torso, lathe([[60, 116], [65, 122], [65, 138]], open, Math.PI * 2 - open * 2), rib)
  // Cuello de resorte y vistas del cierre
  add(torso, lathe([[31, 262], [32, 276], [27, 278]], open * 1.7, Math.PI * 2 - open * 3.4), rib)
  for (const side of [-1, 1]) {
    add(torso, tube([vec(side * 29, 136, 56), vec(side * 30, 180, 59), vec(side * 30, 220, 62), vec(side * 24, 250, 50), vec(side * 20, 270, 28)], 4.5), rib)
  }
  // Texto de la playera: solo trazos
  const marks: [number, number, number, number, number][] = [
    [-16, 188, 12, 3, 0], [-16, 180, 12, 3, 0], [-16, 184, 3, 17, 0], [-1, 190, 11, 3, 0], [-4, 183, 3, 13, 0.5],
    [2, 183, 3, 13, -0.4], [15, 189, 12, 3, 0], [15, 182, 9, 3, 0], [15, 180, 3, 16, 0],
  ]
  for (const [x, y, w, h, r] of marks) add(torso, new BoxGeometry(w, h, 2), ink, x, y, Math.sqrt(57 ** 2 - x ** 2) + 0.5).rotation.z = r
  for (const side of [-1, 1]) add(torso, tube([vec(side * 19, 266, 28), vec(side * 13, 242, 52), vec(0, 212, 61)], 1.8), ink)
  const pendant = add(torso, new OctahedronGeometry(8), metal, 0, 203, 62)
  pendant.scale.set(0.7, 1.5, 0.6)

  add(body, new SphereGeometry(52, 32, 20), pants, 0, 124, 0).scale.set(1, 0.55, 0.72)
  add(body, new CylinderGeometry(21, 24, 34, 20), skin, 0, 274, 0)

  // Cabeza
  const head = new Group()
  head.position.set(0, 272, 0)
  body.add(head)
  const skull = new Group()
  skull.position.y = 96
  head.add(skull)
  const cranium = new SphereGeometry(HEAD_R, 48, 36)
  // Mandíbula más angosta que el cráneo
  const points = cranium.getAttribute('position')
  for (let i = 0; i < points.count; i++) {
    const low = Math.max(0, -points.getY(i) / HEAD_R)
    const x = points.getX(i)
    const z = points.getZ(i)
    // Mejillas que se cierran hacia un mentón apenas marcado
    points.setX(i, x * (1 - 0.24 * low ** 2))
    const chin = Math.exp(-((x / 26) ** 2) - ((low - 0.86) / 0.16) ** 2) * (z > 0 ? 1 : 0)
    points.setZ(i, z * (1 - (z < 0 ? 0.2 * low : 0)) + chin * 9)
    points.setY(i, points.getY(i) - chin * 5)
  }
  cranium.computeVertexNormals()
  add(skull, cranium, skin).scale.set(1, 1.04, 0.96)
  addHair(skull, hair, sheen)
  for (const side of [-1, 1]) add(skull, new SphereGeometry(19, 20, 14), skin, side * 99, -16, 2).scale.set(0.5, 1.1, 0.8)
  const eyes = [-1, 1].map((side) => {
    const eye = new Group()
    eye.position.copy(face(side * 33, -8, -1))
    eye.rotation.y = side * 0.36
    skull.add(eye)
    add(eye, new SphereGeometry(11, 24, 16), ink).scale.set(0.95, 1.2, 0.45)
    add(eye, new SphereGeometry(3, 10, 8), white, 3, 5, 5)
    return eye
  })
  // Cejas: trazo con las dos puntas redondeadas y separado de la piel para que no se corte
  for (const side of [-1, 1]) {
    const arc = [face(side * 15, 12, 6), face(side * 24, 15.5, 6.5), face(side * 34, 17, 6.5), face(side * 44, 16.5, 6), face(side * 52, 14, 5)]
    add(skull, tube(arc, 4.4), brow)
    for (const tip of [arc[0]!, arc[4]!]) add(skull, new SphereGeometry(4.4, 14, 10), brow).position.copy(tip)
  }
  add(skull, new CapsuleGeometry(4.5, 16, 6, 14), skin, 0, -19, face(0, -19).z - 2).rotation.x = -0.28
  add(skull, new SphereGeometry(7, 20, 14), skin, 0, -28, face(0, -28).z - 1).scale.set(1.05, 0.8, 0.8)
  add(skull, tube([face(-15, -48, 1), face(0, -51, 1.5), face(12, -48, 1.5), face(19, -43, 1)], 2.6), vinyl('#8a4b40'))

  // Brazos, manos y puños
  const arms = [-1, 1].map((side) => {
    const set = limb(body, jacket, 23, 19, 142)
    const cuff = add(body, new CylinderGeometry(19, 19, 18, 20), rib)
    const hand = add(body, new SphereGeometry(19, 24, 16), skin)
    const shoulder = vec(side * 62, 238, 0)
    const wrist = new Vector3()
    return (target: Vector3, bend: Vector3) => {
      wrist.subVectors(shoulder, target).setLength(16).add(target)
      set(shoulder, wrist, bend)
      cuff.position.copy(wrist)
      cuff.quaternion.setFromUnitVectors(UP, shoulder.clone().sub(target).normalize())
      hand.position.copy(target)
    }
  })
  const [armR, armL] = arms as [(typeof arms)[0], (typeof arms)[0]]

  // Lata de spray; la boquilla queda en (0, 34, 0) de la lata
  const can = new Group()
  body.add(can)
  add(can, new CylinderGeometry(14, 14, 46, 28), white)
  add(can, new CylinderGeometry(14.4, 14.4, 24, 28), blue, 0, -3, 0)
  add(can, new SphereGeometry(14, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), metal, 0, 23, 0).scale.y = 0.5
  add(can, new CylinderGeometry(4, 4, 10, 12), ink, 0, 32, 0)
  add(can, new TorusGeometry(14, 1.6, 8, 28), metal, 0, -23, 0).rotation.x = Math.PI / 2

  // Piernas y tenis
  const legs = [-1, 1].map((side) => {
    const set = limb(root, pants, 27, 21, 100)
    const shoe = new Group()
    root.add(shoe)
    add(shoe, new CapsuleGeometry(23, 30, 8, 20), white, 0, 19, 12).rotation.x = Math.PI / 2
    add(shoe, new CylinderGeometry(25, 25, 10, 28), metal, 0, 6, 12).scale.z = 1.6
    add(shoe, new TorusGeometry(19, 6, 10, 24), white, 0, 34, -1).rotation.x = Math.PI / 2
    const hip = new Vector3()
    const ankle = new Vector3()
    return (x: number, y: number, z: number, hipX: number, hipY: number, turn: number) => {
      set(hip.set(hipX + side * 27, hipY, 0), ankle.set(x, y + 30, z), vec(0, 0, 1))
      shoe.position.set(x, y, z)
      shoe.rotation.y = turn
    }
  })

  const nozzleOffset = vec(0, 34, 0)
  const tmp = new Vector3()
  const hold = new Vector3()

  return {
    root,
    paintedX: 0,
    pose({ t, x, nozzle, blink }: { t: number; x: number; nozzle: Vector3; blink: boolean }) {
      const walking = t < T.walk || (t > T.paint && t < T.back)
      const shaking = t >= T.walk && t < T.shake
      const painting = t >= T.shake && t < T.paint
      // 0 = pintando, 1 = ya de frente a la cámara
      const done = ease(clamp01((t - T.back) / (T.end - T.back)))
      const step = t * 15
      const bob = walking ? Math.abs(Math.cos(step)) * 9 : 0
      // Arriba se estira de puntas, abajo se agacha
      const reach = painting ? (nozzle.y - 250) * (nozzle.y > 250 ? 0.15 : 0.22) : 0

      root.position.x = x
      root.rotation.y = -1.08 + done * 0.83
      body.position.set(done * 7, bob + reach, 0)
      body.rotation.z = done * -0.045
      torso.rotation.y = 0
      head.rotation.set(
        painting ? (250 - nozzle.y) * 0.0006 : done * 0.04,
        (walking || painting || shaking ? 0.45 : 0.45 * (1 - done)) - done * 0.02,
        done * 0.13,
      )
      root.updateMatrixWorld(true)

      legs.forEach((leg, i) => {
        const side = i ? 1 : -1
        const phase = step + i * Math.PI
        const hipY = 126 + bob + reach
        if (walking) leg(side * 30, Math.max(0, Math.cos(phase)) * 20, Math.sin(phase) * 34, 0, hipY, 0)
        else if (painting) leg(side * 34, Math.max(0, reach) * 0.15, side * 22, 0, hipY, side * 0.15)
        else leg(side * 34 + (side > 0 ? done * 16 : 0), 0, side > 0 ? done * 16 : 0, done * 7, hipY, side * 0.22)
      })

      // Mano de la lata: boquilla en la punta del trazo, agitando, o descansando junto al hombro
      if (painting) {
        can.quaternion.identity()
        can.rotation.set(0, 0, 0.25)
        tmp.copy(nozzle)
        body.worldToLocal(tmp)
        can.position.copy(nozzleOffset).applyQuaternion(can.quaternion).multiplyScalar(-1).add(tmp)
      } else {
        const rest = t < T.paint ? hold.set(-70, 232, 70) : hold.set(-106, 236, 34)
        if (shaking) rest.y += Math.sin(t * 46) * 17
        if (walking) rest.z += Math.sin(step) * 14
        can.position.copy(rest)
        can.rotation.set(0, 0, shaking ? Math.sin(t * 46) * 0.35 : done * 0.22)
      }
      tmp.set(0, -8, 0).applyQuaternion(can.quaternion).add(can.position)
      tmp.x += 12
      tmp.z -= 4
      armR(tmp, vec(-0.5, -1, -0.2))

      if (walking) armL(tmp.set(84, 150 + bob, -Math.sin(step) * 40), vec(1, 0, -1))
      else if (painting) armL(tmp.set(88, 160, -24), vec(1, 0, -1))
      else armL(tmp.set(84 - done * 24, 150 - done * 4, done * 34), vec(1, 0.2, -0.3))

      for (const eye of eyes) eye.scale.y = blink ? 0.1 : 1
    },
  }
}
