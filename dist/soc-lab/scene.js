import * as T from '../cyber-office/vendor/three.module.min.js';
import { buildHardware } from './hardware.js';

export function createLab(canvas, labels, ports, choose, ui) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-6, 6, 5, -5, .1, 100);
  scene.add(new T.HemisphereLight(0xf2fcff, 0x9dbecc, 1.65));
  const key = new T.DirectionalLight(0xffffff, 2.05);
  key.position.set(-5, 10, 6);
  const rim = new T.DirectionalLight(0x78eed4, 1.4);
  rim.position.set(4, 4, -6);
  scene.add(key, rim);
  const grid = new T.GridHelper(48, 48, 0x516064, 0x516064);
  grid.material.transparent = true;
  grid.material.opacity = .21;
  scene.add(grid);
  const links = buildHardware(scene, ports);
  const deviceLabels = [
    ['switch', 'Switch', 0, 1.1, -4.78, '#b6c8ce'],
    ['victim', 'Victim Pi', -3.88, .08, 4.67, ports[0].color],
    ['attacker', 'Attacker Pi', -.95, .08, 4.67, ports[1].color],
    ['sensor', 'Sensor', 3.18, .08, 4.94, ports[3].color],
  ];
  let selected = null;
  function pickDevice(id) {
    if (id === 'sensor') choose(selected === ports[2] ? ports[3] : ports[2]);
    else choose(ports.find(port => port.device === id) ?? null);
  }
  const markers = deviceLabels.map(([id, name, x, y, z, tone]) => {
    const button = document.createElement('button');
    button.textContent = name;
    button.className = 'device';
    button.style.setProperty('--tone', tone);
    button.addEventListener('click', () => pickDevice(id));
    labels.append(button);
    return { id, button, point: new T.Vector3(x, y, z) };
  });

  const origin = new T.Vector3(0, .56, .08);
  const startAngle = -.105;
  const startElevation = .82;
  let angle = startAngle, elevation = startElevation, width = 1, height = 1;
  let playing = false, frame = 0, startTime = 0;

  function render() {
    renderer.render(scene, camera);
  }

  function position() {
    const overhead = elevation > 1.54;
    const scale = Math.max(11.9 / width, (9.65 + Math.max(0, elevation - startElevation) * 2) / height);
    camera.right = width * scale / 2;
    camera.left = -camera.right;
    camera.top = height * scale / 2;
    camera.bottom = -camera.top;
    const radius = 20 * Math.cos(elevation);
    camera.position.set(radius * Math.sin(angle), 20 * Math.sin(elevation), radius * Math.cos(angle)).add(origin);
    camera.lookAt(origin);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const occupied = [];
    for (const { id, button, point } of markers) {
      const pos = point.clone().project(camera);
      const x = (1 + pos.x) * width / 2;
      const y = (1 - pos.y) * height / 2;
      const half = button.offsetWidth / 2 + 1;
      const left = T.MathUtils.clamp(x, half, width - half);
      let top = T.MathUtils.clamp(y, 21, height - 21);
      if (width < 480 && !overhead && elevation === startElevation && angle === startAngle) {
        top = id === 'switch' ? Math.max(20, y - 13) : Math.min(height - 19, y + 10);
      }
      const overlaps = occupied.some(b => Math.abs(b.x - left) < b.half + half && Math.abs(b.y - top) < 36);
      const visible = Math.abs(pos.x) <= 1.04 && Math.abs(pos.y) <= 1.04 && !overlaps;
      button.style.visibility = visible ? 'visible' : 'hidden';
      if (visible) occupied.push({ x: left, y: top, half });
      button.style.left = left + 'px';
      button.style.top = top + 'px';
    }
    ui.view(camera.zoom, overhead);
    render();
  }

  function fit() {
    width = canvas.parentElement.clientWidth;
    height = canvas.parentElement.clientHeight;
    markers[1].button.textContent = width < 420 ? 'Victim' : 'Victim Pi';
    markers[2].button.textContent = width < 420 ? 'Attacker' : 'Attacker Pi';
    renderer.setSize(width, height, false);
    position();
  }

  function highlight(port) {
    selected = port;
    for (const marker of markers) {
      const active = marker.id === (port?.device ?? 'switch');
      marker.button.setAttribute('aria-pressed', active);
      if (marker.id === 'sensor') marker.button.style.setProperty('--tone', active ? port.color : ports[3].color);
    }
    for (const link of links) {
      const mat = link.cable.material;
      mat.color.set(link.port.color);
      mat.emissive.set(0x000000);
      if (port === link.port) mat.emissive.copy(mat.color).multiplyScalar(.58);
      else if (port) mat.color.multiplyScalar(.19);
    }
    render();
  }

  function animate(time) {
    if (!playing) return;
    const t = ((time - startTime) % 3000) / 3000;
    for (const { port, pulse, curve } of links) {
      const source = port.number === 5;
      const progress = source ? 1 - t * 2 : t * 2 - 1;
      pulse.visible = port.number !== 6 && progress >= 0 && progress <= 1;
      if (pulse.visible) curve.getPointAt(progress, pulse.position);
    }
    render();
    frame = requestAnimationFrame(animate);
  }

  function flow(value) {
    playing = value;
    cancelAnimationFrame(frame);
    if (playing) {
      startTime = performance.now();
      animate(startTime);
    } else {
      for (const link of links) link.pulse.visible = false;
      render();
    }
  }

  function zoom(delta) {
    camera.zoom = T.MathUtils.clamp(Math.round((camera.zoom + delta) * 10) / 10, .7, 2);
    position();
  }

  function view(overhead) {
    angle = overhead ? 0 : startAngle;
    elevation = overhead ? Math.PI / 2 - .001 : startElevation;
    camera.zoom = 1;
    position();
  }

  const ray = new T.Raycaster();
  function pick(event) {
    const bounds = canvas.getBoundingClientRect();
    const x = 2 * (event.clientX - bounds.left) / width - 1;
    const y = 1 - 2 * (event.clientY - bounds.top) / height;
    ray.setFromCamera({ x, y }, camera);
    for (const hit of ray.intersectObjects(scene.children)) {
      const { object } = hit;
      if (object.userData.port) return choose(object.userData.port);
      if (object.parent?.userData.device) return pickDevice(object.parent.userData.device);
    }
    choose(null);
  }

  let drag;
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, angle, elevation, moved: false };
  });
  canvas.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    angle = drag.angle - dx * .009;
    elevation = T.MathUtils.clamp(drag.elevation + dy * .006, .35, 1.569);
    position();
  });
  canvas.addEventListener('pointerup', event => {
    if (drag?.id !== event.pointerId) return;
    if (!drag.moved) pick(event);
    drag = null;
  });
  canvas.addEventListener('pointercancel', () => { drag = null; });
  canvas.addEventListener('keydown', event => {
    switch (event.key) {
      case 'ArrowLeft': angle -= .15; break;
      case 'ArrowRight': angle += .15; break;
      case 'ArrowUp': elevation = Math.min(1.569, elevation + .12); break;
      case 'ArrowDown': elevation = Math.max(.35, elevation - .12); break;
      case '+': case '=': zoom(.2); break;
      case '-': zoom(-.2); break;
      case 'Home': view(false); break;
      default: return;
    }
    event.preventDefault();
    position();
  });
  canvas.addEventListener('webglcontextlost', () => {
    playing = false;
    cancelAnimationFrame(frame);
    ui.fallback();
  });
  const resize = new ResizeObserver(fit);
  resize.observe(canvas.parentElement);
  fit();
  return { highlight, flow, view, zoom };
}
