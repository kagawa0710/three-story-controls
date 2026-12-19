import {
  BoxGeometry,
  CanvasTexture,
  CylinderGeometry,
  DodecahedronGeometry,
  Group,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Sprite,
  SpriteMaterial,
  TorusGeometry,
} from 'three'

const slate = 0x243449
const red = 0xc33c30
const ivory = 0xffefd0
const wood = 0x975536
const lit = new MeshBasicMaterial({ color: 0xffda82 })
const materials = new Map()
const cube = new BoxGeometry()
const stone = new DodecahedronGeometry()

function group(parent, x, y, z) {
  const part = new Group()
  part.position.set(x, y, z)
  parent.add(part)
  return part
}

function mesh(parent, geometry, color, x, y, z) {
  if (!color.isMaterial && !materials.has(color)) {
    materials.set(color, new MeshStandardMaterial({ color, flatShading: true }))
  }
  const part = new Mesh(geometry, color.isMaterial ? color : materials.get(color))
  part.position.set(x, y, z)
  part.castShadow = part.receiveShadow = !color.isMaterial
  parent.add(part)
  return part
}

function box(parent, color, x, y, z, w, h, d) {
  const part = mesh(parent, cube, color, x, y, z)
  part.scale.set(w, h, d)
  return part
}

function round(parent, color, y, top, bottom, height, sides = 24) {
  return mesh(parent, new CylinderGeometry(top, bottom, height, sides), color, 0, y, 0)
}

function halo(parent) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 128
  const ctx = canvas.getContext('2d')
  const glow = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  glow.addColorStop(0, '#fffde5')
  glow.addColorStop(0.18, '#ffdf80ce')
  glow.addColorStop(0.45, '#ff9d3666')
  glow.addColorStop(1, '#ff9d3600')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, 128, 128)
  const sprite = new Sprite(new SpriteMaterial({ map: new CanvasTexture(canvas), depthWrite: false }))
  sprite.scale.setScalar(2.35)
  sprite.position.set(0.2, 0, 0.54)
  parent.add(sprite)
}

function lighthouse(island) {
  const lamp = group(island, -1, 5.75, -0.55)
  const tower = group(lamp, 0, -4.35, 0)
  round(tower, slate, 0.1, 0.92, 0.98, 0.2)
  round(tower, ivory, 0.92, 0.69, 0.85, 1.5)
  round(tower, red, 2.12, 0.59, 0.69, 0.9)
  round(tower, ivory, 3.06, 0.49, 0.59, 0.98)
  for (const [y, z] of [
    [1.32, 0.738],
    [2.08, 0.65],
    [2.9, 0.57],
  ]) {
    box(tower, slate, 0, y, z, 0.21, 0.36, 0.07)
    box(tower, lit, 0, y, z + 0.04, 0.13, 0.26, 0.02)
  }
  box(tower, slate, 0, 0.55, 0.82, 0.43, 0.8, 0.12)
  box(tower, red, 0, 0.54, 0.89, 0.34, 0.72, 0.04)
  round(tower, ivory, 3.61, 0.84, 0.49, 0.14)
  round(tower, slate, 3.74, 0.85, 0.85, 0.14)
  round(lamp, red, -0.45, 0.49, 0.49, 0.22)
  round(lamp, lit, 0, 0.38, 0.38, 0.69, 10)
  for (let i = 0; i < 16; i++) {
    const strut = group(lamp, 0, 0, 0)
    strut.rotation.y = (i * Math.PI) / 8
    box(strut, slate, 0, -0.33, 0.8, 0.035, 0.42, 0.035)
    if (i % 2 === 0) box(strut, slate, 0, 0, 0.43, 0.06, 0.75, 0.06)
  }
  for (const y of [-0.13, -0.32]) {
    mesh(lamp, new TorusGeometry(0.8, 0.018, 6, 32), slate, 0, y, 0).rotation.x = Math.PI / 2
  }
  round(lamp, slate, 0.37, 0.58, 0.58, 0.1)
  round(lamp, red, 0.62, 0.07, 0.62, 0.42)
  round(lamp, slate, 0.99, 0.018, 0.05, 0.44)
  halo(lamp)
  return lamp
}

function cottage(island) {
  const house = group(island, 1.32, 1.92, -0.04)
  house.rotation.y = -0.27
  box(house, slate, 0, -0.45, 0, 1.56, 0.18, 1.27)
  box(house, ivory, 0, 0, 0, 1.46, 0.9, 1.18)
  box(house, ivory, 0, 0.35, 0, 0.96, 0.96, 1.17).rotation.z = Math.PI / 4
  for (const side of [-1, 1]) {
    box(house, red, side * 0.43, 0.68, 0, 1.21, 0.13, 1.55).rotation.z = (-side * Math.PI) / 4
    const window = group(house, side * 0.73, 0, 0)
    window.rotation.y = (side * Math.PI) / 2
    for (const x of [-0.27, 0.27]) {
      box(window, slate, x, 0, 0, 0.35, 0.44, 0.07)
      box(window, lit, x, 0, 0.04, 0.27, 0.36, 0.02)
      box(window, slate, x, 0, 0.06, 0.024, 0.36, 0.02)
    }
  }
  box(house, wood, -0.2, -0.13, 0.6, 0.38, 0.72, 0.04)
  box(house, slate, 0.33, 0, 0.6, 0.36, 0.42, 0.06)
  box(house, lit, 0.33, 0, 0.64, 0.28, 0.34, 0.02)
  box(house, slate, 0.48, 0.97, -0.32, 0.23, 0.85, 0.26)
  box(house, slate, 0.48, 1.39, -0.32, 0.3, 0.12, 0.33)
  return house
}

function landing(island) {
  const dock = group(island, 0.2, 0.3, 3.94)
  for (let i = 0; i < 6; i++) {
    box(dock, i % 3 ? 0xb87446 : 0xcb8951, 0, 0, 0.58 - i * 0.2, 1.12, 0.1, 0.188)
  }
  for (const side of [-1, 1]) {
    for (const z of [-0.36, 0.59]) {
      box(dock, wood, side * 0.53, -0.15, z, 0.12, 0.82, 0.12)
      box(dock, ivory, side * 0.53, 0.2, z, 0.13, 0.075, 0.13)
    }
  }
  for (let i = 0; i < 9; i++) {
    box(dock, 0xd7b07e, 0, 0.04 + i * 0.128, -0.54 - i * 0.084, 0.92, 0.16, 0.092)
  }
  const boat = group(dock, -1.16, -0.21, 0)
  boat.rotation.y = -0.18
  round(boat, red, 0, 0.47, 0.3, 0.32, 10).scale.z = 1.95
  round(boat, ivory, 0.18, 0.5, 0.49, 0.08, 10).scale.z = 1.95
  round(boat, wood, 0.225, 0.41, 0.41, 0.02, 10).scale.z = 1.95
  for (const z of [-0.36, 0.16]) box(boat, 0xe5b37f, 0, 0.26, z, 0.78, 0.06, 0.16)
  return dock
}

export function createIsland(scene) {
  const model = group(scene, 0, 2.06, 0)
  const island = group(model, 0, -2.06, 0)
  const sea = group(island, 0, 0, 0)
  round(sea, 0x104b62, -0.34, 5.25, 5.05, 0.46, 64)
  round(sea, 0x2199ab, -0.06, 5.25, 5.25, 0.12, 64)
  round(island, 0x536170, 0.54, 2.6, 2.96, 1.26, 13)
  round(island, 0x80985d, 1.26, 2.56, 2.65, 0.28, 13)
  const rand = () => MathUtils.seededRandom()
  MathUtils.seededRandom(87)
  for (let i = 0; i < 145; i++) {
    const angle = rand() * Math.PI * 2
    const radius = 3.2 + rand() * 1.88
    const x = radius * Math.cos(angle)
    const z = radius * Math.sin(angle)
    box(sea, i % 3 ? 0x78d5d3 : 0xb7f1ea, x, 0.015, z, 0.06 + rand() * 0.28, 0.012, 0.035)
  }
  for (let i = 0; i < 64; i++) {
    const angle = (i / 64) * Math.PI * 2
    const radius = 2.65 + rand() * 1.15
    const x = radius * Math.cos(angle)
    const z = radius * Math.sin(angle)
    if (z > 0 && x > -1.75 && x < 0.82) continue
    const size = 0.26 + rand() * 0.62
    const rock = mesh(island, stone, [0x445469, 0x6d7984, 0x37475b, 0x869195][i % 4], x, 0.14, z)
    rock.scale.set(size, size * (4.45 - radius), size)
    rock.rotation.set(rand(), rand(), rand())
  }
  for (const [x, z, h] of [
    [-2, 0.61, 1.5],
    [-1.56, 1.36, 0.94],
    [-2.23, -0.45, 1.1],
    [0.03, -1.7, 1.93],
    [0.92, -1.55, 1.1],
    [1.8, -1.37, 1.48],
    [2, 0.99, 0.9],
  ]) {
    const tree = group(island, x, 1.4, z)
    tree.scale.setScalar(h)
    round(tree, wood, 0.15, 0.05, 0.06, 0.3, 6)
    round(tree, 0x154d47, 0.47, 0, 0.29, 0.62, 8)
    round(tree, 0x247565, 0.66, 0, 0.235, 0.56, 8)
    round(tree, 0x499272, 0.84, 0, 0.173, 0.47, 8)
  }
  for (let i = 0; i < 9; i++) {
    box(island, 0xdaba8b, (i - 4) * 0.242, 1.41, 1.02 - Math.abs(i - 4) * 0.14, 0.35, 0.04, 0.41)
  }
  for (let i = 0; i < 6; i++) {
    box(island, 0xdaba8b, 0.2, 1.41, 1.28 + i * 0.245, 0.56, 0.04, 0.21)
  }
  const lamp = lighthouse(island)
  const house = cottage(island)
  const dock = landing(island)
  return { island: model, lamp, house, dock }
}
