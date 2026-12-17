import * as T from './vendor/three.module.min.js'
import { build } from './room.js'
import { stations, icon } from './stations.js'

const $ = (s) => document.querySelector(s)
const canvas = $('#scene'),
  panel = $('#details'),
  dialog = $('dialog'),
  nav = $('nav')
const reduced = matchMedia('(prefers-reduced-motion:reduce)')
const mobile = matchMedia(
  '(max-width:760px) and (orientation:portrait), (max-width:760px) and (min-height:581px)',
)
const clamp = T.MathUtils.clamp
const home = { yaw: 0.55, pitch: 0.52, scale: 1, x: 0, y: 1.71, z: 0, dx: 0, dy: 0 }
const target = { ...home },
  view = { ...home }
let glide = null,
  adjusted = false,
  active = -1,
  renderer,
  room,
  width,
  height,
  frame = 0,
  last = 0,
  sound = false,
  audio
const camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 140)
const ray = new T.Raycaster()
const boxes = stations.map(
  (s, i) =>
    new T.Box3(
      new T.Vector3(s.x - (i === 4 ? 1.33 : 2.15), 0, s.z - 1),
      new T.Vector3(s.x + (i === 4 ? 1.33 : 2.15), i === 4 ? 3.14 : 2.32, s.z + 1.03),
    ),
)
const markers = stations.map((s, i) => {
  const button = document.createElement('button')
  button.className = 'marker'
  button.append(el('i'), s.name)
  button.ariaLabel = 'Explore ' + s.name
  button.onclick = () => select(i)
  $('#markers').append(button)
  return button
})
const tabs = [{ name: 'Overview' }, ...stations].map((s, i) => {
  const button = document.createElement('button')
  button.append(iconNode(s.name), s.name)
  button.setAttribute('aria-pressed', String(i === 0))
  button.onclick = () => select(i - 1)
  nav.append(button)
  return button
})
// Appended after the tabs so `nav button:first-child` still matches Overview.
const pill = document.createElement('span')
pill.className = 'nav-pill'
pill.setAttribute('aria-hidden', 'true')
nav.append(pill)
function movePill(instant = false) {
  const on = tabs.find((b) => b.getAttribute('aria-pressed') === 'true')
  if (!on) return
  if (instant) pill.style.transition = 'none'
  Object.assign(pill.style, {
    left: on.offsetLeft + 'px',
    top: on.offsetTop + 'px',
    width: on.offsetWidth + 'px',
    height: on.offsetHeight + 'px',
  })
  if (instant) {
    pill.offsetWidth // flush the jump before restoring the slide transition
    pill.style.transition = ''
  }
}
// Snap (don't slide) whenever tab geometry changes: first layout, web-font swap,
// viewport resize. Runs without WebGL too, so the pill is placed even on the fallback.
const pillObserver = new ResizeObserver(() => movePill(true))
pillObserver.observe(nav)
tabs.forEach((tab) => pillObserver.observe(tab))
for (const key of ['close', 'dismiss', 'help', 'plus', 'minus', 'reset', 'sound', 'full']) {
  $('#' + key).innerHTML = icon({ dismiss: 'close', sound: 'muted' }[key] || key)
}
// Data from stations.js and the incident list is rendered as text, never parsed as HTML.
function el(tag, text, className) {
  const node = document.createElement(tag)
  if (text != null) node.textContent = text
  if (className) node.className = className
  return node
}
// icon() returns constant SVG markup from the fixed path table in stations.js.
function iconNode(key) {
  const t = document.createElement('template')
  t.innerHTML = icon(key)
  return t.content.firstChild
}
function chime(tone = 500) {
  if (!sound) return
  audio ||= new AudioContext()
  audio.resume()
  const now = audio.currentTime,
    osc = audio.createOscillator(),
    gain = audio.createGain()
  osc.frequency.setValueAtTime(tone, now)
  osc.frequency.setValueAtTime(tone * 1.5, now + 0.06)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.055, now + 0.008)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.23)
  osc.connect(gain).connect(audio.destination)
  osc.start(now)
  osc.stop(now + 0.24)
}
let playing = !reduced.matches
function setPlayback(enabled) {
  playing = enabled
  const button = $('#playback')
  button.innerHTML = icon(playing ? 'pause' : 'play')
  button.ariaLabel = button.title = playing ? 'Pause animations' : 'Play animations'
  schedule()
}
$('#playback').onclick = () => setPlayback(!playing)
$('#sound').onclick = () => {
  sound = !sound
  $('#sound').setAttribute('aria-pressed', String(sound))
  $('#sound').ariaLabel = sound ? 'Mute sound' : 'Enable sound'
  $('#sound').innerHTML = icon(sound ? 'sound' : 'muted')
  chime()
}
if (!document.fullscreenEnabled) $('#full').remove()
else {
  $('#full').onclick = () =>
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()
  document.onfullscreenchange = () => {
    $('#full').innerHTML = icon(document.fullscreenElement ? 'exit' : 'full')
    $('#full').ariaLabel = document.fullscreenElement ? 'Exit fullscreen' : 'Enter fullscreen'
  }
}
$('#help').onclick = () => dialog.showModal()
$('#close').onclick = () => select(-1)
$('#reset').onclick = () => {
  resetCamera()
  chime()
}
$('#plus').onclick = () => zoom(1.2)
$('#minus').onclick = () => zoom(1 / 1.2)

function showRecords(station) {
  const root = $('#records')
  const updateRecord = (index) => {
    $('#note').textContent = station.records[index][2]
    room?.desks[active]?.userData.selectRecord(index)
    if (room) {
      layout()
      schedule()
    }
  }
  const rows = station.records.map(([name, state], i) => {
    const row = document.createElement('button')
    row.append(name, el('small', state))
    row.onclick = () => {
      rows.forEach((btn, j) => btn.setAttribute('aria-pressed', String(i === j)))
      updateRecord(i)
      chime(420 + i * 50)
    }
    row.setAttribute('aria-pressed', String(i === 0))
    return row
  })
  root.replaceChildren(...rows)
  updateRecord(0)
}
function showWork(station) {
  $('#work').replaceChildren(
    ...station.work.map((w) => {
      const card = el('div', null, 'work-card')
      const links = el('div', null, 'work-links')
      const view = el('a', w.kind === 'Project' ? 'View project' : 'View in portfolio')
      view.href = w.href
      view.append(iconNode('arrow'))
      links.append(view)
      if (w.tour) {
        const tour = el('a', 'Tour')
        tour.href = w.tour
        tour.target = '_blank'
        tour.rel = 'noopener'
        tour.prepend(iconNode('play'))
        links.append(tour)
      }
      card.append(el('small', w.kind), el('b', w.title), el('p', w.text), links)
      return card
    }),
  )
}
function select(index) {
  const fromDetails = panel.contains(document.activeElement)
  active = index
  const station = stations[index]
  panel.hidden = !station
  $('#markers').hidden = !!station
  $('main').classList.toggle('focused', !!station)
  tabs.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === index + 1)))
  movePill()
  if (station && !reduced.matches)
    panel.animate(
      [
        { opacity: 0, translate: '-18px 0', filter: 'blur(3px)' },
        { opacity: 1, translate: '0 0', filter: 'blur(0)' },
      ],
      { duration: 650, delay: 250, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' },
    )
  if (station) {
    $('#number').textContent = '0' + (index + 1) + ' / ' + station.name.toUpperCase()
    $('#station-title').textContent = station.title
    $('#intro').textContent = station.intro
    $('#feed').textContent = station.feed.toUpperCase()
    showRecords(station)
    showWork(station)
    panel.scrollTop = 0
    $('#station-title').focus({ preventScroll: true })
  } else if (fromDetails) tabs[0].focus({ preventScroll: true })
  if (!room) {
    $('#loading').hidden = !!station
    return
  }
  chime(460 + index * 56)
  resetCamera()
}
function layout() {
  needsLabels = true
  const small = mobile.matches
  const s = stations[active]
  const wideShort = height <= 580 && width > height
  // header/footer are zoomed on large monitors (office.css), so their reserved space grows with them
  const ui = parseFloat(getComputedStyle($('header')).zoom) || 1
  const top = (wideShort ? 49 : small ? 67 : 72) * ui
  const bottom = (wideShort ? 54 : small ? 110 : 115) * ui
  const side = s && !small ? panel.getBoundingClientRect().right : 0
  const end = s && small ? panel.getBoundingClientRect().top : height - bottom
  const h = Math.max(120, end - top)
  if (!s && !adjusted) {
    target.pitch = small ? 0.84 : 0.54
    target.yaw = (small ? 0.48 : home.yaw) + Math.round((view.yaw - home.yaw) / (Math.PI * 2)) * Math.PI * 2
  }
  // Keep the high corner of the room clear of the portfolio wordmark.
  const headerSpace = !s && !small && !wideShort ? clamp((1220 - width) / 3, 0, 48) : 0
  const reserved = wideShort ? 80 : small ? 190 : 115 + headerSpace
  target.dx = side / 2
  target.dy = (end + top - height) / 2 - (!s && !small && !wideShort ? 13 : 0) + headerSpace / 3
  target.fit = s
    ? Math.min((width - side) / (active === 4 ? 4.7 : 5.55), h / 4.12)
    : Math.min((width - (small ? 12 : 66)) / 19.6, (height - reserved) / 13.15)
}
function resetCamera() {
  adjusted = false
  const s = stations[active]
  Object.assign(target, home)
  if (s)
    Object.assign(target, {
      x: s.x,
      z: s.z,
      y: active === 4 ? 1.68 : 1.34,
      yaw: active === 4 ? 0.48 : 0.24,
      pitch: 0.39,
    })
  target.yaw += Math.round((view.yaw - target.yaw) / (Math.PI * 2)) * Math.PI * 2
  layout()
  glide = { from: { ...view }, start: performance.now(), dur: reduced.matches ? 0 : 1400 }
  schedule()
}
const ease = (p) => (p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2)
function resize() {
  width = canvas.clientWidth
  height = canvas.clientHeight
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2, 2200 / width))
  renderer.setSize(width, height, false)
  const touch = matchMedia('(pointer:coarse)').matches || mobile.matches
  $('.hints').innerHTML =
    '<span>' +
    icon('orbit') +
    'Drag to orbit</span><span>' +
    icon('scroll') +
    (touch ? 'Pinch' : 'Scroll') +
    ' to zoom</span><span>' +
    icon('select') +
    (touch ? 'Tap' : 'Click') +
    ' to explore</span>'
  layout()
  Object.assign(view, target)
  schedule()
}
function zoom(factor) {
  glide = null
  target.scale = clamp(target.scale * factor, 0.62, active < 0 ? 3.8 : 2.1)
  schedule()
}
function positionCamera() {
  const { x, y, z, yaw, pitch, fit, scale, dx, dy } = view
  const unit = fit * scale
  camera.left = (-width / 2 - dx) / unit
  camera.right = (width / 2 - dx) / unit
  camera.top = (height / 2 + dy) / unit
  camera.bottom = (-height / 2 + dy) / unit
  camera.updateProjectionMatrix()
  const radius = 45 * Math.cos(pitch)
  camera.position.set(x + radius * Math.sin(yaw), y + 45 * Math.sin(pitch), z + radius * Math.cos(yaw))
  camera.lookAt(x, y, z)
  camera.updateMatrixWorld()
  room.back.visible = Math.cos(yaw) > -0.04
  room.left.visible = Math.sin(yaw) > -0.04
  room.desks.forEach((d, i) => {
    const s = stations[i]
    const inFront = (s.x - x) * Math.sin(yaw) + (s.z - z) * Math.cos(yaw) > 1.5
    d.visible = active < 0 || i === active || !inFront
  })
}
function placeLabels() {
  if (active >= 0) return
  const used = []
  const compact = mobile.matches
  const pos = new T.Vector3()
  stations.forEach(({ x, z }, i) => {
    const btn = markers[i]
    pos.set(x, i === 4 ? 3.17 : 2.35, i === 4 ? z : z - 0.36).project(camera)
    const left = ((pos.x + 1) * width) / 2
    const anchor = ((1 - pos.y) * height) / 2
    const half = (compact ? 12 : 18) + stations[i].name.length * (compact ? 3.1 : 4.2)
    let top = anchor
    const gap = compact ? 28 : 36
    for (let j = 0; j <= used.length; j++) {
      const collision = used.find(([x, y, w]) => Math.abs(left - x) < half + w && Math.abs(top - y) < gap)
      if (!collision) break
      top = collision[1] - gap
    }
    btn.hidden = left < half || left > width - half || top < 59 || top > height - 64 || anchor - top > 78
    if (btn.hidden) return
    used.push([left, top, half])
    btn.style.setProperty('--stem', (compact ? 9 : 15) + anchor - top + 'px')
    btn.style.left = left + 'px'
    btn.style.top = top + 'px'
  })
}
let needsLabels = true
function schedule() {
  if (!frame && room && !document.hidden) frame = requestAnimationFrame(draw)
}
function draw(now) {
  frame = 0
  const dt = Math.min((now - last) / 1000, 0.06)
  let moving = false
  for (const key in target) {
    if (Math.abs(target[key] - view[key]) > 0.0002) moving = true
  }
  if (!moving && playing && now - last < 32) {
    schedule()
    return
  }
  last = now
  if (!moving || reduced.matches) {
    Object.assign(view, target)
    glide = null
  } else if (glide) {
    const p = Math.min(1, (now - glide.start) / glide.dur),
      e = ease(p)
    for (const key in target) {
      const from = glide.from[key] ?? target[key]
      view[key] = from + (target[key] - from) * e
    }
    if (p >= 1) glide = null
  } else for (const key in target) view[key] += (target[key] - view[key]) * (1 - Math.exp(-dt * 7))
  positionCamera()
  if (moving || needsLabels) placeLabels()
  needsLabels = moving
  if (playing) room.animate(dt)
  renderer.render(room.scene, camera)
  if (playing || (moving && !reduced.matches)) schedule()
}
function pick(x, y) {
  ray.setFromCamera({ x: (2 * x) / width - 1, y: 1 - (2 * y) / height }, camera)
  let nearest = Infinity,
    result = -1
  boxes.forEach((b, i) => {
    const pt = ray.ray.intersectBox(b, new T.Vector3())
    if (!pt || (i < 4 && !room.desks[i].visible)) return
    const dist = pt.distanceTo(camera.position)
    if (dist < nearest) {
      result = i
      nearest = dist
    }
  })
  return result
}
const pointers = new Map()
let start, dragged
const spread = () => {
  const [a, b] = pointers.values()
  return Math.hypot(a.x - b.x, a.y - b.y)
}
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId)
  start = { x: e.clientX, y: e.clientY }
  pointers.set(e.pointerId, start)
  dragged = pointers.size > 1
}
canvas.onpointermove = (e) => {
  const { clientX: x, clientY: y, pointerId: id } = e
  if (!pointers.has(id)) {
    if (e.pointerType !== 'mouse') return
    const hit = pick(x, y)
    canvas.style.cursor = hit < 0 ? 'grab' : 'pointer'
    markers.forEach((b, i) => b.classList.toggle('lit', i === hit))
    return
  }
  const old = pointers.get(id)
  if (pointers.size === 2) {
    const before = spread()
    pointers.set(id, { x, y })
    if (before > 0) zoom(spread() / before)
    return
  }
  if (!dragged && Math.hypot(x - start.x, y - start.y) < 4) return
  dragged = true
  canvas.style.cursor = 'grabbing'
  adjusted = true
  glide = null
  target.yaw -= (x - old.x) * 0.007
  target.pitch = clamp(target.pitch + (y - old.y) * 0.005, 0.13, 1.41)
  pointers.set(id, { x, y })
  schedule()
}
canvas.onpointerup = (e) => {
  pointers.delete(e.pointerId)
  canvas.style.cursor = 'grab'
  if (!dragged) {
    const hit = pick(e.clientX, e.clientY)
    if (hit >= 0) select(hit)
  }
}
canvas.onlostpointercapture = (e) => pointers.delete(e.pointerId)
canvas.onpointerleave = () => markers.forEach((b) => b.classList.remove('lit'))
canvas.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault()
    zoom(Math.exp(-clamp(e.deltaY, -100, 100) * 0.002))
  },
  { passive: false },
)
addEventListener('keydown', (e) => {
  if (dialog.open || e.ctrlKey || e.metaKey || e.altKey) return
  const key = e.key
  if (/^[0-5]$/.test(key)) select(Number(key) - 1)
  else if (key === 'Escape') select(-1)
  else if (key === '+' || key === '=') zoom(1.15)
  else if (key === '-') zoom(1 / 1.15)
  else if (key.startsWith('Arrow')) {
    e.preventDefault()
    adjusted = true
    glide = null
    target.yaw += key === 'ArrowLeft' ? -0.13 : key === 'ArrowRight' ? 0.13 : 0
    target.pitch = clamp(
      target.pitch + (key === 'ArrowUp' ? 0.1 : key === 'ArrowDown' ? -0.1 : 0),
      0.13,
      1.41,
    )
    schedule()
  }
})

// Simulated incidents travel between stations so the room shows how the teams hand work over.
const incidents = [
  {
    name: 'Phishing link reported',
    steps: [
      [4, 'Unusual outbound traffic from a staff laptop'],
      [0, 'Alert triaged · priority set to HIGH'],
      [1, 'Domain matches a known phishing kit'],
      [3, 'Look-alike domain registered two days ago'],
      [2, 'Case opened · laptop isolated and imaged'],
    ],
    done: 'Contained · staff warned via the help desk',
  },
  {
    name: 'SSH brute-force burst',
    steps: [
      [4, 'Spike in failed SSH logins at the edge'],
      [0, '1,204 attempts correlated · source blocked'],
      [1, 'Source IP listed in a botnet feed'],
      [2, 'No successful logins · evidence archived'],
    ],
    done: 'Closed · firewall rule documented',
  },
  {
    name: 'Credential exposure',
    steps: [
      [3, 'Company address seen in a public paste'],
      [1, 'Paste traced to an old breach dataset'],
      [0, 'Password reset forced for 3 accounts'],
      [2, 'Sign-in history reviewed · no misuse'],
    ],
    done: 'Resolved · accounts secured',
  },
]
const feed = $('#incident'),
  logList = $('#inc-log')
let incidentNo = 0,
  timer = 0
const wait = (ms) =>
  new Promise((done) => {
    const tick = () => (playing && !document.hidden ? (timer = setTimeout(done, ms)) : (timer = setTimeout(tick, 500)))
    tick()
  })
function logLine(tag, text, kind = '') {
  const li = document.createElement('li')
  li.className = kind
  const time = new Date().toLocaleTimeString('en-GB', { hour12: false })
  li.append(el('time', time), el('b', tag), el('span', text))
  logList.append(li)
  while (logList.children.length > 5) logList.firstElementChild.remove()
}
async function runIncidents() {
  await wait(2500)
  for (;;) {
    const inc = incidents[incidentNo++ % incidents.length]
    logList.replaceChildren()
    $('#inc-name').textContent = inc.name
    feed.hidden = false
    feed.classList.remove('resolved')
    let prev = -1
    for (const [i, text] of inc.steps) {
      if (prev >= 0) {
        const travel = room.pulse(prev, i)
        await wait(travel * 1000)
        room.alert(prev, false)
        markers[prev].classList.remove('alert')
      }
      room.alert(i, true)
      markers[i].classList.add('alert')
      logLine(stations[i].name.toUpperCase(), text)
      chime(380 + i * 60)
      schedule()
      prev = i
      await wait(2600)
    }
    room.alert(prev, false)
    markers[prev].classList.remove('alert')
    logLine('DONE', inc.done, 'ok')
    feed.classList.add('resolved')
    await wait(9000)
  }
}
try {
  renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true })
  const brandLogo = $('.brand-logo')
  await brandLogo.decode().catch(() => console.warn('Office sign logo unavailable'))
  room = build(stations, brandLogo)
  resize()
  select(-1)
  addEventListener('resize', resize)
  document.addEventListener('visibilitychange', schedule)
  setPlayback(!reduced.matches)
  reduced.addEventListener('change', () => setPlayback(!reduced.matches))
  $('#loading').remove()
  if (!reduced.matches) runIncidents()
} catch (error) {
  $('#loading').textContent = 'The 3D view needs WebGL 2. Try a browser with hardware acceleration enabled.'
  $('#markers').hidden = true
  canvas.hidden = true
  $('#playback').hidden = true
  $('.zoom').style.display = 'none'
  $('.hints').style.display = 'none'
  console.error(error)
}
