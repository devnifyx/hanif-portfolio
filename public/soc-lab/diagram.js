// 2D topology: router + off-kit monitoring grid on top, an 8-port switch faceplate in the middle,
// the two Pis and the dual-NIC sensor below. Coordinates are in a 600 × 400 space; HTML parts are
// placed by percentage so they stay crisp, the SVG wires stretch with the container.
const width = 600;
const height = 400;
const svgNS = 'http://www.w3.org/2000/svg';
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const socketX = n => 250 + (n - 1) * 42; // switch ports 1–8 across the faceplate
const socketTop = 180;
const socketBottom = 212;

const wires = {
  2: { d: `M${socketX(2)} 104 V${socketTop}` }, // router → switch
  3: { d: `M${socketX(3)} ${socketTop - 2} C${socketX(3)} 146 500 150 500 112` }, // switch → admin laptop, on the right like the 3D bench
  4: { d: `M${socketX(4)} ${socketBottom} C${socketX(4)} 270 110 254 110 306` },
  5: { d: `M${socketX(5)} ${socketBottom} C${socketX(5)} 270 300 254 300 306` },
  6: { d: `M${socketX(6)} ${socketBottom} C${socketX(6)} 262 462 262 462 306` },
  7: { d: `M${socketX(7)} ${socketBottom} C${socketX(7)} 262 536 262 536 306` },
};
const extras = {
  internet: `M${socketX(2)} 36 V52`,
  offkit: `M${socketX(2) - 87} 78 H142`,
  span4: `M${socketX(4)} ${socketTop - 2} C${socketX(4)} 152 ${socketX(7)} 152 ${socketX(7)} ${socketTop - 2}`,
  span5: `M${socketX(5)} ${socketTop - 2} C${socketX(5)} 160 ${socketX(7)} 160 ${socketX(7)} ${socketTop - 2}`,
  backplane: `M${socketX(6)} ${socketBottom - 4} C${socketX(6)} 196 ${socketX(2)} 196 ${socketX(2)} ${socketTop + 4}`,
  backplane23: `M${socketX(2)} ${socketTop + 4} C${socketX(2)} 198 ${socketX(3)} 198 ${socketX(3)} ${socketTop + 4}`,
};

function svgElement(tag, attributes) {
  const node = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}
function html(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}
function place(node, x, y) {
  node.style.left = (x / width * 100) + '%';
  node.style.top = (y / height * 100) + '%';
}

export function createDiagram(container, ports, choose, formatAddress) {
  const byNumber = new Map(ports.map(port => [port.number, port]));
  const svg = svgElement('svg', {
    class: 'diagram-wires', viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: 'none', 'aria-hidden': 'true',
  });
  container.append(svg);
  // drawn above the switch box: SPAN copies and the invisible backplane packets ride on
  const overlay = svgElement('svg', {
    class: 'diagram-wires diagram-overlay', viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: 'none', 'aria-hidden': 'true',
  });

  // context wires (not selectable): internet uplink, route to the off-kit grid, SPAN copies inside the switch
  const paths = {};
  for (const [id, d] of Object.entries(extras)) {
    const inside = id.startsWith('span') || id === 'backplane';
    const cls = id.startsWith('span') ? 'diagram-span' : id === 'backplane' ? 'diagram-ghost' : 'diagram-context diagram-' + id + '-path';
    paths[id] = svgElement('path', { class: cls, d, 'vector-effect': 'non-scaling-stroke' });
    (inside ? overlay : svg).append(paths[id]);
  }

  // decorative frames: off-kit Security Onion and the reserved laptop pool
  const offkit = html('div', 'diagram-offkit');
  const offkitLabel = html('span', 'offkit-label');
  offkitLabel.append(html('span', 'lg', 'Monitoring grid · '), 'off-kit');
  offkit.append(offkitLabel);
  const manager = html('span', 'offkit-node', null);
  manager.append(html('strong', null, 'Manager'), html('small', null, '.2'));
  const searcher = html('span', 'offkit-node', null);
  searcher.append(html('strong', null, 'Searcher'), html('small', null, '.3'));
  offkit.append(manager, searcher);
  container.append(offkit);

  const internet = html('div', 'diagram-internet');
  internet.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="./step-icons.svg#globe"/></svg>Internet';
  place(internet, socketX(2), 24);
  container.append(internet);

  // nodes
  const nodes = [
    ['router', 'Internet router', 'Gateway · ' + formatAddress(byNumber.get(2)), socketX(2), 78],
    ['laptop', 'Laptop', 'Admin · DHCP .7+', 500, 78],
    ['switch', 'Managed switch', '8 ports', 300, 192],
    ['victim', 'Victim Pi', 'DVWA · ' + formatAddress(byNumber.get(4)), 110, 340],
    ['attacker', 'Attacker Pi', 'Raspberry Pi · ' + formatAddress(byNumber.get(5)), 300, 340],
    ['sensor', 'Sensor', 'mgmt .4 · monitor no IP', 499, 340],
  ].map(([id, title, info, x, y]) => {
    const button = html('button', 'diagram-node diagram-' + id);
    button.type = 'button';
    const links = ports.filter(port => port.device === id);
    button.append(html('strong', null, title), html('small', null, info));
    button.onclick = () => choose(links.find(port => port !== selected) ?? links[0] ?? null);
    place(button, x, y);
    container.append(button);
    return { id, links, button };
  });
  const nodeById = new Map(nodes.map(node => [node.id, node]));

  // selectable wires, one per patched port
  const connections = ports.map(port => {
    const group = svgElement('g', { class: 'diagram-link' });
    group.style.setProperty('--tone', port.color);
    const wire = svgElement('path', { class: 'diagram-wire', d: wires[port.number].d, 'vector-effect': 'non-scaling-stroke' });
    if (port.number === 7) wire.classList.add('diagram-mirror');
    const hit = svgElement('path', { class: 'diagram-hit', d: wires[port.number].d, 'vector-effect': 'non-scaling-stroke' });
    hit.onclick = () => choose(port);
    group.append(wire, hit);
    svg.append(group);
    paths[port.number] = wire;
    return { port, group, wire };
  });

  container.append(overlay);

  // faceplate: eight sockets, patched ones are buttons
  const sockets = new Map();
  for (let n = 1; n <= 8; n++) {
    const port = byNumber.get(n);
    const socket = html(port ? 'button' : 'span', 'diagram-port' + (port ? '' : ' is-idle'), String(n).padStart(2, '0'));
    place(socket, socketX(n), (socketTop + socketBottom) / 2);
    if (port) {
      socket.type = 'button';
      socket.style.setProperty('--tone', port.color);
      socket.setAttribute('aria-label', 'Port ' + n + ' · ' + port.name);
      socket.onclick = () => choose(port);
    } else {
      socket.setAttribute('aria-hidden', 'true');
      socket.title = n === 1 ? 'Port 1 · unused' : 'Port ' + n + ' · reserved for laptops';
      if (n !== 1) socket.classList.add('is-reserved');
    }
    container.append(socket);
    sockets.set(n, socket);
  }

  // ---------- packet engine: dots travel along chains of path segments ----------
  let routes = [];
  let frame = 0;
  let start = 0;
  const segment = (id, reverse = false) => ({ path: paths[id], reverse });
  function setRoutes(next) {
    for (const route of routes) route.dot.remove();
    cancelAnimationFrame(frame);
    routes = [];
    if (reduced.matches) return;
    routes = next.map(({ segments, color, duration = 2400, delay = 0 }) => {
      const dot = html('span', 'diagram-pulse');
      dot.style.setProperty('--tone', color);
      container.append(dot);
      const lengths = segments.map(({ path }) => path.getTotalLength());
      return { segments, lengths, total: lengths.reduce((a, b) => a + b, 0), duration, delay, dot };
    });
    if (!routes.length) return;
    start = performance.now();
    frame = requestAnimationFrame(tick);
  }
  function tick(now) {
    for (const route of routes) {
      const t = ((now - start - route.delay) % route.duration + route.duration) % route.duration / route.duration;
      let distance = t * route.total;
      let index = 0;
      while (index < route.segments.length - 1 && distance > route.lengths[index]) distance -= route.lengths[index++];
      const { path, reverse } = route.segments[index];
      const along = reverse ? route.lengths[index] - distance : distance;
      const { x, y } = path.getPointAtLength(Math.max(0, along));
      place(route.dot, x, y);
      route.dot.style.opacity = t < .04 || t > .96 ? 0 : 1;
    }
    frame = requestAnimationFrame(tick);
  }

  // ---------- state ----------
  let selected = null;
  function focus(numbers, lit) {
    for (const { port, group } of connections) {
      group.classList.toggle('is-selected', !!numbers && numbers.includes(port.number));
      group.classList.toggle('is-muted', !!numbers && !numbers.includes(port.number));
    }
    for (const [n, socket] of sockets) socket.classList.toggle('is-muted', !!numbers && !numbers.includes(n));
    for (const { id, button } of nodes) button.classList.toggle('is-lit', !!lit && lit.includes(id));
  }

  function highlight(port) {
    selected = port;
    for (const [n, socket] of sockets) if (byNumber.has(n)) socket.setAttribute('aria-pressed', byNumber.get(n) === port);
    for (const { id, links, button } of nodes) {
      button.setAttribute('aria-pressed', id === (port?.device ?? 'switch'));
      button.style.setProperty('--tone', (id === port?.device ? port.color : links[0]?.color) ?? '#9fb0aa');
    }
    focus(port ? [port.number] : null);
    container.classList.toggle('show-span', port?.number === 7);
    container.classList.toggle('show-offkit', port?.number === 6 || port?.number === 2);
  }

  function flow(play) {
    container.classList.toggle('is-playing', play);
    container.classList.toggle('show-span', play || selected?.number === 7);
    setRoutes(play ? [
      { segments: [segment(5, true), segment(4)], color: '#ffad69' },
      { segments: [segment(5, true), segment('span5'), segment(7)], color: '#54ed88', delay: 300 },
      { segments: [segment(4, true), segment('span4'), segment(7)], color: '#64c4ff', delay: 1500 },
    ] : []);
  }

  const steps = [
    () => { focus([4, 5], ['attacker', 'victim']); setRoutes([{ segments: [segment(5, true), segment(4)], color: '#ffad69', duration: 1600 }]); },
    () => {
      focus([4, 5], ['attacker', 'victim']);
      container.classList.add('victim-hit');
      setRoutes([{ segments: [segment(5, true), segment(4)], color: '#ff5f6d', duration: 1400 }, { segments: [segment(5, true), segment(4)], color: '#ff5f6d', duration: 1400, delay: 700 }]);
    },
    () => {
      focus([4, 5, 7], ['sensor']);
      container.classList.add('show-span');
      setRoutes([
        { segments: [segment(5, true), segment('span5'), segment(7)], color: '#54ed88' },
        { segments: [segment(4, true), segment('span4'), segment(7)], color: '#54ed88', delay: 1200 },
      ]);
    },
    () => {
      focus([6, 2, 3], ['sensor', 'router', 'laptop']);
      container.classList.add('show-offkit');
      laptopNote('Reading the alert');
      setRoutes([
        { segments: [segment(6, true), segment('backplane'), segment(2, true), segment('offkit')], color: '#bb9aff', duration: 2600 },
        { segments: [segment(2), segment('backplane23'), segment(3)], color: '#f08fc0', duration: 2600, delay: 1300 },
      ]);
    },
  ];
  // the laptop's caption tells what it is doing while the alert reaches it
  const laptopSmall = nodes.find(node => node.id === 'laptop')?.button.querySelector('small');
  const laptopIdle = laptopSmall?.textContent;
  function laptopNote(text) { if (laptopSmall) laptopSmall.textContent = text ?? laptopIdle; }

  function scenario(step) {
    laptopNote();
    container.classList.remove('victim-hit', 'show-span', 'show-offkit', 'is-playing');
    container.classList.toggle('in-scenario', step != null);
    if (step == null) {
      setRoutes([]);
      highlight(selected);
      return;
    }
    for (const { button } of nodes) button.setAttribute('aria-pressed', 'false');
    for (const [n, socket] of sockets) if (byNumber.has(n)) socket.setAttribute('aria-pressed', 'false');
    steps[step]();
  }

  return { highlight, flow, scenario, nodes: nodeById };
}
