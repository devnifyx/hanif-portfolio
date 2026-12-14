// All screen artwork and city lights are drawn locally from the same seeded sequence.
import * as T from './vendor/three.module.min.js'
let seed = 715
export function rand() {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

export function paint(w, h, draw) {
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  draw(canvas.getContext('2d'), w, h)
  const tex = new T.CanvasTexture(canvas)
  tex.colorSpace = T.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

export function blur(c, x, y, r, col, stretch = 1) {
  c.save()
  c.translate(x, y)
  c.scale(1, stretch)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, r)
  g.addColorStop(0, col)
  g.addColorStop(1, col.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(-r, -r, 2 * r, 2 * r)
  c.restore()
}

function line(c, coords, color, width = 2) {
  c.strokeStyle = color
  c.lineWidth = width
  c.beginPath()
  coords.forEach(([x, y]) => c.lineTo(x, y))
  c.stroke()
}
function label(c, str, x, y, size, color = '#e0ffea') {
  c.font = 'bold ' + size + 'px monospace'
  c.fillStyle = color
  c.fillText(str, x, y)
}
function dot(c, x, y, r, color) {
  c.fillStyle = color
  c.beginPath()
  c.arc(x, y, r, 0, Math.PI * 2)
  c.fill()
}

// Stylized continent outlines shared by the wall display and the hologram.
const regions = [
  '1,22 7,14 14,15 22,7 28,13 23,20 30,26 24,32 20,42 16,41 18,49 23,53 20,55 12,45 9,34 11,26 7,21',
  '27,9 38,4 41,8 34,22 30,20',
  '21,52 27,51 31,55 32,60 37,63 35,73 32,75 28,86 29,94 26,91 24,74 20,63',
  '42,40 46,35 56,38 59,47 63,52 60,59 58,71 53,79 50,78 48,61 46,55 41,54 39,48',
  '40,33 44,29 45,25 48,24 46,21 51,12 55,16 60,12 72,10 74,6 86,11 90,10 99,16 92,20 90,29 86,22 81,31 84,38 80,43 75,44 79,57 76,56 71,44 68,49 67,56 63,41 59,37 62,47 58,47 56,39 52,34 50,37 48,32 42,37',
  '79,72 86,65 89,69 90,64 93,74 91,83 88,85 85,79 79,81',
  '76,58 79,59 83,54 84,61 91,62 92,66 81,64',
  '86,32 87,37 84,42 83,39',
  '42,21 44,26 41,28',
  '60,68 62,64 61,73',
  '95,81 96,85 93,90',
].map((poly) => poly.split(' ').map((p) => p.split(',').map(Number)))

function land(x, y) {
  return regions.some((poly) => {
    let inShape = false
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [a, b] = poly[i],
        [u, v] = poly[j]
      if (b > y !== v > y && x < ((u - a) * (y - b)) / (v - b) + a) inShape = !inShape
    }
    return inShape
  })
}
const tau = 2 * Math.PI
const hubs = [
  [145, 153],
  [250, 280],
  [485, 131],
  [525, 228],
  [700, 183],
  [775, 265],
  [860, 355],
  [828, 160],
]
const nodes = [
  [310, 204],
  [127, 130],
  [190, 314],
  [410, 305],
  [528, 142],
  [320, 88],
  [566, 243],
  [68, 251],
]

// Cache the detailed artwork. Only visible screens repaint, using the scene's shared clock.
function liveDisplay(width, height, fps, background, animate) {
  const base = document.createElement('canvas')
  base.width = Math.round(width * 0.625)
  base.height = Math.round(height * 0.625)
  const bg = base.getContext('2d')
  bg.scale(base.width / width, base.height / height)
  background(bg)
  const texture = paint(base.width, base.height, () => {})
  const c = texture.image.getContext('2d')
  c.scale(base.width / width, base.height / height)
  let previous = -1
  function update(time) {
    const tick = Math.floor(time * fps)
    if (tick === previous) return
    previous = tick
    c.drawImage(base, 0, 0, width, height)
    c.save()
    animate(c, time)
    c.restore()
    texture.needsUpdate = true
  }
  update(0)
  return { texture, update }
}

function circle(c, x, y, r, color, width = 3) {
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}

function continents(c, color) {
  for (let x = 0; x < 1000; x += 7)
    for (let y = 0; y < 480; y += 7) {
      if (land(x / 10, y / 4.8)) dot(c, x, y, 2.9, color)
    }
}

// Quadratic paths use the same coordinates on the wall and the SOC monitor.
function traffic(c, t) {
  c.lineCap = 'round'
  hubs.forEach(([x, y], i) => {
    const [a, b] = hubs[(i + 3) % hubs.length]
    const color = i % 3 === 0 ? '#ff9156' : '#b3ffca'
    const control = Math.min(b, y) - 110
    const phase = (t / (2.4 + (i % 3) * 0.42) + i * 0.374) % 1
    const px = (u) => a + (x - a) * u
    const py = (u) => b * (1 - u) ** 2 + 2 * control * (1 - u) * u + y * u * u
    c.strokeStyle = color + '99'
    c.lineWidth = 3
    c.beginPath()
    c.moveTo(a, b)
    c.quadraticCurveTo((x + a) / 2, control, x, y)
    c.stroke()
    const head = Math.min(1, phase * 1.28)
    const tail = Math.max(0, phase * 1.28 - 0.28)
    const trail = c.createLinearGradient(px(tail), py(tail), px(head), py(head))
    trail.addColorStop(0, color + '00')
    trail.addColorStop(1, color)
    c.beginPath()
    for (let j = 0; j <= 10; j++) {
      const u = tail + ((head - tail) * j) / 10
      c.lineTo(px(u), py(u))
    }
    c.lineWidth = 7
    c.strokeStyle = trail
    c.stroke()
    if (head < 1) {
      blur(c, px(head), py(head), 24, color)
      dot(c, px(head), py(head), 6, '#ffffff')
    } else {
      const pulse = (phase * 1.28 - 1) / 0.28
      c.globalAlpha = 1 - pulse
      circle(c, x, y, 10 + pulse * 48, color, 6)
      c.globalAlpha = 1
    }
    blur(c, x, y, 29 + 9 * Math.sin(t * 3 + i), color)
    dot(c, x, y, 8, '#ffffff')
  })
}

export function globeTexture() {
  return paint(1280, 640, (c) => {
    for (let x = 0; x < 1280; x += 5)
      for (let y = 0; y < 640; y += 5) if (land(x / 12.8, (y - 70) / 5)) dot(c, x, y, 2.1, '#a5ffb5')
  })
}

// Sample a continuous signal as it crosses the window so old values move left intact.
function chart(c, x, y, w, h, color, offset) {
  const count = w > 200 ? 38 : 21
  const step = w / count
  const start = Math.floor(offset)
  c.save()
  c.beginPath()
  c.rect(x, y, w, h)
  c.clip()
  c.beginPath()
  for (let i = 0; i <= count + 1; i++) {
    const n = start + i
    const v = 0.5 + 0.19 * Math.sin(n * 0.44) + 0.12 * Math.cos(n * 1.23) + 0.12 * Math.sin(n * 2.75)
    c.lineTo(x + (n - offset) * step, y + h * v)
  }
  c.strokeStyle = color
  c.lineWidth = w > 200 ? 9 : 5
  c.stroke()
  c.lineTo(x + w + step, y + h)
  c.lineTo(x - step, y + h)
  const fill = c.createLinearGradient(0, y, 0, y + h)
  fill.addColorStop(0, color + '99')
  fill.addColorStop(1, color + '09')
  c.fillStyle = fill
  c.fill()
  c.restore()
}

function radar(c, t, color) {
  const sweep = (t * 0.29 * tau) % tau
  c.save()
  c.translate(196, 212)
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8
    line(
      c,
      [
        [0, 0],
        [144 * Math.cos(a), 144 * Math.sin(a)],
      ],
      color + '61',
      2,
    )
  }
  for (let r = 36; r <= 144; r += 36) circle(c, 0, 0, r, color + 'b0')
  c.save()
  c.rotate(sweep)
  const beam = c.createConicGradient(-1.38, 0, 0)
  beam.addColorStop(0, color + '00')
  beam.addColorStop(1.38 / tau, color + 'df')
  c.beginPath()
  c.moveTo(0, 0)
  c.arc(0, 0, 144, -1.38, 0)
  c.fillStyle = beam
  c.fill()
  line(
    c,
    [
      [0, 0],
      [144, 0],
    ],
    '#e9ffed',
    6,
  )
  c.restore()
  for (let i = 0; i < 14; i++) {
    const a = (i * 2.4) % tau
    const r = 44 + ((i * 37) % 91)
    const x = r * Math.cos(a),
      y = r * Math.sin(a)
    const age = (sweep - a + tau) % tau
    const intensity = Math.exp(-age * 1.7)
    blur(c, x, y, 9 + 24 * intensity, color)
    dot(c, x, y, 3 + 6 * intensity, age < 0.9 ? '#ffffff' : color)
    if (age < 0.8) circle(c, x, y, 5 + 21 * age, color, 3)
  }
  c.restore()
  for (let j = 0; j < 8; j++) {
    const selected = Math.floor((8 * sweep) / tau) === j
    if (selected) {
      c.fillStyle = color + '58'
      c.fillRect(368, 70 + j * 36, 253, 36)
    }
    label(c, 'SOURCE 0' + j + '   OK', 389, 96 + j * 36, 24, selected ? '#fff' : color)
  }
}

function links(c, t, color) {
  nodes.forEach(([x, y], i) => {
    if (!i) return
    const u = (t * 0.64 + i * 0.21) % 1
    const px = x + (nodes[0][0] - x) * u,
      py = y + (nodes[0][1] - y) * u
    blur(c, px, py, 28, color)
    dot(c, px, py, 7, '#ffffff')
  })
  const pulse = t % 1
  c.globalAlpha = 1 - pulse
  circle(c, ...nodes[0], 32 + 40 * pulse, color, 6)
}

function blocks(c, t, color) {
  const col = (t * 4.2) % 14
  for (let i = 0; i < 9; i++) {
    for (let j = 0; j < 14; j++) {
      const age = (col - j + 14) % 14
      const cycle = Math.floor((t * 4.2 - j) / 14)
      const value = Math.sin(i * 19 + j * 6.9 + cycle * 3.7)
      c.fillStyle = age < 1 ? '#f5ffca' : age < 2 || value > 0.47 ? color : '#38644b'
      c.fillRect(83 + j * 38, 80 + i * 30, 31, 18)
    }
  }
}

const number = new Intl.NumberFormat('en-US')
function telemetry(c, t, color, index) {
  const shift = index * 17.4
  const total = 18427 + index * 4337 + Math.floor(t * (7 + index * 2))
  label(c, number.format(total), 20, 132, total >= 100000 ? 53 : 64)
  chart(c, 24, 174, 591, 182, color, t * 7 + shift)
  c.fillStyle = color
  for (let j = 0; j < 18; j++) {
    const height = 57 + 27 * Math.sin(t * 4 + j * 1.6 + shift) + 17 * Math.cos(t * 8 + j * 0.91)
    c.fillRect(296 + j * 17, 152 - height, 12, height)
  }
}

function grid(c, w, h, step, color) {
  for (let x = 0; x < w; x += step)
    line(
      c,
      [
        [x, 0],
        [x, h],
      ],
      color,
      2,
    )
  for (let y = 0; y < h; y += step)
    line(
      c,
      [
        [0, y],
        [w, y],
      ],
      color,
      2,
    )
}
function drawMap(c, x, y, w, h, draw) {
  c.save()
  c.translate(x, y)
  c.scale(w / 1000, h / 480)
  draw()
  c.restore()
}
export function display(index, station, isChart) {
  const { color, name } = station
  return liveDisplay(
    640,
    380,
    isChart ? 12 : 20,
    (c) => {
      c.fillStyle = '#080f0e'
      c.fillRect(0, 0, 640, 380)
      blur(c, 310, 170, 390, color + '48')
      grid(c, 640, 380, 32, color + '20')
      c.fillStyle = color + '33'
      c.fillRect(0, 0, 640, 48)
      label(c, '// ' + (isChart ? 'TELEMETRY' : name), 16, 34, 27, color)
      if (isChart) return
      if (index === 0) drawMap(c, 10, 56, 610, 310, () => continents(c, color))
      if (index === 1) {
        nodes.forEach(([x, y], i) => line(c, [nodes[0], [x, y], nodes[(i + 3) % nodes.length]], color, 3))
        nodes.forEach(([x, y], i) => {
          blur(c, x, y, 62, color + 'ad')
          dot(c, x, y, i ? 15 : 32, color)
          dot(c, x, y, i ? 8 : 20, '#0d1f15')
          label(c, 'N0' + i, x + 16, y + 21, 18)
        })
      }
      if (index === 2) for (let i = 0; i < 9; i++) label(c, '0' + i + ' :', 18, 95 + i * 30, 20, color)
    },
    (c, t) => {
      const seconds = 12 * 3600 + 48 * 60 + 20 + Math.floor(t)
      const clock = [Math.floor(seconds / 3600) % 24, Math.floor(seconds / 60) % 60, seconds % 60]
      label(c, clock.map((n) => String(n).padStart(2, '0')).join(':'), 502, 33, 24)
      if (isChart) telemetry(c, t, color, index)
      else if (index === 0) drawMap(c, 10, 56, 610, 310, () => traffic(c, t))
      else if (index === 1) links(c, t, color)
      else if (index === 2) blocks(c, t, color)
      else if (index === 3) radar(c, t, color)
    },
  )
}

export function wallScreen() {
  return liveDisplay(
    1536,
    550,
    20,
    (c) => {
      c.fillStyle = '#080f0e'
      c.fillRect(0, 0, 1536, 550)
      blur(c, 690, 240, 780, '#10603588')
      grid(c, 1536, 550, 48, '#1d683e44')
      label(c, 'GLOBAL THREAT MAP', 40, 52, 34, '#d4ffe1')
      label(c, 'MONITORING', 1282, 50, 24, '#7dff9b')
      drawMap(c, 250, 40, 1020, 495, () => continents(c, '#39e75f'))
      ;['EVENTS', 'ALERTS', 'SENSORS'].forEach((str, i) => label(c, str, 46, 128 + i * 147, 23, '#99edb3'))
    },
    (c, t) => {
      drawMap(c, 250, 40, 1020, 495, () => traffic(c, t))
      blur(c, 1251, 41, 19 + 9 * Math.sin(t * 4), '#39e75f')
      dot(c, 1251, 41, 8, '#cdffdb')
      const stats = [
        number.format(24186 + Math.floor(t * 12)),
        String(7 + Math.round(2 * Math.sin(t * 0.54))).padStart(3, '0'),
        '128',
      ]
      stats.forEach((value, i) => {
        label(c, value, 42, 185 + i * 147, 51)
        chart(c, 46, 194 + i * 147, 170, 36, '#7dff9b', t * 5 + i * 13)
      })
      for (let i = 0; i < 18; i++) {
        c.fillStyle = i % 4 ? '#41bd6e' : '#ffad72'
        const w = 124 + 55 * Math.sin(i * 1.52 + t * 2.8) + 31 * Math.cos(i * 4 - t * 4.2)
        c.fillRect(1280, 100 + i * 22, w, 12)
      }
    },
  )
}

export function city() {
  return paint(1536, 640, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h)
    ;['#0f181f', '#233a45', '#698c87', '#25474b'].forEach((color, i) => g.addColorStop(i / 3, color))
    c.fillStyle = g
    c.fillRect(0, 0, w, h)
    for (let i = 0; i < 320; i++) dot(c, rand() * w, rand() * 360, rand() * 1.6, '#e4f3f8')
    blur(c, 300, 142, 138, '#b4edd888')
    dot(c, 300, 142, 45, '#edfffa')
    function tower(x, y, a, base) {
      c.fillStyle = base
      c.fillRect(x, y, a, h - y)
      c.fillStyle = '#6b888f'
      c.fillRect(x, y, 3, h - y)
      for (let j = x + 9; j < x + a - 6; j += 10)
        for (let i = y + 9; i < h; i += 14) {
          if (rand() > 0.62) {
            c.fillStyle = rand() > 0.75 ? '#ffc794' : '#a0dacc'
            c.fillRect(j, i, 5, 6)
          }
        }
    }
    for (let i = 0; i < 42; i++) tower(i * 40, 270 + rand() * 135, 46 + rand() * 60, '#24353d')
    // Twin spires above the skyline.
    for (const x of [538, 680]) {
      line(
        c,
        [
          [x, 64],
          [x, 194],
        ],
        '#d4fff1',
        5,
      )
      for (let j = 0; j < 6; j++) {
        const level = 122 + j * 36
        tower(x - 12 - 6 * j, level, 24 + j * 12, '#334f5b')
        for (let k = 0; k < 4; k++)
          line(
            c,
            [
              [x - 14 - 6 * j, level + k * 9],
              [x + 14 + 6 * j, level + k * 9],
            ],
            '#b5e9e1',
            4,
          )
      }
      blur(c, x, 65, 21, '#ff7888')
    }
    line(
      c,
      [
        [575, 292],
        [643, 292],
      ],
      '#d5fff3',
      12,
    )
    line(
      c,
      [
        [1098, 113],
        [1098, 258],
      ],
      '#ffe7bc',
      4,
    )
    tower(1050, 243, 96, '#1c343b')
    for (let i = 0; i < 22; i++) tower(i * 77 - 25, 365 + rand() * 183, 84 + rand() * 48, '#101c20')
    blur(c, 980, 632, 850, '#48887677', 0.5)
  })
}

// Repaint a single existing monitor texture instead of allocating a new one per click.
export function showQueue(texture, station, selected) {
  const c = texture.image.getContext('2d')
  const { color, feed, records } = station
  c.fillStyle = '#080f0e'
  c.fillRect(0, 0, 640, 380)
  blur(c, 320, 190, 410, color + '47')
  label(c, '// ' + feed.toUpperCase(), 22, 51, 33, color)
  records.forEach(([title, state], i) => {
    const y = 75 + i * 98
    c.fillStyle = i === selected ? color + '55' : '#081211a0'
    c.fillRect(16, y, 608, 86)
    c.fillStyle = i === selected ? color : '#344e3b'
    c.fillRect(16, y, 10, 86)
    label(c, title, 45, y + 37, 28)
    label(c, state, 45, y + 69, 24, color)
  })
  texture.needsUpdate = true
}
