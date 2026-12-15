import * as T from '../cyber-office/vendor/three.module.min.js';
import { buildHardware } from './hardware.js';

export function createLab(canvas, labels, ports, choose, ui) {
  const renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-6, 6, 5, -5, .1, 100);
  scene.add(new T.HemisphereLight(0xf2fcff, 0x9dbecc, 1.65));
  const key = new T.DirectionalLight(0xfff8ed, 2.15);
  key.position.set(-5, 10, 6);
  const rim = new T.DirectionalLight(0xa0fadc, 1.65);
  rim.position.set(4, 4, -6);
  scene.add(key, rim);
  const links = buildHardware(scene, ports);
  const colors = new Map(ports.map(port => [port.number, port.color]));
  const sensorManagement = ports.find(port => port.number === 6);
  const sensorMonitor = ports.find(port => port.number === 7);
  const deviceLabels = [
    ['router', 'Internet router', 'Router', -5.48, .93, -5.58, colors.get(2)],
    ['switch', 'Switch', 'Switch', 0, 1.1, -4.87, '#b6c8ce'],
    ['laptop', 'Laptop', 'Laptop', 6.2, .08, -1.2, colors.get(3)],
    ['victim', 'Victim Pi', 'Victim', -4.02, .08, 4.67, colors.get(4)],
    ['attacker', 'Attacker Pi', 'Attacker', -.76, .08, 4.67, colors.get(5)],
    ['sensor', 'Sensor', 'Sensor', 3.18, .08, 4.94, colors.get(7)],
  ];
  let selected = null;
  function pickDevice(id) {
    if (id === 'sensor') choose(selected === sensorManagement ? sensorMonitor : sensorManagement);
    else choose(ports.find(port => port.device === id) ?? null);
  }
  const markers = deviceLabels.map(([id, name, shortName, x, y, z, tone]) => {
    const button = document.createElement('button');
    button.textContent = name;
    button.className = 'device';
    button.setAttribute('aria-label', name);
    button.style.setProperty('--tone', tone);
    button.addEventListener('click', () => pickDevice(id));
    labels.append(button);
    return { id, name, shortName, button, point: new T.Vector3(x, y, z) };
  });

  const origin = new T.Vector3(.4, .56, -.94); // centre of the board
  const startAngle = 0;
  const startElevation = .88;
  const pan = new T.Vector3(); // how far the camera has been moved across the board
  const panLimit = { x: 9, z: 6.5 };
  const target = new T.Vector3();
  let panMode = false;
  let angle = startAngle, elevation = startElevation, width = 1, height = 1;
  let playing = false, frame = 0, startTime = 0;

  function render() {
    renderer.render(scene, camera);
  }

  function position() {
    const overhead = elevation > 1.54;
    const scale = Math.max(16.6 / width, (11.2 + Math.max(0, elevation - startElevation) * 3.3) / height);
    camera.right = width * scale / 2;
    camera.left = -camera.right;
    camera.top = height * scale / 2;
    camera.bottom = -camera.top;
    const radius = 20 * Math.cos(elevation);
    target.copy(origin).add(pan);
    camera.position.set(radius * Math.sin(angle), 20 * Math.sin(elevation), radius * Math.cos(angle)).add(target);
    camera.lookAt(target);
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
        top = id === 'switch' || id === 'router' ? Math.max(20, y - 10) : Math.min(height - 19, y + 10);
      }
      const overlaps = occupied.some(b => Math.abs(b.x - left) < b.half + half && Math.abs(b.y - top) < 36);
      const visible = Math.abs(pos.x) <= 1.04 && Math.abs(pos.y) <= 1.04 && !overlaps;
      button.style.visibility = visible ? 'visible' : 'hidden';
      if (visible) occupied.push({ x: left, y: top, half });
      button.style.left = left + 'px';
      button.style.top = top + 'px';
    }
    ui.view(camera.zoom, overhead, pan.lengthSq() > .0001);
    render();
  }

  function fit() {
    width = canvas.parentElement.clientWidth;
    height = canvas.parentElement.clientHeight;
    for (const { button, name, shortName } of markers) button.textContent = width < 420 ? shortName : name;
    renderer.setSize(width, height, false);
    position();
  }

  function highlight(port) {
    selected = port;
    for (const marker of markers) {
      const active = marker.id === (port?.device ?? 'switch');
      marker.button.setAttribute('aria-pressed', active);
      if (marker.id === 'sensor') marker.button.style.setProperty('--tone', active ? port.color : sensorMonitor.color);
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
      pulse.visible = [4, 5, 7].includes(port.number) && progress >= 0 && progress <= 1;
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

  // ---------- attack scenario: packets that hop across several cables ----------
  const linkBy = new Map(links.map(link => [link.port.number, link]));
  const packets = [];
  let routes = [];
  let routeFrame = 0;
  let routeStart = 0;
  const seg = (n, reverse = false) => ({ curve: linkBy.get(n).curve, reverse });
  // a short hop along the switch's front face, from one port's jack to another's
  const across = (from, to) => {
    const a = linkBy.get(from).curve.getPointAt(0), b = linkBy.get(to).curve.getPointAt(0);
    return { curve: new T.LineCurve3(a.clone().setY(a.y + .1), b.clone().setY(b.y + .1)), reverse: false };
  };

  function setRoutes(list) {
    cancelAnimationFrame(routeFrame);
    for (const dot of packets) dot.visible = false;
    routes = list.map((route, index) => {
      let dot = packets[index];
      if (!dot) {
        dot = new T.Mesh(new T.SphereGeometry(.12, 14, 10), new T.MeshBasicMaterial());
        scene.add(dot);
        packets[index] = dot;
      }
      dot.material.color.set(route.color);
      const lengths = route.segments.map(({ curve }) => curve.getLength());
      return { duration: 2400, delay: 0, ...route, dot, lengths, total: lengths.reduce((x, y) => x + y, 0) };
    });
    if (!routes.length || matchMedia('(prefers-reduced-motion: reduce)').matches) return render();
    routeStart = performance.now();
    routeFrame = requestAnimationFrame(tickRoutes);
  }

  function tickRoutes(now) {
    for (const route of routes) {
      const t = (((now - routeStart - route.delay) % route.duration) + route.duration) % route.duration / route.duration;
      let distance = t * route.total;
      let i = 0;
      while (i < route.segments.length - 1 && distance > route.lengths[i]) distance -= route.lengths[i++];
      const { curve, reverse } = route.segments[i];
      const u = T.MathUtils.clamp(distance / route.lengths[i], 0, 1);
      curve.getPointAt(reverse ? 1 - u : u, route.dot.position);
      route.dot.visible = t > .03 && t < .97;
    }
    render();
    routeFrame = requestAnimationFrame(tickRoutes);
  }

  function focus(numbers, lit) {
    for (const marker of markers) marker.button.setAttribute('aria-pressed', lit.includes(marker.id));
    for (const link of links) {
      const mat = link.cable.material;
      mat.color.set(link.port.color);
      mat.emissive.set(0x000000);
      if (numbers.includes(link.port.number)) mat.emissive.copy(mat.color).multiplyScalar(.5);
      else mat.color.multiplyScalar(.19);
    }
  }

  const scenarioSteps = [
    { links: [4, 5], lit: ['attacker', 'victim'], routes: [
      { segments: [seg(5, true), across(5, 4), seg(4)], color: '#ffad69', duration: 2000 }] },
    { links: [4, 5], lit: ['attacker', 'victim'], hit: 'victim', routes: [
      { segments: [seg(5, true), across(5, 4), seg(4)], color: '#ff5f6d', duration: 1600 },
      { segments: [seg(5, true), across(5, 4), seg(4)], color: '#ff5f6d', duration: 1600, delay: 800 }] },
    { links: [4, 5, 7], lit: ['sensor'], routes: [
      { segments: [seg(5, true), across(5, 7), seg(7)], color: '#54ed88', duration: 2600 },
      { segments: [seg(4, true), across(4, 7), seg(7)], color: '#54ed88', duration: 2600, delay: 1300 }] },
    { links: [6, 2, 3], lit: ['sensor', 'router', 'laptop'], alert: true, routes: [
      { segments: [seg(6, true), across(6, 2), seg(2)], color: '#bb9aff', duration: 2800 },
      { segments: [seg(2, true), across(2, 3), seg(3)], color: '#f08fc0', duration: 2800, delay: 1400 }] },
  ];

  function scenario(step) {
    for (const marker of markers) marker.button.classList.remove('is-hit');
    links.laptop?.setAlert(step != null && !!scenarioSteps[step].alert);
    if (step == null) {
      setRoutes([]);
      highlight(selected);
      return;
    }
    const config = scenarioSteps[step];
    focus(config.links, config.lit);
    if (config.hit) markers.find(marker => marker.id === config.hit).button.classList.add('is-hit');
    setRoutes(config.routes);
  }

  function zoom(delta) {
    camera.zoom = T.MathUtils.clamp(Math.round((camera.zoom + delta) * 10) / 10, .7, 2);
    position();
  }

  // moves the camera along the board, in the direction the screen shows (sideways and forward/back)
  function movePan(from, right, forward) {
    pan.x = T.MathUtils.clamp(from.x + Math.cos(angle) * right - Math.sin(angle) * forward, -panLimit.x, panLimit.x);
    pan.z = T.MathUtils.clamp(from.z - Math.sin(angle) * right - Math.cos(angle) * forward, -panLimit.z, panLimit.z);
  }
  const unitsPerPixel = () => (camera.right - camera.left) / camera.zoom / width;

  function setPanMode(on) {
    panMode = on;
    canvas.style.cursor = on ? 'move' : '';
  }

  function view(overhead) {
    pan.set(0, 0, 0);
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
  canvas.addEventListener('contextmenu', event => event.preventDefault());
  canvas.addEventListener('pointerdown', event => {
    if (!event.isPrimary || (event.button !== 0 && event.button !== 1 && event.button !== 2)) return;
    canvas.setPointerCapture(event.pointerId);
    // the Move button, Shift, or the right and middle mouse buttons slide the view instead of rotating it
    const sliding = panMode || event.shiftKey || event.button !== 0;
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, angle, elevation, sliding, from: pan.clone(), moved: false };
  });
  canvas.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 5) return;
    drag.moved = true;
    if (drag.sliding) {
      const unit = unitsPerPixel();
      movePan(drag.from, -dx * unit, dy * unit / Math.sin(elevation));
      position();
      return;
    }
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
    const step = 1.2 / camera.zoom;
    if (event.shiftKey && event.key.startsWith('Arrow')) {
      const move = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, step], ArrowDown: [0, -step] }[event.key];
      movePan(pan.clone(), ...move);
      event.preventDefault();
      position();
      return;
    }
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
    cancelAnimationFrame(routeFrame);
    ui.fallback();
  });
  const resize = new ResizeObserver(fit);
  resize.observe(canvas.parentElement);
  fit();
  return { highlight, flow, view, zoom, fit, scenario, setPanMode };
}
