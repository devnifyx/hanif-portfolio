const width = 600;
const height = 350;
const svgNS = 'http://www.w3.org/2000/svg';
const connectionLayout = new Map([
  [2, { d: 'M300 84 V151', x: 300, y: 115 }],
  [4, { d: 'M110 196 V282', x: 110, y: 237 }],
  [5, { d: 'M300 196 V282', x: 300, y: 237 }],
  [6, { d: 'M452 196 V282', x: 452, y: 237 }],
  [7, { d: 'M528 196 V282', x: 528, y: 237 }],
]);

function svgElement(tag, attributes) {
  const node = document.createElementNS(svgNS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  return node;
}

function place(node, x, y) {
  node.style.left = (x / width * 100) + '%';
  node.style.top = (y / height * 100) + '%';
}

export function createDiagram(container, ports, choose, formatAddress) {
  const svg = svgElement('svg', {
    class: 'diagram-wires', viewBox: `0 0 ${width} ${height}`, preserveAspectRatio: 'none', 'aria-hidden': 'true',
  });
  container.append(svg);

  const connections = ports.map(port => {
    const layout = connectionLayout.get(port.number);
    const group = svgElement('g', { class: 'diagram-link' });
    group.style.setProperty('--tone', port.color);
    const wire = svgElement('path', { class: 'diagram-wire', d: layout.d, 'vector-effect': 'non-scaling-stroke' });
    if (port.number === 7) wire.classList.add('diagram-mirror');
    const hit = svgElement('path', { class: 'diagram-hit', d: layout.d, 'vector-effect': 'non-scaling-stroke' });
    group.append(wire, hit);
    svg.append(group);
    const button = document.createElement('button');
    button.className = 'diagram-port';
    button.textContent = String(port.number).padStart(2, '0');
    button.setAttribute('aria-label', 'Port ' + port.number + ' · ' + port.name);
    button.style.setProperty('--tone', port.color);
    place(button, layout.x, layout.y);
    button.onclick = hit.onclick = () => choose(port);
    container.append(button);
    const pulse = port.number === 4 || port.number === 5 || port.number === 7
      ? svgElement('circle', { class: 'diagram-pulse', r: 5, fill: port.color })
      : null;
    return { port, group, wire, button, pulse };
  });
  for (const { pulse } of connections) if (pulse) svg.append(pulse);

  let selected = null;
  const nodes = [
    ['router', 'Internet router', 'Gateway', 300, 52],
    ['switch', 'Managed switch', 'VLAN 10 · 8 ports', 300, 175],
    ['victim', 'Victim Pi', 'Raspberry Pi', 110, 306],
    ['attacker', 'Attacker Pi', 'Raspberry Pi', 300, 306],
    ['sensor', 'Sensor', 'Dual NIC', 490, 306],
  ].map(([id, title, info, x, y]) => {
    const button = document.createElement('button');
    const links = ports.filter(port => port.device === id);
    const label = document.createElement('strong');
    const subtitle = document.createElement('small');
    label.textContent = title;
    subtitle.textContent = id === 'router' ? formatAddress(links[0]) : info;
    button.className = 'diagram-node diagram-' + id;
    button.append(label, subtitle);
    button.onclick = () => choose(links.find(port => port !== selected) ?? links[0] ?? null);
    place(button, x, y);
    container.append(button);
    return { id, links, button };
  });

  function highlight(port) {
    selected = port;
    for (const { port: link, button, group } of connections) {
      button.setAttribute('aria-pressed', link === port);
      group.classList.toggle('is-selected', link === port);
      group.classList.toggle('is-muted', !!port && link !== port);
    }
    for (const { id, links, button } of nodes) {
      button.setAttribute('aria-pressed', id === (port?.device ?? 'switch'));
      button.style.setProperty('--tone', (id === port?.device ? port.color : links[0]?.color) ?? '#9fb0aa');
    }
  }

  let frame;
  function flow(play) {
    cancelAnimationFrame(frame);
    container.classList.toggle('is-playing', play);
    if (!play || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const start = performance.now();
    function animate(now) {
      const phase = ((now - start) % 3000) / 1500;
      for (const { port, wire, pulse } of connections) {
        if (!pulse) continue;
        const progress = port.number === 5 ? 1 - phase : phase - 1;
        const visible = progress >= 0 && progress <= 1;
        pulse.style.visibility = visible ? 'visible' : 'hidden';
        if (visible) {
          const { x, y } = wire.getPointAtLength(wire.getTotalLength() * progress);
          pulse.setAttribute('cx', x);
          pulse.setAttribute('cy', y);
        }
      }
      frame = requestAnimationFrame(animate);
    }
    frame = requestAnimationFrame(animate);
  }

  return { highlight, flow };
}
