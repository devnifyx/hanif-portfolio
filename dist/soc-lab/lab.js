const ports = [
  {
    number: 2, name: 'Internet router', color: '#ffd86e', host: 1, device: 'router',
    addressName: 'Router · Default gateway',
    title: 'Internet uplink · Default gateway',
    text: 'Connect the router’s WAN port to your internet connection and its LAN port to switch port 2. Its LAN address is the default gateway for VLAN 10. Keep inbound internet traffic blocked.',
  },
  {
    number: 4, name: 'Victim Pi', color: '#64c4ff', host: 6, device: 'victim',
    title: 'Raspberry Pi · Victim',
    text: 'This Pi hosts the workshop’s DVWA web app. Connect its Ethernet port to port 4. The switch copies its traffic to the monitor interface on port 7.',
  },
  {
    number: 5, name: 'Attacker Pi', color: '#ffad69', host: 5, device: 'attacker',
    title: 'Raspberry Pi · Attacker',
    text: 'This Pi is the traffic source in the isolated workshop network. Connect it to port 5. Its traffic also goes to the sensor through the mirror on port 7.',
  },
  {
    number: 6, name: 'Sensor · Management', color: '#bb9aff', host: 4, device: 'sensor',
    title: 'Mini PC · Management NIC',
    text: 'Use the first Ethernet interface to join the Security Onion grid. Give this interface the sensor’s static address and use the lab gateway to reach the Manager.',
  },
  {
    number: 7, name: 'Sensor · Monitor', color: '#54ed88', device: 'sensor',
    title: 'Mini PC · Monitor NIC',
    text: 'Connect the second Ethernet interface to port 7. It receives copies from ports 4 and 5. Leave the interface unnumbered so it can listen passively.',
  },
];
const $ = selector => document.querySelector(selector);
const hint = $('#hint');
const traffic = $('#traffic');
const topView = $('#top');
const idleHint = 'Drag to rotate · Select a device or cable';
let selected = null;
let lab;

function element(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

for (const port of ports) {
  const button = document.createElement('button');
  button.className = 'port';
  button.style.setProperty('--tone', port.color);
  const info = document.createElement('span');
  info.append(element('strong', port.name), document.createElement('small'));
  button.append(info, element('em', 'Port ' + String(port.number).padStart(2, '0')));
  button.addEventListener('click', () => choose(selected === port ? null : port));
  $('#ports').append(button);
  port.button = button;
}

function setTraffic(play) {
  traffic.setAttribute('aria-pressed', play);
  lab.flow(play);
}

function choose(port) {
  if (port && traffic.getAttribute('aria-pressed') === 'true') setTraffic(false);
  selected = port;
  for (const item of ports) item.button.setAttribute('aria-pressed', item === port);
  lab?.highlight(port);
  if (lab && !$('#model').hidden) {
    hint.textContent = port ? 'Port ' + port.number + ' · ' + port.name + ' · ' + port.button.querySelector('small').textContent
      : traffic.getAttribute('aria-pressed') === 'true' ? 'Simulated flow · Port 5 → Port 4, with a copy to Port 7' : idleHint;
  }
  const detail = $('#detail');
  detail.style.setProperty('--detail-tone', port?.color ?? 'var(--green)');
  detail.replaceChildren(
    element('h3', port?.title ?? 'Managed switch · 8 ports'),
    element('p', port?.text ?? 'Port 2 links the lab to the router. The switch mirrors traffic from the two Pis on ports 4 and 5 to the sensor on port 7. Port 6 handles sensor management.'),
  );
  if (port) {
    const clear = element('button', 'Show all connections');
    clear.addEventListener('click', () => {
      choose(null);
      port.button.focus({ preventScroll: true });
    });
    detail.append(clear);
  }
}

function addressPlan() {
  const base = '192.168.10.';
  $('#subnet').textContent = base + '0/24';
  for (const port of ports) {
    port.button.querySelector('small').textContent = port.host ? base + port.host : 'Mirror · No IP';
  }
  const addresses = $('#addresses');
  addresses.replaceChildren();
  const hosts = [
    [ports[0].addressName, base + ports[0].host], ['Manager', base + '2'], ['Searcher', base + '3'],
    ...ports.slice(1).map(port => [port.name, port.host ? base + port.host : 'No IP']),
    ['Laptop pool', base + '7 and up'],
  ];
  for (const [name, ip] of hosts) {
    const item = document.createElement('div');
    item.append(element('dt', name), element('dd', ip));
    addresses.append(item);
  }
}
addressPlan();
choose(null);

function fallback() {
  $('#fallback').hidden = false;
  $('#model').hidden = $('#labels').hidden = $('.toolbar').hidden = true;
  $('#view-mode').textContent = 'Static view';
  hint.textContent = 'Static view · Select a port in the wiring guide for details.';
}

try {
  const { createLab } = await import('./scene.js');
  $('#model').hidden = $('#labels').hidden = false;
  lab = createLab($('#model'), $('#labels'), ports, choose, {
    view(zoom, overhead) {
      $('#out').disabled = zoom <= 0.7;
      $('#in').disabled = zoom >= 2;
      topView.setAttribute('aria-pressed', overhead);
      $('#view-mode').textContent = overhead ? 'Top view' : '3D view';
    },
    fallback,
  });
  $('#fallback').hidden = true;
  $('.toolbar').hidden = false;
  choose(selected);
  $('#in').onclick = () => lab.zoom(0.2);
  $('#out').onclick = () => lab.zoom(-0.2);
  topView.onclick = () => lab.view(topView.getAttribute('aria-pressed') !== 'true');
  $('#reset').onclick = () => {
    setTraffic(false);
    lab.view(false);
    choose(null);
  };
  traffic.onclick = () => {
    setTraffic(traffic.getAttribute('aria-pressed') !== 'true');
    choose(null);
  };
} catch (error) {
  console.warn('3D view unavailable', error);
  fallback();
}
