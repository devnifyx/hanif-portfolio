import { createDiagram } from './diagram.js';

const ports = [
  {
    number: 2, name: 'Internet router', color: '#ffd86e', host: 1, device: 'router', legend: 'Uplink',
    addressName: 'Router · Default gateway',
    title: 'Internet uplink · Default gateway',
    text: 'Connect the router’s WAN port to your internet connection and its LAN port to switch port 2. Its LAN address is the default gateway for the lab. Keep inbound internet traffic blocked.',
  },
  {
    number: 3, name: 'Admin laptop', color: '#f08fc0', address: '192.168.10.7+ · DHCP', device: 'laptop', legend: 'Laptop',
    title: 'Laptop · Admin workstation',
    text: 'Connect your laptop to port 3 (port 8 works too). It takes a DHCP address from the router and is where you configure the switch, open an SSH session on each Pi and read the monitoring console. Its traffic is not mirrored.',
  },
  {
    number: 4, name: 'Victim Pi', color: '#64c4ff', host: 6, device: 'victim', legend: 'Victim',
    title: 'Raspberry Pi · Victim',
    text: 'This Pi hosts the workshop’s DVWA web app. Connect its Ethernet port to port 4. The switch copies its traffic to the monitor interface on port 7.',
  },
  {
    number: 5, name: 'Attacker Pi', color: '#ffad69', host: 5, device: 'attacker', legend: 'Attacker',
    title: 'Raspberry Pi · Attacker',
    text: 'This Pi is the traffic source in the isolated workshop network. Connect it to port 5. Its traffic also goes to the sensor through the mirror on port 7.',
  },
  {
    number: 6, name: 'Sensor · Management', color: '#bb9aff', host: 4, device: 'sensor', legend: 'Mgmt',
    title: 'Mini PC · Management NIC',
    text: 'Use the first Ethernet interface to join the monitoring grid (Security Onion in this lab). Give this interface the sensor’s static address and use the lab gateway to reach the Manager.',
  },
  {
    number: 7, name: 'Sensor · Monitor', color: '#54ed88', device: 'sensor', legend: 'Mirror',
    title: 'Mini PC · Monitor NIC',
    text: 'Connect the second Ethernet interface to port 7. It receives copies from ports 4 and 5. Leave the interface unnumbered so it can listen passively.',
  },
];
const $ = selector => document.querySelector(selector);
const hint = $('#hint');
const traffic = $('#traffic');
const topView = $('#top');
const mode2D = $('#view-2d');
const mode3D = $('#view-3d');
const base = '192.168.10.';
const formatAddress = port => port.address ?? (port.host ? base + port.host : 'Mirror · No IP');
let mode = '3d';
let selected = null;
const scenarioSteps = [
  { kicker: 'Recon', title: 'Attacker Pi scans the victim', text: 'The attacker (.5) runs an nmap scan against the victim (.6). Both sit on the same lab network, so the switch forwards the probes from port 05 to port 04.' },
  { kicker: 'Exploit', title: 'SQL injection against DVWA', text: 'The attacker sends a UNION SELECT payload to the DVWA login on the victim. Nothing in the lab blocks it: the goal is to see it, not stop it.' },
  { kicker: 'Mirror', title: 'The switch copies the traffic', text: 'Every frame on ports 04 and 05 is copied to port 07. The sensor’s monitor NIC has no IP address, so it listens without being reachable.' },
  { kicker: 'Detect', title: 'Suricata raises an alert', text: 'The sensor matches the payload and raises a Suricata alert (ET WEB_SERVER Possible SQL Injection Attempt UNION SELECT), then ships it out of the management NIC on port 06 and the uplink to the Manager. The analyst reads the alert on the laptop.' },
];
let scenarioStep = null;
let scenarioTimer = 0;
let scenarioPlaying = false;
let lab;
const diagram = createDiagram($('#diagram'), ports, choose, formatAddress);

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
  info.append(element('strong', port.name), element('small', formatAddress(port)));
  const jack = element('span', String(port.number).padStart(2, '0'));
  jack.className = 'jack';
  jack.setAttribute('aria-hidden', 'true');
  button.append(jack, info, element('em', port.number === 7 ? 'Mirror' : port.number === 2 ? 'Uplink' : port.number === 6 ? 'Mgmt' : port.number === 3 ? 'Admin' : 'Access'));
  button.setAttribute('aria-label', port.name + ', port ' + port.number);
  button.addEventListener('click', () => choose(selected === port ? null : port));
  $('#ports').append(button);
  port.button = button;
}

for (const port of ports) {
  const item = element('li', port.legend);
  item.style.setProperty('--tone', port.color);
  $('#legend').append(item);
}
$('.count').textContent = ports.length + ' links';

let counter = 0;
function setTraffic(play) {
  traffic.setAttribute('aria-pressed', play);
  $('#live').hidden = !play;
  clearInterval(counter);
  if (play) {
    let packets = 0;
    const tick = () => { packets += 3 + Math.floor(Math.random() * 9); $('#pkts').textContent = packets.toLocaleString('en-MY'); };
    tick();
    counter = setInterval(tick, 420);
  }
  syncFlow();
}

function syncFlow() {
  const playing = traffic.getAttribute('aria-pressed') === 'true';
  lab?.flow(playing && mode === '3d');
  diagram.flow(playing && mode === '2d');
}

let panOn = false;

function updateHint() {
  const box = hint.parentElement;
  let state = 'idle';
  box.style.removeProperty('--tone');
  if (scenarioStep != null) {
    state = 'attack';
    hint.textContent = 'Simulated attack · step ' + (scenarioStep + 1) + ' of ' + scenarioSteps.length;
  } else if (selected) {
    state = 'port';
    box.style.setProperty('--tone', selected.color);
    hint.textContent = 'Port ' + String(selected.number).padStart(2, '0') + ' · ' + selected.name + ' · ' + formatAddress(selected);
  } else if (traffic.getAttribute('aria-pressed') === 'true') {
    state = 'flow';
    hint.textContent = 'Port 05 → 04, copied to 07';
  } else if (mode3D.disabled) {
    hint.textContent = '3D unavailable · use the 2D view';
  } else {
    hint.textContent = mode === '3d' ? (panOn ? 'Drag to slide the view · Move again to rotate' : 'Drag to rotate · Move button to slide') : 'Click a device or port to trace its cable';
  }
  box.dataset.state = state;
}

function showView(view) {
  mode = view;
  const is3D = view === '3d';
  $('.stage').dataset.mode = view;
  mode2D.setAttribute('aria-pressed', !is3D);
  mode3D.setAttribute('aria-pressed', is3D);
  $('#diagram').hidden = is3D;
  $('#model').hidden = $('#labels').hidden = !is3D;
  $('.views').hidden = !is3D;
  if (is3D) lab?.fit();
  syncFlow();
  if (scenarioStep != null) runStep(scenarioStep);
  updateHint();
}

function choose(port) {
  if (scenarioStep != null) stopScenario();
  if (port && traffic.getAttribute('aria-pressed') === 'true') setTraffic(false);
  selected = port;
  for (const item of ports) item.button.setAttribute('aria-pressed', item === port);
  lab?.highlight(port);
  diagram.highlight(port);
  updateHint();
  const detail = $('#detail');
  detail.style.setProperty('--detail-tone', port?.color ?? 'var(--green)');
  const route = port
    ? (port.number === 7 ? 'Ports 04 + 05 → Port 07' : 'Port ' + String(port.number).padStart(2, '0') + (port.number === 4 || port.number === 5 ? ' · mirrored to 07' : ''))
    : 'Lab network · 192.168.10.0/24';
  const tag = element('span', route);
  tag.className = 'route';
  detail.replaceChildren(
    tag,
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
  $('#subnet').textContent = base + '0/24';
  const at = number => ports.find(port => port.number === number);
  const [router, laptop, victim, attacker, management, monitor] = [2, 3, 4, 5, 6, 7].map(at);
  const grey = '#9fb0aa';
  // sorted by address, so the list reads like the subnet map above it
  const hosts = [
    { name: router.addressName, ip: '.1', port: 'Port 02', role: 'Gateway', tone: router.color },
    { name: 'Manager', ip: '.2', port: 'Off-kit', role: 'Monitoring', tone: grey },
    { name: 'Searcher', ip: '.3', port: 'Off-kit', role: 'Monitoring', tone: grey },
    { name: management.name, ip: '.' + management.host, port: 'Port 06', role: 'Static', tone: management.color },
    { name: attacker.name, ip: '.' + attacker.host, port: 'Port 05', role: 'Lab host', tone: attacker.color },
    { name: victim.name, ip: '.' + victim.host, port: 'Port 04', role: 'Lab host', tone: victim.color },
    { name: 'Laptop pool', ip: '.7+', port: 'Ports 03 · 08', role: 'Clients', tone: laptop.color },
    { name: monitor.name, ip: null, port: 'Port 07', role: 'Passive', tone: monitor.color },
  ];
  const map = $('#ip-map');
  const addresses = $('#addresses');
  map.replaceChildren();
  addresses.replaceChildren();
  const cells = new Map();
  for (const host of hosts) {
    if (host.ip) {
      const cell = element('span', host.ip);
      cell.style.setProperty('--tone', host.tone);
      if (host.ip === '.7+') cell.className = 'wide';
      map.append(cell);
      cells.set(host, cell);
    }
    const item = document.createElement('div');
    item.style.setProperty('--tone', host.tone);
    const head = element('dt', host.name);
    const tag = element('span', host.port);
    tag.className = 'tag';
    head.append(tag);
    const ip = element('dd', host.ip ? base + (host.ip === '.7+' ? '7 and up' : host.ip.slice(1)) : 'No IP · listens only');
    const role = element('small', host.role);
    item.append(head, ip, role);
    const cell = cells.get(host);
    if (cell) {
      item.addEventListener('mouseenter', () => cell.classList.add('lit'));
      item.addEventListener('mouseleave', () => cell.classList.remove('lit'));
      cell.addEventListener('mouseenter', () => item.classList.add('lit'));
      cell.addEventListener('mouseleave', () => item.classList.remove('lit'));
    }
    addresses.append(item);
  }
}
addressPlan();
choose(null);

function fallback() {
  lab = undefined;
  mode3D.disabled = true;
  mode3D.title = '3D requires WebGL';
  enableControls('2d');
}

function enableControls(view) {
  $('#fallback').hidden = true;
  $('.view-picker').hidden = $('.toolbar').hidden = false;
  showView(view);
}

mode2D.onclick = () => { if (mode !== '2d') showView('2d'); };
mode3D.onclick = () => { if (mode !== '3d') showView('3d'); };
traffic.onclick = () => {
  if (scenarioStep != null) stopScenario();
  setTraffic(traffic.getAttribute('aria-pressed') !== 'true');
  choose(null);
};

// ---------- attack scenario (2D) ----------
const scenarioPanel = $('#scenario');
{
  const alert = document.createElement('div');
  alert.className = 'diagram-alert';
  alert.setAttribute('role', 'status');
  alert.innerHTML = '<span class="alert-kicker"><i></i>Suricata alert · simulated</span>'
    + '<strong>ET WEB_SERVER Possible SQL Injection Attempt UNION SELECT</strong>'
    + '<span class="alert-meta">192.168.10.5 → 192.168.10.6:80</span>'
    + '<span class="alert-tags"><em>web-application-attack</em><em>Severity 1</em></span>';
  $('#viewport').append(alert);
}
const scenarioButton = $('#scenario-btn');
const playIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="/icons.svg#play"/></svg>';
const pauseIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="/icons.svg#pause"/></svg>';
const stepButtons = scenarioSteps.map((step, index) => {
  const button = element('button', String(index + 1).padStart(2, '0'));
  button.type = 'button';
  button.setAttribute('aria-label', 'Step ' + (index + 1) + ': ' + step.kicker);
  button.onclick = () => { scenarioPlaying = false; goToStep(index); };
  $('#sc-steps').append(button);
  return button;
});

function goToStep(index) {
  scenarioStep = index;
  const step = scenarioSteps[index];
  $('#sc-kicker').textContent = 'Step ' + (index + 1) + ' / ' + scenarioSteps.length + ' · ' + step.kicker;
  $('#sc-title').textContent = step.title;
  $('#sc-text').textContent = step.text;
  stepButtons.forEach((button, i) => {
    button.classList.toggle('done', i < index);
    if (i === index) button.setAttribute('aria-current', 'step'); else button.removeAttribute('aria-current');
  });
  runStep(index);
  updateHint();
  clearTimeout(scenarioTimer);
  const play = $('#sc-play');
  play.innerHTML = scenarioPlaying ? pauseIcon : playIcon;
  play.setAttribute('aria-label', scenarioPlaying ? 'Pause' : 'Play');
  if (scenarioPlaying) scenarioTimer = setTimeout(() => goToStep((index + 1) % scenarioSteps.length), index === scenarioSteps.length - 1 ? 6500 : 4600);
}

// play the step in whichever view is showing; the other view rests
function runStep(index) {
  const in3D = mode === '3d' && lab;
  diagram.scenario(in3D || index == null ? null : index);
  lab?.scenario(in3D && index != null ? index : null);
  $('#viewport').classList.toggle('show-alert', index === scenarioSteps.length - 1);
}

function startScenario() {
  choose(null);
  setTraffic(false);
  scenarioPanel.hidden = false;
  scenarioButton.setAttribute('aria-pressed', 'true');
  scenarioPlaying = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  goToStep(0);
}

function stopScenario() {
  clearTimeout(scenarioTimer);
  scenarioStep = null;
  scenarioPlaying = false;
  scenarioPanel.hidden = true;
  scenarioButton.setAttribute('aria-pressed', 'false');
  runStep(null);
  updateHint();
}

scenarioButton.onclick = () => (scenarioStep == null ? startScenario() : stopScenario());
$('#sc-prev').onclick = () => { scenarioPlaying = false; goToStep((scenarioStep + scenarioSteps.length - 1) % scenarioSteps.length); };
$('#sc-next').onclick = () => { scenarioPlaying = false; goToStep((scenarioStep + 1) % scenarioSteps.length); };
$('#sc-play').onclick = () => { scenarioPlaying = !scenarioPlaying; goToStep(scenarioStep); };
$('#sc-close').onclick = stopScenario;

try {
  const { createLab } = await import('./scene.js');
  $('#model').hidden = $('#labels').hidden = false;
  lab = createLab($('#model'), $('#labels'), ports, choose, {
    view(zoom, overhead) {
      $('#out').disabled = zoom <= 0.7;
      $('#in').disabled = zoom >= 2;
      topView.setAttribute('aria-pressed', overhead);
    },
    fallback,
  });
  enableControls('3d');
  choose(selected);
  $('#in').onclick = () => lab.zoom(0.2);
  $('#out').onclick = () => lab.zoom(-0.2);
  $('#pan').onclick = () => {
    panOn = $('#pan').getAttribute('aria-pressed') !== 'true';
    $('#pan').setAttribute('aria-pressed', panOn);
    lab.setPanMode(panOn);
    updateHint();
  };
  topView.onclick = () => lab.view(topView.getAttribute('aria-pressed') !== 'true');
  $('#reset').onclick = () => {
    panOn = false;
    $('#pan').setAttribute('aria-pressed', 'false');
    lab.setPanMode(false);
    setTraffic(false);
    lab.view(false);
    choose(null);
  };
} catch (error) {
  console.warn('3D view unavailable', error);
  fallback();
}
