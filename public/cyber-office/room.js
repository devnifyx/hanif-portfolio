import * as T from './vendor/three.module.min.js'
import { RoundedBoxGeometry } from './vendor/RoundedBoxGeometry.js'
import { paint, blur, display, city, wallScreen, globeTexture, rand, showQueue } from './displays.js'

const pi = Math.PI,
  softGreen = '#7dff9b',
  accent = '#39e75f',
  dark = '#14191d',
  steel = '#515c63',
  edge = '#95a4a9'
const boxGeo = new T.BoxGeometry(),
  plane = new T.PlaneGeometry()
const geometries = new Map(),
  materials = new Map()
function mat(color) {
  if (typeof color !== 'string') return color
  if (!materials.has(color)) {
    materials.set(
      color,
      color.startsWith('!')
        ? new T.MeshBasicMaterial({ color: color.slice(1) })
        : new T.MeshStandardMaterial({ color, roughness: 0.66, metalness: 0.14 }),
    )
  }
  return materials.get(color)
}
function geo(id, make) {
  if (!geometries.has(id)) geometries.set(id, make())
  return geometries.get(id)
}
function add(parent, obj, x, y, z) {
  parent.add(obj)
  obj.position.set(x, y, z)
  return obj
}
function group(p, x = 0, y = 0, z = 0, angle = 0) {
  const obj = add(p, new T.Group(), x, y, z)
  obj.rotation.y = angle
  return obj
}
function mesh(p, shape, c, x, y, z) {
  return add(p, new T.Mesh(shape, mat(c)), x, y, z)
}
function box(p, x, y, z, w, h, d, c, r = 0) {
  if (r)
    return mesh(
      p,
      geo([w, h, d, r].join(), () => new RoundedBoxGeometry(w, h, d, 1, r)),
      c,
      x,
      y,
      z,
    )
  const b = mesh(p, boxGeo, c, x, y, z)
  b.scale.set(w, h, d)
  return b
}
function cyl(p, x, y, z, r, h, c, ratio = 1, sides = 24) {
  const obj = mesh(
    p,
    geo('c' + ratio + ':' + sides, () => new T.CylinderGeometry(1, ratio, 1, sides)),
    c,
    x,
    y,
    z,
  )
  obj.scale.set(r, h, r)
  return obj
}
function ring(p, x, y, z, r, thick, c, flat = false) {
  const obj = mesh(
    p,
    geo('r' + r + ':' + thick, () => new T.TorusGeometry(r, thick, 6, 56)),
    c,
    x,
    y,
    z,
  )
  if (flat) obj.rotation.x = pi / 2
  return obj
}
function screen(p, x, y, z, w, h, map, flat = false) {
  const obj = mesh(p, plane, new T.MeshBasicMaterial({ map }), x, y, z)
  if (flat) obj.rotation.x = -pi / 2
  obj.scale.set(w, h, 1)
  return obj
}
function monitor(parent, x, y, z, w, h, feed) {
  const surface = screen(parent, x, y, z, w, h, feed.texture)
  surface.onBeforeRender = (_, scene) => feed.update(scene.userData.time)
}
const halo = paint(128, 128, (c) => blur(c, 64, 64, 64, '#ffffff'))
function glow(p, x, y, z, w, h, c, intensity = 0.36, flat = false) {
  const surface = new T.MeshBasicMaterial({
    map: halo,
    color: c,
    transparent: true,
    opacity: intensity,
    blending: T.AdditiveBlending,
    depthWrite: false,
  })
  const obj = mesh(p, plane, surface, x, y, z)
  obj.scale.set(w, h, 1)
  if (flat) obj.rotation.x = -pi / 2
  return obj
}

// Batch repeated hardware by shape and finish, preserving the independently moving groups.
function batch(root) {
  root.updateWorldMatrix(true, true)
  const local = new T.Matrix4().copy(root.matrixWorld).invert()
  const sets = new Map()
  root.traverse((obj) => {
    if (!obj.isMesh || obj.material.transparent || obj.parent.parent?.userData.rotor) return
    const id = obj.geometry.id + ':' + obj.material.id
    if (!sets.has(id)) sets.set(id, [])
    sets.get(id).push(obj)
  })
  for (const items of sets.values()) {
    if (items.length < 2) continue
    const first = items[0],
      merged = new T.InstancedMesh(first.geometry, first.material, items.length)
    items.forEach((o, i) => {
      merged.setMatrixAt(i, new T.Matrix4().multiplyMatrices(local, o.matrixWorld))
      o.removeFromParent()
    })
    root.add(merged)
  }
}

function floor(p) {
  box(p, 0, -0.51, 0, 15.88, 0.28, 9.48, dark, 0.13)
  box(p, 0, -0.365, 0, 16, 0.055, 9.6, '!#26bd52', 0.025)
  box(p, 0, -0.19, 0, 16.18, 0.34, 9.78, '#323c40', 0.085)
  const tiles = paint(2000, 1200, (c, w, h) => {
    c.fillStyle = '#181d20'
    c.fillRect(0, 0, w, h)
    for (let x = 0; x < w; x += 125)
      for (let y = 0; y < h; y += 120) {
        c.fillStyle = ['#343d40', '#353d40', '#394145', '#363f42'][Math.floor(rand() * 4)]
        c.fillRect(x + 1, y + 1, 123, 118)
        c.fillStyle = '#aabfc355'
        c.fillRect(x + 2, y + 2, 122, 1)
        c.fillRect(x + 2, y + 2, 1, 116)
        for (const i of [7, 118])
          for (const j of [7, 113]) {
            c.fillStyle = '#192023'
            c.fillRect(x + i, y + j, 2, 2)
          }
      }
    c.lineWidth = 3
    c.strokeStyle = '#6b858399'
    c.strokeRect(46, 46, w - 92, h - 92)
    // Subtle ambient falloff where the walls meet the raised floor.
    const shade = c.createLinearGradient(0, 0, 0, 200)
    shade.addColorStop(0, '#030708dd')
    shade.addColorStop(1, '#03070800')
    c.fillStyle = shade
    c.fillRect(0, 0, w, h)
    const side = c.createLinearGradient(0, 0, 180, 0)
    side.addColorStop(0, '#030708dd')
    side.addColorStop(1, '#03070800')
    c.fillStyle = side
    c.fillRect(0, 0, w, h)
    blur(c, 1730, 800, 375, '#23c76077')
    blur(c, 1720, 800, 260, '#020608ff')
    blur(c, 1745, 180, 380, '#020608f9', 0.55)
    blur(c, 125, 1055, 180, '#020608f9')
  })
  screen(p, 0, 0, 0, 16, 9.6, tiles, true)
  for (const side of [-1, 1]) {
    const bar = group(p, 0, 0, 0, side === 1 ? 0 : pi / 2)
    const len = side === 1 ? 16 : 9.6,
      z = side === 1 ? 4.87 : 8.07
    box(bar, 0, -0.18, z, len - 0.15, 0.16, 0.05, dark)
    for (let i = -1; i <= 1; i++) {
      box(bar, i * len * 0.37, -0.172, z + 0.03, len * 0.22, 0.047, 0.03, '!' + softGreen)
      glow(bar, i * len * 0.37, -0.17, z + 0.06, len * 0.32, 0.49, accent, 0.58)
    }
    for (let i = -1; i <= 1; i += 2)
      for (let j = 0; j < 5; j++) {
        box(bar, i * (len * 0.16 + j * 0.124), -0.185, z + 0.03, 0.063, 0.135, 0.02, steel).rotation.z = -0.35
      }
  }
  for (const x of [-3.6, 1.65, 6.3]) {
    box(p, x, 0.008, 4.2, 1.14, 0.024, 0.31, dark)
    for (let i = 0; i < 14; i++) box(p, x - 0.5 + i * 0.077, 0.026, 4.2, 0.028, 0.018, 0.26, steel)
  }
}

function structure(parent, w) {
  box(parent, 0, 2, -0.16, w, 4, 0.33, '#303538', 0.05)
  for (let i = 0.5; i < w; i++) box(parent, i - w / 2, 2, 0.016, 0.965, 3.95, 0.045, '#3a4447')
  for (const y of [0.15, 3.95]) {
    box(parent, 0, y, 0, w + 0.1, 0.27, 0.49, dark, 0.04)
    box(parent, 0, y + 0.09, 0, w + 0.11, 0.08, 0.51, steel)
    box(parent, 0, y - 0.048, 0.26, w - 0.2, 0.045, 0.025, '!' + accent)
  }
  for (const x of [-w / 2 + 0.1, w / 2 - 0.1]) {
    box(parent, x, 2, 0.018, 0.25, 4.12, 0.54, steel, 0.04)
    box(parent, x, 2, 0.3, 0.08, 3.5, 0.02, '!' + softGreen)
  }
  for (let i = 0; i < 3; i++) {
    const x = ((i - 1) * w) / 3.12
    box(parent, x, 4.11, 0.04, w * 0.26, 0.07, 0.28, dark, 0.03)
    box(parent, x, 4.16, 0.04, w * 0.24, 0.025, 0.11, '!#d1ffdb')
    glow(parent, x, 4.16, 0.26, w * 0.44, 0.79, softGreen, 0.53)
  }
}
function walls(back, left, brandLogo) {
  structure(back, 16)
  structure(left, 9.6)
  box(left, 0, 2.3, 0.125, 9.1, 2.96, 0.17, dark)
  screen(left, 0, 2.3, 0.215, 8.94, 2.79, city())
  for (let x = -4.5; x <= 4.6; x += 1.5) {
    box(left, x, 2.28, 0.24, 0.082, 2.91, 0.12, dark)
    box(left, x - 0.04, 2.28, 0.27, 0.014, 2.91, 0.08, edge)
  }
  box(left, 0, 0.86, 0.24, 9.15, 0.14, 0.39, steel)
  box(left, 0, 0.77, 0.37, 9, 0.04, 0.05, '!#69ee85')
  for (let j = 0; j < 6; j++) box(left, 0, 0.32 + j * 0.066, 0.14, 9, 0.023, 0.058, dark)
  const x = -2.55
  box(back, x, 2.32, 0.15, 8.55, 3, 0.21, dark, 0.09)
  box(back, x, 2.32, 0.26, 8.39, 2.85, 0.06, '#537364')
  monitor(back, x, 2.32, 0.302, 8.24, 2.73, wallScreen())
  box(back, x, 0.76, 0.19, 7.7, 0.047, 0.12, '!#56f783')
  for (let i = 0; i < 6; i++) box(back, x, 0.36 + 0.06 * i, 0.1, 8, 0.032, 0.13, dark)
  for (let i = 0; i < 15; i++) box(back, 1.91 + i * 0.171, 2, 0.1, 0.087, 3.55, 0.12, dark)
  // Keep the sign in the clear space between the map and the server racks.
  const signX = 2.67
  const logo = paint(384, 512, (c) => {
    c.fillStyle = '#0e1113'
    c.fillRect(0, 0, 384, 512)
    blur(c, 192, 210, 208, '#18763597')
    if (brandLogo?.naturalWidth) c.drawImage(brandLogo, 24, 42, 336, 336)
    c.textAlign = 'center'
    c.fillStyle = '#f3f5f7'
    c.font = 'bold 49px monospace'
    c.fillText('CYBER OPS', 192, 443)
  })
  box(back, signX, 2.54, 0.25, 1.67, 2.21, 0.12, dark, 0.06)
  screen(back, signX, 2.54, 0.316, 1.575, 2.1, logo)
  for (let i = 0; i < 3; i++)
    box(back, signX, 1.24 - i * 0.12, 0.25, 1.38, 0.045, 0.05, i === 0 ? '!' + softGreen : steel)
}

function rack(p, x, lights) {
  const g = group(p, x, 0, -3.55)
  box(g, 0, 1.8, 0, 1.05, 3.6, 1.47, dark, 0.07)
  box(g, 0, 1.85, 0.727, 0.93, 3.35, 0.05, '#090d10')
  for (const i of [-1, 1]) {
    box(g, i * 0.49, 1.8, 0.74, 0.052, 3.42, 0.05, steel)
    box(g, i * 0.468, 1.81, 0.774, 0.018, 3.3, 0.024, '!' + accent)
  }
  box(g, 0, 3.4, 0.766, 0.77, 0.094, 0.04, '!#65f17b')
  for (let i = 0; i < 16; i++) {
    const y = 0.31 + i * 0.19
    box(g, 0, y, 0.77, 0.84, 0.161, 0.065, i % 4 ? '#30393b' : steel, 0.012)
    box(g, -0.09, y, 0.812, 0.55, 0.092, 0.015, dark)
    for (let j = 0; j < 4; j++)
      box(g, -0.3 + j * 0.13, y, 0.828, 0.083, 0.023, 0.012, lights[Math.floor(rand() * lights.length)])
    box(g, 0.32, y, 0.828, 0.076, 0.045, 0.012, i % 4 ? '!#7dff9b' : '!#ffb64a')
  }
  for (let i = 0; i < 3; i++) {
    const y = 0.72 + i * 1.09
    box(g, 0.531, y, 0, 0.02, 1, 1.22, '#22292c')
    for (let j = 0; j < 9; j++) box(g, 0.55, y - 0.3 + j * 0.075, 0, 0.023, 0.029, 0.85, dark)
  }
  glow(g, 0, 1.8, 0.89, 1.3, 4, accent, 0.27)
  glow(g, 0, 0.015, 0.82, 2.5, 2.6, accent, 0.57, true)
}

function shadow(p, x, z, w, d, opacity = 0.95) {
  const obj = mesh(
    p,
    plane,
    new T.MeshBasicMaterial({
      color: '#010305',
      map: halo,
      transparent: true,
      opacity,
      depthWrite: false,
    }),
    x,
    0.009,
    z,
  )
  obj.scale.set(w, d, 1)
  obj.rotation.x = -pi / 2
  return obj
}
function plant(p, x, z, scale = 1) {
  const g = group(p, x, 0, z)
  g.scale.setScalar(scale)
  shadow(g, 0, 0, 2.25, 1.81)
  cyl(g, 0, 0.38, 0, 0.42, 0.76, '#98a5a9', 0.8, 10)
  cyl(g, 0, 0.75, 0, 0.44, 0.11, steel, 1, 10)
  cyl(g, 0, 0.82, 0, 0.4, 0.04, dark)
  const blade = geo('leaf', () => new T.OctahedronGeometry(1))
  for (let i = 0; i < 26; i++) {
    const branch = group(g, 0, 0.78, 0, i * 2.4)
    const a = 0.21 + rand() * 1.08,
      r = 0.45 + rand() * 0.51
    const leaf = mesh(
      branch,
      blade,
      ['#22965c', '#2e764b', '#77c873', '#1c553a'][i % 4],
      r * Math.sin(a),
      r * Math.cos(a),
      0,
    )
    leaf.scale.set(0.14, r, 0.065)
    leaf.rotation.z = -a
  }
}

function chair(parent, color, angle) {
  const g = group(parent, 0, 0, 1.29, angle)
  shadow(g, 0, 0, 2.2, 1.88)
  for (let i = 0; i < 5; i++) {
    const spoke = group(g, 0, 0, 0, (2 * pi * i) / 5)
    box(spoke, 0, 0.167, 0.294, 0.088, 0.084, 0.59, steel, 0.035).rotation.x = 0.095
    shadow(spoke, 0, 0.56, 0.35, 0.4)
    cyl(spoke, 0, 0.091, 0.56, 0.09, 0.09, dark).rotation.z = pi / 2
  }
  cyl(g, 0, 0.35, 0, 0.087, 0.41, edge)
  cyl(g, 0, 0.24, 0, 0.118, 0.21, dark)
  box(g, 0, 0.58, 0, 0.99, 0.19, 0.95, dark, 0.09)
  box(g, 0, 0.69, 0, 0.94, 0.147, 0.84, '#384146', 0.07)
  for (const side of [-1, 1]) {
    box(g, side * 0.52, 0.83, 0.07, 0.07, 0.5, 0.094, steel, 0.025)
    box(g, side * 0.52, 1.08, 0, 0.145, 0.087, 0.54, dark, 0.04)
  }
  const back = group(g, 0, 0.62, 0.37)
  back.rotation.x = 0.15
  box(back, 0, 0.515, 0, 0.943, 1.08, 0.23, dark, 0.11)
  box(back, 0, 0.59, 0.113, 0.78, 0.83, 0.09, '#2a3439', 0.045)
  for (let i = 0; i < 8; i++) box(back, 0, 0.39 + i * 0.065, 0.16, 0.68, 0.026, 0.013, dark)
  for (const side of [-1, 1]) {
    box(back, side * 0.398, 0.6, 0.098, 0.035, 0.72, 0.064, '!' + color, 0.013)
    box(back, side * 0.18, 0.34, 0.19, 0.072, 0.71, 0.078, dark, 0.035).rotation.z = -side * 0.46
  }
  box(back, 0, 1.064, 0, 0.268, 0.32, 0.092, steel)
  box(back, 0, 1.233, 0, 0.639, 0.31, 0.22, dark, 0.1)
  box(back, 0, 1.253, 0.111, 0.35, 0.029, 0.01, '!' + color)
}

function desk(parent, station, i) {
  const { x, z, color } = station,
    lit = '!' + color
  const g = group(parent, x, 0, z)
  shadow(g, 0, 0, 6.3, 3.2)
  for (const s of [-1, 1]) shadow(g, s * 1.61, 0, 2.11, 2.68)
  for (const s of [-1, 1]) {
    box(g, 1.94 * s, 0.09, 0, 0.25, 0.15, 1.39, dark, 0.05)
    box(g, 1.94 * s, 0.55, 0, 0.162, 1, 0.98, steel, 0.045)
    box(g, 1.94 * s, 0.57, 0.49, 0.085, 0.83, 0.026, lit)
  }
  box(g, 0, 0.75, -0.57, 4, 0.44, 0.13, dark)
  box(g, 0, 1.018, 0, 4.32, 0.166, 1.62, dark, 0.072)
  box(g, 0, 1.1, 0, 4.35, 0.102, 1.64, '#576267', 0.04)
  box(g, 0, 1.02, 0.814, 4.16, 0.033, 0.018, lit)
  glow(g, 0, 1, 0.848, 5, 0.6, color, 0.34)
  glow(g, 0, 0.014, 0.07, 5.8, 3.1, color, 0.39, true)
  box(g, -1.43, 0.51, 0.065, 0.74, 0.95, 1.18, '#2a3235', 0.06)
  for (let j = 0; j < 3; j++) {
    box(g, -1.43, 0.228 + j * 0.3, 0.667, 0.67, 0.275, 0.046, steel, 0.02)
    box(g, -1.43, 0.27 + j * 0.3, 0.696, 0.26, 0.034, 0.028, dark)
  }
  // Tempered-glass tower with two fan rings and internal light rails.
  const pc = group(g, 1.48, 0, 0.06)
  box(pc, 0, 0.48, 0, 0.65, 0.96, 1.23, dark, 0.05)
  box(pc, 0, 0.48, 0.626, 0.554, 0.87, 0.03, '#070c0c')
  for (let j = 0; j < 2; j++) {
    const y = 0.29 + j * 0.399
    ring(pc, 0, y, 0.652, 0.162, 0.022, lit)
    cyl(pc, 0, y, 0.655, 0.051, 0.024, steel).rotation.x = pi / 2
    const rotor = group(pc, 0, y, 0.65)
    rotor.userData.rotor = true
    parent.userData.rotors.push(rotor)
    for (let k = 0; k < 5; k++) {
      const f = group(rotor)
      f.rotation.z = (k * 2 * pi) / 5
      box(f, 0.091, 0, 0, 0.091, 0.039, 0.013, steel).rotation.z = 0.51
    }
    glow(pc, 0, y, 0.682, 0.7, 0.7, color, 0.48)
  }
  box(pc, 0, 0.9, 0.646, 0.41, 0.024, 0.012, lit)
  for (let n = -1; n <= 1; n++) {
    const mon = group(g, n * 1.32, 1.87, n === 0 ? -0.433 : -0.205, -n * 0.34)
    const width = n === 0 ? 1.45 : 1.2
    box(mon, 0, -0.682, 0, 0.56, 0.058, 0.376, dark, 0.028)
    box(mon, 0, -0.42, -0.068, 0.074, 0.56, 0.087, steel)
    box(mon, 0, 0, 0, width, 0.853, 0.091, dark, 0.044)
    box(mon, 0, 0, -0.059, width * 0.68, 0.45, 0.052, steel, 0.025)
    box(mon, 0, 0, -0.09, width * 0.56, 0.028, 0.012, lit)
    if (n === 1) {
      const image = paint(640, 380, () => {})
      screen(mon, 0, 0, 0.049, width - 0.075, 0.773, image)
      parent.userData.selectRecord = (index) => showQueue(image, station, index)
    } else {
      monitor(mon, 0, 0, 0.049, width - 0.075, 0.773, display(i, station, n < 0))
    }
    box(mon, 0.43, -0.405, 0.05, 0.09, 0.014, 0.009, lit)
    glow(mon, 0, 0, 0.076, 2.35, 1.62, color, 0.13)
    glow(mon, 0, -0.71, 0.18, 2.1, 1.19, color, 0.61, true)
  }
  box(g, 0.118, 1.162, 0.422, 2.08, 0.022, 0.698, dark, 0.01)
  box(g, -0.12, 1.194, 0.403, 1.2, 0.061, 0.441, lit, 0.03)
  box(g, -0.12, 1.207, 0.403, 1.21, 0.055, 0.45, dark, 0.02)
  for (let j = 0; j < 5; j++)
    for (let k = 0; k < 14; k++) {
      if (j === 4 && k >= 4 && k <= 9) continue
      box(
        g,
        -0.64 + k * 0.08,
        1.244,
        0.247 + j * 0.078,
        0.066,
        0.022,
        0.061,
        (k + j * 3) % 13 === 0 ? lit : edge,
      )
    }
  box(g, -0.121, 1.245, 0.56, 0.448, 0.02, 0.065, steel)
  box(g, 0.811, 1.224, 0.417, 0.194, 0.112, 0.305, steel, 0.055)
  box(g, 0.811, 1.28, 0.374, 0.022, 0.019, 0.083, lit)
  const mug = group(g, -1.635, 1.15, 0.489)
  cyl(mug, 0, 0.147, 0, 0.129, 0.294, '#ccd9e3', 0.88)
  cyl(mug, 0, 0.295, 0, 0.11, 0.009, '#2e251e')
  ring(mug, 0.132, 0.164, 0, 0.074, 0.022, '#ccd9e3')
  box(g, 1.56, 1.181, 0.528, 0.42, 0.056, 0.39, dark, 0.023).rotation.y = 0.18
  box(g, 1.56, 1.215, 0.528, 0.38, 0.019, 0.35, lit, 0.009).rotation.y = 0.18
  chair(g, color, [0.07, -0.09, -0.11, 0.08][i])
}


// Seated analyst: built after batching so the moving parts stay separate meshes.
const up = new T.Vector3(0, 1, 0),
  span = new T.Vector3()
function limb(p, c, thick) {
  const m = mesh(p, geo('limb', () => new RoundedBoxGeometry(1, 1, 1, 1, 0.3)), c, 0, 0, 0)
  m.userData.thick = thick
  return m
}
function setLimb(m, a, b) {
  span.subVectors(b, a)
  m.position.copy(a).addScaledVector(span, 0.5)
  m.scale.set(m.userData.thick, span.length() + m.userData.thick * 0.6, m.userData.thick)
  m.quaternion.setFromUnitVectors(up, span.normalize())
}
function analyst(parent, station, i) {
  const { x, z, color } = station,
    lit = '!' + color
  const skin = ['#c99a76', '#a8754f', '#e0b48f', '#8d5f3f'][i]
  const top = ['#1d2529', '#22302a', '#262a33', '#1f2628'][i]
  const hair = ['#17110e', '#2b1d14', '#0f0d0c', '#3a2a1e'][i]
  const legs = '#161c20'
  const g = group(parent, x - 0.1, 0, z + 1.05)
  box(g, 0, 0.86, 0.06, 0.5, 0.16, 0.34, legs, 0.06)
  for (const s of [-1, 1]) {
    box(g, s * 0.13, 0.86, -0.2, 0.17, 0.15, 0.5, legs, 0.06)
    box(g, s * 0.13, 0.46, -0.44, 0.15, 0.78, 0.15, legs, 0.06)
    box(g, s * 0.13, 0.05, -0.52, 0.16, 0.09, 0.28, '#0b0f12', 0.035)
  }
  const body = group(g, 0, 0.92, 0.1)
  body.rotation.x = -0.12
  box(body, 0, 0.3, 0, 0.52, 0.6, 0.3, top, 0.11)
  box(body, 0, 0.55, 0, 0.58, 0.14, 0.32, top, 0.07)
  box(body, 0, 0.32, 0.153, 0.05, 0.42, 0.012, lit)
  box(body, 0, 0.6, 0.12, 0.3, 0.1, 0.12, top, 0.05)
  cyl(body, 0, 0.67, 0, 0.075, 0.12, skin, 1, 12)
  const head = group(body, 0, 0.84, -0.01)
  box(head, 0, 0, 0, 0.27, 0.31, 0.29, skin, 0.11)
  box(head, 0, 0.1, 0.035, 0.29, 0.16, 0.27, hair, 0.08)
  box(head, 0, -0.01, 0.12, 0.27, 0.2, 0.06, hair, 0.04)
  box(head, 0, 0.18, 0, 0.32, 0.035, 0.06, dark, 0.015)
  for (const s of [-1, 1]) {
    box(head, s * 0.16, -0.01, 0, 0.05, 0.13, 0.13, dark, 0.02)
    box(head, s * 0.187, -0.01, 0, 0.008, 0.05, 0.05, lit)
  }
  const arms = [-1, 1].map((s) => ({
    s,
    upper: limb(g, top, 0.13),
    fore: limb(g, top, 0.11),
    hand: box(g, 0, 0, 0, 0.09, 0.05, 0.12, skin, 0.02),
    shoulder: new T.Vector3(s * 0.3, 1.44, 0.04),
    elbow: new T.Vector3(),
    wrist: new T.Vector3(),
  }))
  let tempo = 1
  return (t, level) => {
    tempo += ((level > 0.5 ? 2.2 : 1) - tempo) * 0.05
    const burst = level > 0.5 ? 1 : Math.max(0, Math.sin(t * 0.45 + i * 1.7) + 0.35)
    head.rotation.y = level > 0.5 ? Math.sin(t * 1.3) * 0.08 : Math.sin(t * 0.33 + i * 2) * 0.36
    head.rotation.x = 0.1 + Math.sin(t * 0.21 + i) * 0.05
    body.rotation.x = -0.12 - level * 0.08 + Math.sin(t * 0.9 + i) * 0.012
    for (const a of arms) {
      const tap = Math.max(0, Math.sin(t * 13 * tempo + i + (a.s > 0 ? 1.6 : 0))) * 0.032 * burst
      a.wrist.set(a.s * 0.15, 1.29 + tap, -0.6)
      a.elbow.set(a.s * 0.31, 1.15, -0.2)
      setLimb(a.upper, a.shoulder, a.elbow)
      setLimb(a.fore, a.elbow, a.wrist)
      a.hand.position.set(a.s * 0.14, 1.27 + tap, -0.68)
    }
  }
}

// Floor route between two stations, kept to the aisle so packets never cross a desk.
const aisle = 0.2
function anchor(s, i) {
  if (i === 4) return new T.Vector3(4.55, 0.06, 0.6)
  return new T.Vector3(s.x, 0.06, s.z < 0 ? -0.3 : 0.8)
}
function route(a, b) {
  const pts = [a, new T.Vector3(a.x, 0.06, aisle), new T.Vector3(b.x, 0.06, aisle), b]
  return pts.filter((p, k) => k === 0 || p.distanceTo(pts[k - 1]) > 0.01)
}
function along(pts, d, out) {
  for (let k = 1; k < pts.length; k++) {
    const len = pts[k].distanceTo(pts[k - 1])
    if (d <= len) return out.lerpVectors(pts[k - 1], pts[k], d / len)
    d -= len
  }
  return out.copy(pts[pts.length - 1])
}

function hologram(p, x, z) {
  const base = group(p, x, 0, z)
  shadow(base, 0, 0, 4.4, 4.4)
  glow(base, 0, 0.02, 0, 4.9, 4.9, softGreen, 0.59, true)
  for (const [y, r, h, c] of [
    [0.11, 1.42, 0.22, dark],
    [0.23, 1.32, 0.06, '!' + accent],
    [0.29, 1.36, 0.125, steel],
    [0.5, 1.18, 0.36, dark],
    [0.69, 1.27, 0.052, '!' + softGreen],
    [0.79, 1.33, 0.17, steel],
    [0.89, 1.25, 0.102, dark],
  ]) {
    cyl(base, 0, y, 0, r, h, c, 1, 12)
  }
  for (let i = 0; i < 12; i++) {
    const stripe = group(base, 0, 0, 0, ((i + 0.5) * pi) / 6)
    box(stripe, 0, 0.5, 1.167, 0.16, 0.31, 0.13, steel)
    box(stripe, 0, 0.8, 1.294, 0.31, 0.053, 0.016, '!' + softGreen)
  }
  ring(base, 0, 0.957, 0, 1.07, 0.024, '!' + softGreen, true)
  ring(base, 0, 0.963, 0, 0.76, 0.012, '!' + accent, true)
  glow(base, 0, 0.98, 0, 2.67, 2.67, softGreen, 0.94, true)
  const spin = group(base, 0, 2.14, 0)
  mesh(
    spin,
    new T.SphereGeometry(0.975, 56, 32),
    new T.MeshBasicMaterial({
      map: globeTexture(),
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      blending: T.AdditiveBlending,
    }),
    0,
    0,
    0,
  )
  mesh(
    spin,
    new T.SphereGeometry(0.956, 40, 24),
    new T.MeshBasicMaterial({ color: '#0cb348', transparent: true, opacity: 0.47 }),
    0,
    0,
    0,
  )
  for (let i = 0; i < 6; i++) ring(spin, 0, 0, 0, 0.965, 0.006, '!#25c656').rotation.y = (i * pi) / 6
  for (let j = -2; j <= 2; j++)
    ring(spin, 0, j * 0.31, 0, Math.sqrt(0.965 ** 2 - (j * 0.31) ** 2), 0.006, '!#25c656', true)
  const orbit = ring(spin, 0, 0, 0, 1.154, 0.012, '!' + softGreen)
  orbit.rotation.set(1.19, 0, -0.4)
  mesh(orbit, new T.SphereGeometry(0.063, 12, 8), '!#ffffff', 1.154, 0, 0)
  const light = add(
    base,
    new T.Sprite(
      new T.SpriteMaterial({
        map: halo,
        blending: T.AdditiveBlending,
        transparent: true,
        opacity: 0.45,
        color: '#22c85d',
        depthWrite: false,
      }),
    ),
    0,
    2.06,
    0,
  )
  light.scale.set(3.7, 3.7, 1)
  return spin
}

export function build(stations, brandLogo) {
  const scene = new T.Scene()
  scene.add(new T.HemisphereLight('#edf5ff', '#8596aa', 1.47))
  add(scene, new T.DirectionalLight('#e6f4ff', 2.05), -5, 9, 5)
  add(scene, new T.DirectionalLight('#91e7b8', 2.3), 6, 4, -6)
  const floorShadow = shadow(scene, 0, 0, 23, 15, 0.9)
  floorShadow.position.y = -0.7
  const platform = group(scene),
    back = group(scene, 0, 0, -4.7),
    left = group(scene, -7.91, 0, 0, pi / 2)
  floor(platform)
  walls(back, left, brandLogo)
  const lights = Array.from({ length: 8 }, () => new T.MeshBasicMaterial({ color: softGreen }))
  for (let i = 0; i < 3; i++) rack(platform, 4.91 + i * 1.1, lights)
  plant(platform, -7.06, 3.79, 1.03)
  plant(platform, -7.05, -3.66, 0.8)
  plant(platform, 7.03, -1.53, 0.73)
  const desks = stations.slice(0, 4).map((s, i) => {
    const obj = group(scene)
    obj.userData.rotors = []
    desk(obj, s, i)
    obj.userData.selectRecord(0)
    batch(obj)
    return obj
  })
  ;[back, left, platform].forEach(batch)
  const globe = hologram(scene, stations[4].x, stations[4].z)
  const crew = desks.map((obj, i) => analyst(obj, stations[i], i))

  const alertColor = '#ff5a52'
  const anchors = stations.map(anchor)
  const ringGeo = new T.RingGeometry(0.92, 1, 56)
  const alerts = stations.map((s, i) => {
    const floorGlow = glow(scene, s.x, 0.03, i === 4 ? s.z : s.z + 0.15, i === 4 ? 5 : 6.6, i === 4 ? 5 : 3.8, alertColor, 0, true)
    const rings = [0, 1].map(() => {
      const r = mesh(
        scene,
        ringGeo,
        new T.MeshBasicMaterial({ color: alertColor, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide }),
        anchors[i].x,
        0.05,
        anchors[i].z,
      )
      r.rotation.x = -pi / 2
      return r
    })
    const aura = add(
      scene,
      new T.Sprite(new T.SpriteMaterial({ map: halo, color: alertColor, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })),
      s.x,
      i === 4 ? 2.2 : 1.9,
      i === 4 ? s.z : s.z - 0.25,
    )
    aura.scale.set(i === 4 ? 4.6 : 6, i === 4 ? 4.6 : 3.2, 1)
    return { floorGlow, rings, aura, level: 0, target: 0 }
  })

  const packets = []
  const sprite = (color) =>
    new T.Sprite(new T.SpriteMaterial({ map: halo, color, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }))
  function pulse(from, to, color = alertColor) {
    const pts = route(anchors[from], anchors[to])
    let length = 0
    for (let k = 1; k < pts.length; k++) length += pts[k].distanceTo(pts[k - 1])
    const trail = Array.from({ length: 9 }, (_, k) => {
      const sp = add(scene, sprite(k ? color : '#ffffff'), 0, 0, 0)
      const size = (k ? 0.62 : 0.5) * (1 - k * 0.075)
      sp.scale.set(size, size, 1)
      return sp
    })
    const line = new T.Line(
      new T.BufferGeometry().setFromPoints(pts.map((p) => p.clone().setY(0.035))),
      new T.LineBasicMaterial({ color, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false }),
    )
    scene.add(line)
    packets.push({ pts, length, trail, line, d: 0, life: 0 })
    return length / 4.2
  }
  function alert(i, on) {
    alerts[i].target = on ? 1 : 0
  }
  const probe = new T.Vector3()

  scene.userData.time = 0
  function animate(dt) {
    const t = (scene.userData.time += dt)
    globe.rotation.y = t * 0.21
    crew.forEach((move, i) => move(t, alerts[i].level))
    alerts.forEach((a, i) => {
      a.level += (a.target - a.level) * Math.min(1, dt * 4)
      const beat = 0.5 + Math.sin(t * 6) * 0.5
      a.floorGlow.material.opacity = a.level * (0.55 + beat * 0.3)
      a.aura.material.opacity = Math.min(1, a.level * (0.62 + beat * 0.38))
      a.rings.forEach((r, k) => {
        const phase = (t * 0.8 + k * 0.5) % 1
        r.scale.setScalar(0.4 + phase * (i === 4 ? 2.4 : 1.9))
        r.material.opacity = a.level * (1 - phase) * 0.85
      })
    })
    for (let k = packets.length - 1; k >= 0; k--) {
      const p = packets[k]
      p.d += dt * 4.2
      p.life += dt
      const done = p.d > p.length + 1.2
      p.line.material.opacity = Math.min(0.55, p.life * 2) * (done ? 0 : p.d > p.length ? 1 - (p.d - p.length) / 1.2 : 1)
      p.trail.forEach((sp, j) => {
        const d = p.d - j * 0.11
        along(p.pts, Math.max(0, Math.min(p.length, d)), probe)
        sp.position.set(probe.x, 0.16, probe.z)
        sp.material.opacity = d < 0 || d > p.length ? 0 : (1 - j / 9) * 0.95
      })
      if (done) {
        p.trail.forEach((sp) => sp.removeFromParent())
        p.line.removeFromParent()
        p.line.geometry.dispose()
        packets.splice(k, 1)
      }
    }
    desks.forEach((desk, i) => {
      desk.userData.rotors.forEach((rotor, j) => (rotor.rotation.z = t * (5 + i * 0.4 + j * 0.28)))
    })
    lights.forEach((light, i) => {
      const wave = Math.sin(t * (3 + i * 0.61) + i * 2)
      light.color.set(softGreen).multiplyScalar(0.06 + Math.pow((1 + wave) / 2, 2))
    })
  }
  return { scene, back, left, animate, desks, pulse, alert }
}
