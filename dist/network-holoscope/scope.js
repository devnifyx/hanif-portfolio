// Network Holoscope: an interactive model of the open-source Holoscope platform (SmartData-Polito/Holoscope).
// Everything here is simulated in the browser. Component names and roles follow the project's README and folders.
const repo = 'https://github.com/SmartData-Polito/Holoscope/tree/main/';

const nodes = [
  { id:'master', name:'Master node', short:'Master', role:'K3s server · WireGuard hub', color:'#58f593', x:0, z:0,
    description:'The control centre. It runs the K3s control plane, ends the WireGuard tunnel from every edge node, stores events in ClickHouse and coordinates federated learning.',
    apps:[['K3s server','infrastructure/ansible'],['WireGuard server','infrastructure/ansible'],['ClickHouse','applications/clickhouse'],['Flower server','applications/idarkvec']] },
  { id:'honeypots', name:'Honeypots', short:'Honeypots', role:'Active probe · low-interaction', color:'#56e6f2', x:-3.1, z:-4.95, rate:12, ingress:true,
    description:'Decoy services. Cowrie imitates SSH and Telnet and Nginx imitates a web server. Attackers try to log in or probe them and every attempt is logged. Low-interaction means the service is emulated, not a real machine.',
    apps:[['Cowrie · SSH/Telnet','applications/cowrie'],['Nginx · HTTP/HTTPS','applications/nginx']] },
  { id:'learning', name:'Federated client', short:'FL client', role:'Federated learning · IDarkVec', color:'#bb99ff', x:3.1, z:-4.95, rate:4,
    description:'Trains a model on the data its own site collected. Only model updates leave the node, never raw traffic, so sites can learn together without sharing data.',
    apps:[['Flower client','applications/idarkvec']] },
  { id:'telescope', name:'Reactive telescope', short:'Telescope', role:'Active probe · UDP/TCP responder', color:'#59b5ff', x:5.85, z:0, rate:21, ingress:true,
    description:'A network telescope that answers. It listens for UDP and TCP packets, crafts a stateless reply and logs everything to ClickHouse. A reply can make a scanner reveal more of what it sends.',
    apps:[['UDP Responder','applications/udp-responder'],['L4 Responder','applications/l4responder']] },
  { id:'darknet', name:'Darknet probe', short:'Darknet', role:'Passive probe · edge agent', color:'#ff85bd', x:3.1, z:4.95, rate:38, ingress:true,
    description:'Watches a block of addresses where no real service lives. Nobody has a reason to contact them, so whatever arrives is scanning or a mistake. It answers only ARP so that the packets reach it, then records them.',
    apps:[['Darknet','applications/darknet']] },
  { id:'operator', name:'Operator', short:'Operator', role:'Ansible controller', color:'#6de8b6', x:-3.1, z:4.95, rate:2,
    description:'You, at a terminal. The Ansible playbooks set up WireGuard and K3s (site.yml), publish the images (registry.yml, build.yml) and run the applications (deploy.yml). add_node.yml and reset.yml manage the cluster.',
    apps:[['Ansible playbooks','infrastructure/ansible'],['Helm charts','infrastructure/helm'],['Vagrant dev setup','infrastructure/vagrant']] },
  { id:'testbed', name:'Vulnerable testbed', short:'Testbed', role:'Testbed · vulnerable apps', color:'#ffbb63', x:-5.85, z:0, rate:6, ingress:true,
    description:'A deliberately vulnerable application. Internal nodes can attack it safely, or it can act as a high-interaction honeypot. The repository includes Wordpot, a WordPress honeypot.',
    apps:[['Wordpot','applications/wordpot']] },
];
const at = id => nodes.findIndex(node => node.id === id);
const edgeNote = 'Every edge node also runs Toolbox (iptables and forwarding) and Collector-Sync (packet capture and log sync).';

// Lessons. A step is an 'ingress' (Internet <-> edge node), a 'spoke' (edge node <-> master over WireGuard) or a 'note'.
const lessons = [
  { id:'scan', title:'A scanner meets the darknet', blurb:'Passive probing',
    steps:[
      { type:'ingress', node:'darknet', dir:'in', title:'The internet sweeps for targets',
        text:'Bots and scanners try addresses at random, looking for open services. This one reaches the block of addresses watched by the darknet probe.',
        term:['Scanning','Sending packets to many addresses and ports to find systems that answer.'] },
      { type:'note', node:'darknet', title:'The probe records it and stays quiet',
        text:'No real service lives at these addresses, so nobody legitimate has a reason to send traffic here. The probe only makes the packets reachable and logs who sent what.',
        term:['Darknet','Routable address space with no services. Traffic that arrives is almost always scanning or a mistake.'] },
      { type:'spoke', node:'darknet', dir:'up', title:'Collector-Sync ships the capture',
        text:'The packets are captured on the worker and the logs are synchronised to the master through the WireGuard tunnel.' },
      { type:'note', node:'master', title:'ClickHouse stores the event',
        text:'Each packet becomes a row. Now an analyst can ask which ports are being scanned, from where, and how that changes over time.' },
    ],
    quiz:{ q:'Why is traffic arriving at a darknet interesting?',
      options:['Real users visit those addresses','No service lives there, so it is almost always scanning','It is always encrypted'],
      answer:1, why:'Correct. Because nothing is hosted there, legitimate traffic is rare, so what arrives is mostly scanning, backscatter or misconfiguration.' } },

  { id:'ssh', title:'Brute force on a honeypot', blurb:'Active probing',
    steps:[
      { type:'ingress', node:'honeypots', dir:'in', title:'A bot tries to log in over SSH',
        text:'Automated tools try common usernames and passwords on port 22, thousands of times a day, against any server they find.' },
      { type:'note', node:'honeypots', title:'Cowrie plays along',
        text:'Cowrie imitates an SSH and Telnet server. It records every username, password and command, and can show a fake shell. Nothing on a real system is touched.',
        term:['Low-interaction honeypot','Emulates a service instead of running the real one, so it is safer and cheaper to run.'] },
      { type:'spoke', node:'honeypots', dir:'up', title:'The logs travel to the master',
        text:'Collector-Sync sends the session logs over the encrypted WireGuard tunnel.' },
      { type:'note', node:'master', title:'Patterns appear across sites',
        text:'With many nodes sending data to one ClickHouse store, you can see the same password lists and the same source addresses hitting different places.' },
    ],
    quiz:{ q:'What does “low-interaction” mean for a honeypot?',
      options:['It emulates the service rather than running a real one','It accepts only one connection at a time','It never writes logs'],
      answer:0, why:'Correct. A low-interaction honeypot imitates the service. A high-interaction one runs the real thing, which shows more but is riskier.' } },

  { id:'reactive', title:'A telescope that answers', blurb:'Reactive probing',
    steps:[
      { type:'ingress', node:'telescope', dir:'in', title:'A UDP packet arrives',
        text:'A scanner sends a UDP packet to an address watched by the reactive telescope. A passive darknet would just record it.' },
      { type:'ingress', node:'telescope', dir:'out', title:'The responder crafts a reply',
        text:'The UDP Responder builds an answer on the spot without keeping any connection state. It stays light enough to handle large volumes.',
        term:['Stateless reply','A response built from the incoming packet alone, with no connection remembered afterwards.'] },
      { type:'ingress', node:'telescope', dir:'in', title:'The sender may reveal more',
        text:'Getting an answer can encourage a scanner to continue, so the telescope sees more of what it is trying to do than silence would show.' },
      { type:'spoke', node:'telescope', dir:'up', title:'Everything is logged centrally',
        text:'Both the incoming packets and the replies are written to ClickHouse on the master.' },
    ],
    quiz:{ q:'How is a reactive telescope different from a passive darknet probe?',
      options:['It sends replies to the traffic it receives','It cannot store logs','It only works on IPv6'],
      answer:0, why:'Correct. Passive probes only listen. A reactive telescope answers, which can reveal more about the sender.' } },

  { id:'learn', title:'Learning without sharing data', blurb:'Federated learning',
    steps:[
      { type:'spoke', node:'learning', dir:'down', title:'The server sends the current model',
        text:'The Flower server on the master sends the shared IP-reputation model to a client at the edge.',
        term:['Federated learning','Training one model across many sites by exchanging model updates instead of raw data.'] },
      { type:'note', node:'learning', title:'The client trains on local data',
        text:'The client improves the model using the events collected by its own probes. That data stays on the site.' },
      { type:'spoke', node:'learning', dir:'up', title:'Only the update comes back',
        text:'What travels to the master is the change to the model, not the captured packets. Raw traffic never leaves the node.' },
      { type:'note', node:'master', title:'The server combines the updates',
        text:'Updates from every client are aggregated into a better model, and the next round starts. IDarkVec uses this to build a reputation for IP addresses.' },
    ],
    quiz:{ q:'What does a client send back to the server?',
      options:['The raw packets it captured','An update to the model','Its Ansible inventory'],
      answer:1, why:'Correct. Only model updates travel back. That is what lets sites learn together without exposing their raw data.' } },

  { id:'deploy', title:'Deploy with Ansible', blurb:'Operations',
    steps:[
      { type:'note', node:'operator', title:'You describe the environment',
        text:'In the inventory you list the master and the agents (dev or prod) and choose which applications to run under deploy_applications.',
        term:['Inventory','The list of machines Ansible manages, grouped by role.'] },
      { type:'spoke', node:'operator', dir:'up', title:'site.yml builds the cluster',
        text:'It sets up WireGuard, then installs the K3s server on the master and the K3s agents on the edge nodes.' },
      { type:'spoke', node:'honeypots', dir:'down', title:'Images and charts reach the edge',
        text:'registry.yml deploys a local container registry, build.yml builds and pushes every image and deploy.yml installs the Helm charts you selected.' },
      { type:'note', node:'honeypots', title:'The applications start as pods',
        text:'K3s schedules the containers on the agent. Cowrie, Nginx and the other probes are now running and sending data back.' },
    ],
    quiz:{ q:'Which playbook sets up WireGuard and K3s?',
      options:['deploy.yml','site.yml','reset.yml'],
      answer:1, why:'Correct. site.yml configures WireGuard and K3s. registry.yml, build.yml and deploy.yml then publish and run the applications.' } },
];

const $ = id => document.getElementById(id);
const canvas = $('model');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const phone = matchMedia('(max-width:960px)');
let source = 0, paused = reduced.matches;
let yaw = 0, pitch = .55, zoom = 1, width, height, scene;
let time = 0, last = 0, frame = 0, sampled = -1;

// ---- progress (lessons answered correctly), kept only if storage is available ----
const storeKey = 'holoscope-lessons';
let done = new Set();
try { done = new Set(JSON.parse(localStorage.getItem(storeKey) || '[]')); } catch { /* private mode */ }
function remember() {
  try { localStorage.setItem(storeKey, JSON.stringify([...done])); } catch { /* ignore */ }
  const count = lessons.filter(l => done.has(l.id)).length;
  $('progress').textContent = count ? count + '/' + lessons.length : '';
  document.querySelectorAll('#lessons li').forEach((li, i) => li.classList.toggle('done', done.has(lessons[i].id)));
}

// ---- component labels + inspector ----
const labels = nodes.map((node, i) => {
  const label = document.createElement('button');
  label.className = 'node';
  label.style.setProperty('--tone', node.color);
  label.setAttribute('aria-label', node.name);
  label.addEventListener('click', () => { select(i); if (!lesson) showTab('inspect'); });
  $('labels').append(label);
  $('source').add(new Option(node.name, i));
  return label;
});
const tags = nodes.map((node, i) => {
  if (!node.ingress) return null;
  const tag = document.createElement('span');
  tag.className = 'inet';
  tag.textContent = 'Internet';
  tag.hidden = true;
  $('labels').append(tag);
  return tag;
});
const tunnels = nodes.length - 1;
const totals = nodes.length + ' components · ' + tunnels + ' tunnels';

function select(index) {
  const node = nodes[index];
  source = index;
  $('source').value = index;
  document.querySelector('aside').style.setProperty('--tone', node.color);
  $('role').textContent = node.role;
  $('degree').textContent = index ? 'edge node' : tunnels + ' tunnels';
  $('description').textContent = node.description;
  $('apps').replaceChildren(...node.apps.map(([name, path]) => {
    const item = document.createElement('li');
    const link = document.createElement('a');
    link.href = repo + path;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = name;
    item.append(link);
    return item;
  }));
  $('shared').textContent = node.ingress || index === 2 ? edgeNote : '';
  $('shared').hidden = !$('shared').textContent;
  labels.forEach((el, i) => el.setAttribute('aria-pressed', i === index));
  plot();
  if (scene) position();
}

// A deterministic sample per second keeps the same history when switching components.
function throughput(index, t) {
  if (!index) return nodes.slice(1).reduce((sum, _, i) => sum + throughput(i + 1, t), 0);
  const wave = Math.sin(t * .37 + index * 3) * .18 + Math.cos(t * 1.22 + index) * .19;
  const burst = Math.pow(Math.sin(t * 1.73 + index * .91), 8) * .52;
  return nodes[index].rate * (.74 + wave + burst);
}
function plot() {
  sampled = Math.floor(time);
  const samples = Array.from({ length: 31 }, (_, i) => throughput(source, sampled - 30 + i));
  const scale = 53 / Math.max(...samples);
  const line = samples.map((v, i) => (i ? 'L' : 'M') + i * 10 + ' ' + (62 - v * scale).toFixed(1)).join(' ');
  $('line').setAttribute('d', line);
  $('area').setAttribute('d', line + 'L300 64H0Z');
  $('rate').textContent = samples.at(-1).toFixed(1);
}

// ---- tabs ----
function showTab(name) {
  const learn = name === 'learn';
  $('tab-inspect').setAttribute('aria-selected', !learn);
  $('tab-learn').setAttribute('aria-selected', learn);
  $('panel-inspect').hidden = learn;
  $('panel-learn').hidden = !learn;
}
$('tab-inspect').onclick = () => showTab('inspect');
$('tab-learn').onclick = () => showTab('learn');
$('tab-inspect').parentElement.onkeydown = e => {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const learn = $('tab-learn').getAttribute('aria-selected') !== 'true';
  showTab(learn ? 'learn' : 'inspect');
  (learn ? $('tab-learn') : $('tab-inspect')).focus();
};

// ---- lessons ----
let lesson = null; // { index, step, start, auto, finished }
const moveTime = 1.8, noteTime = 2.8;
const stepSeconds = step => step.type === 'note' ? noteTime : moveTime;

lessons.forEach((l, i) => {
  const item = document.createElement('li');
  const button = document.createElement('button');
  button.innerHTML = '<span class="num"></span><span class="what"><b></b><small></small></span><svg aria-hidden="true"><use href="/icons.svg#chevron-right"/></svg>';
  button.querySelector('.num').textContent = String(i + 1).padStart(2, '0');
  button.querySelector('b').textContent = l.title;
  button.querySelector('small').textContent = l.blurb + ' · ' + l.steps.length + ' steps';
  button.onclick = () => startLesson(i);
  item.append(button);
  $('lessons').append(item);
});

function placeCard() {
  // On phones the lesson card sits under the model; on larger screens it lives in the Lessons tab.
  const target = phone.matches ? $('cardSlot') : $('learnSlot');
  if ($('lessonCard').parentElement !== target) target.append($('lessonCard'));
  $('model').closest('.viewport').classList.toggle('with-card', phone.matches && !!lesson);
}
phone.addEventListener('change', () => { placeCard(); if (scene) resize(); });

function startLesson(index) {
  lesson = { index, step: 0, start: time, auto: true, finished: false, answered: false };
  showTab('learn');
  $('lessonPicker').hidden = !phone.matches;
  $('lessonCard').hidden = false;
  $('stop').hidden = false;
  $('hint').hidden = true;
  placeCard();
  renderStep();
  if (phone.matches) document.querySelector('.viewport').scrollIntoView({ block: 'nearest', behavior: reduced.matches ? 'instant' : 'smooth' });
  playback(false);
}
function endLesson() {
  lesson = null;
  $('lessonCard').hidden = true;
  $('lessonPicker').hidden = false;
  $('stop').hidden = true;
  $('hint').hidden = false;
  $('totals').textContent = totals;
  tags.forEach(tag => tag && (tag.hidden = true));
  placeCard();
  if (scene) resize();
  draw();
}
function goStep(step, settle = false) {
  const steps = lessons[lesson.index].steps;
  lesson.step = Math.max(0, Math.min(steps.length - 1, step));
  lesson.finished = false;
  // Stepping while the simulation is paused shows the step already played out.
  lesson.start = settle || paused ? time - stepSeconds(steps[lesson.step]) : time;
  renderStep();
  draw();
}
function renderStep() {
  const l = lessons[lesson.index], step = l.steps[lesson.step];
  $('lessonTag').textContent = 'Lesson ' + (lesson.index + 1) + '/' + lessons.length + ' · Step ' + (lesson.step + 1) + '/' + l.steps.length;
  $('stepTitle').textContent = step.title;
  $('stepText').textContent = step.text;
  $('stepTerm').hidden = !step.term;
  if (step.term) {
    const [name, meaning] = step.term;
    const label = document.createElement('b');
    label.textContent = name;
    $('stepTerm').replaceChildren(label, ' ' + meaning);
  }
  $('dots').replaceChildren(...l.steps.map((s, i) => {
    const dot = document.createElement('button');
    dot.textContent = i + 1;
    dot.setAttribute('aria-label', 'Step ' + (i + 1) + ': ' + s.title);
    dot.setAttribute('aria-current', i === lesson.step ? 'step' : 'false');
    dot.classList.toggle('seen', i < lesson.step);
    dot.onclick = () => { lesson.auto = false; goStep(i, true); renderAuto(); };
    return dot;
  }));
  $('prev').disabled = lesson.step === 0;
  $('next').disabled = lesson.finished;
  $('totals').textContent = nodes[at(step.node)].short + ' · ' + (lesson.step + 1) + '/' + l.steps.length;
  $('quiz').hidden = true;
  renderAuto();
  const node = at(step.node);
  tags.forEach((tag, i) => tag && (tag.hidden = !(step.type === 'ingress' && i === node)));
  if (scene) position();
}
function renderAuto() {
  const on = lesson.auto && !lesson.finished;
  $('auto').querySelector('span').textContent = lesson.finished ? 'Replay' : on ? 'Hold' : 'Auto-play';
  $('auto').querySelector('use').setAttribute('href', '/icons.svg#' + (lesson.finished ? 'rotate-ccw' : on ? 'pause' : 'play'));
}
function finishLesson() {
  lesson.finished = true;
  lesson.auto = false;
  renderAuto();
  $('next').disabled = true;
  const l = lessons[lesson.index];
  $('question').textContent = l.quiz.q;
  $('answer').textContent = '';
  $('answer').className = 'answer';
  $('nextLesson').hidden = true;
  $('options').replaceChildren(...l.quiz.options.map((text, i) => {
    const option = document.createElement('button');
    option.textContent = text;
    option.onclick = () => answer(i, option);
    return option;
  }));
  $('quiz').hidden = false;
}
function answer(index, button) {
  const l = lessons[lesson.index];
  const right = index === l.quiz.answer;
  [...$('options').children].forEach((o, i) => { o.disabled = right; o.classList.toggle('right', right && i === index); });
  button.classList.toggle('wrong', !right);
  $('answer').textContent = right ? l.quiz.why : 'Not quite. Read the step again, or press Replay to watch the path once more.';
  $('answer').className = 'answer ' + (right ? 'ok' : 'no');
  if (right) {
    done.add(l.id);
    remember();
    $('nextLesson').hidden = lesson.index === lessons.length - 1;
  }
}
$('nextLesson').onclick = () => startLesson(lesson.index + 1);
$('prev').onclick = () => { lesson.auto = false; goStep(lesson.step - 1, true); };
$('next').onclick = () => {
  lesson.auto = false;
  if (lesson.step === lessons[lesson.index].steps.length - 1) finishLesson(); else goStep(lesson.step + 1, true);
};
$('auto').onclick = () => {
  if (lesson.finished) { lesson.auto = true; goStep(0); playback(false); return; }
  lesson.auto = !lesson.auto;
  if (lesson.auto) { goStep(lesson.step); playback(false); }
  renderAuto();
};
$('lessonBack').onclick = endLesson;
$('stop').onclick = endLesson;

// What the 3D scene highlights, and where the packet is, for the lesson step in progress.
function lessonTrace() {
  if (!lesson) return null;
  const step = lessons[lesson.index].steps[lesson.step];
  const index = at(step.node);
  const progress = Math.min(1, (time - lesson.start) / stepSeconds(step));
  const trace = { nodes:[index], spokes:[], ingress:[], packet:null, progress };
  if (step.type === 'spoke') {
    trace.nodes.push(0);
    trace.spokes.push(index);
    trace.packet = { type:'spoke', index, progress: step.dir === 'up' ? progress : 1 - progress };
  } else if (step.type === 'ingress') {
    trace.ingress.push(index);
    trace.packet = { type:'ingress', index, progress: step.dir === 'in' ? progress : 1 - progress };
  }
  return trace;
}

function draw() { scene?.draw(time, source, lessonTrace()); }
function animate(now) {
  frame = 0;
  if (paused || document.hidden || !scene) return;
  if (last) time += Math.min(.1, (now - last) / 1000);
  last = now;
  if (sampled !== Math.floor(time)) plot();
  if (lesson && !lesson.finished && lesson.auto) {
    const steps = lessons[lesson.index].steps;
    if (time - lesson.start >= stepSeconds(steps[lesson.step])) {
      if (lesson.step < steps.length - 1) goStep(lesson.step + 1); else finishLesson();
    }
  }
  draw();
  if (!paused) frame = requestAnimationFrame(animate);
}
function playback(stop) {
  paused = stop;
  document.body.classList.toggle('paused', paused);
  document.querySelector('.status').textContent = paused ? 'Sim paused' : 'Simulation';
  const action = paused ? 'Resume simulation' : 'Pause simulation';
  $('pause').title = action;
  $('pause').setAttribute('aria-label', action);
  $('pause').querySelector('use').setAttribute('href', '/icons.svg#' + (paused ? 'play' : 'pause'));
  cancelAnimationFrame(frame);
  last = 0;
  if (!paused && !document.hidden) frame = requestAnimationFrame(animate);
}
$('source').onchange = e => select(Number(e.target.value));
$('pause').onclick = () => playback(!paused);
document.addEventListener('visibilitychange', () => playback(paused));
reduced.addEventListener('change', e => playback(e.matches));

// ---- camera ----
function position() {
  const coords = scene.place(yaw, pitch, zoom);
  const occupied = [];
  const order = nodes.map((_, i) => i).sort((a, b) => coords[a].depth - coords[b].depth);
  order.unshift(...order.splice(order.indexOf(source), 1));
  for (const i of order) {
    const button = labels[i], point = coords[i];
    const half = button.offsetWidth / 2 + 3;
    const x = Math.max(half, Math.min(width - half, point.x));
    let y = Math.min(height - 68, point.y);
    let visible = point.x >= 0 && point.x <= width && point.y >= 20 && point.y < height + 15;
    const overlaps = () => occupied.some(p => Math.abs(p.x - x) < p.half + half && Math.abs(p.y - y) < 34);
    if (overlaps()) y -= 35;
    visible = visible && !overlaps() && y > 38;
    if (visible) occupied.push({ x, y, half });
    button.style.visibility = visible ? 'visible' : 'hidden';
    button.style.left = x + 'px';
    button.style.top = y + 'px';
  }
  for (const spot of coords.ingress) {
    const tag = tags[spot.index];
    tag.style.left = Math.max(30, Math.min(width - 30, spot.x)) + 'px';
    tag.style.top = Math.max(40, Math.min(height - 70, spot.y)) + 'px';
  }
  $('top').setAttribute('aria-pressed', pitch > 1.5);
  $('orbit').setAttribute('aria-pressed', pitch <= 1.5);
  $('minus').disabled = zoom <= .7;
  $('plus').disabled = zoom >= 1.6;
  draw();
}
function resize() {
  width = $('stage').clientWidth;
  height = $('stage').clientHeight;
  labels.forEach((el, i) => el.textContent = width < 540 ? nodes[i].short : nodes[i].name);
  scene.resize(width, height);
  position();
}
function reset(overhead = false) {
  yaw = 0;
  pitch = overhead ? Math.PI / 2 - .001 : .55;
  zoom = 1;
  position();
}
function changeZoom(step) {
  zoom = Math.max(.7, Math.min(1.6, Math.round((zoom + step) * 100) / 100));
  position();
}
function rotate(dx, dy) {
  yaw -= dx;
  pitch = Math.max(.32, Math.min(Math.PI / 2 - .001, pitch + dy));
  position();
}
$('orbit').onclick = () => reset();
$('top').onclick = () => reset(true);
$('reset').onclick = () => reset();
$('plus').onclick = () => changeZoom(.15);
$('minus').onclick = () => changeZoom(-.15);
let drag;
canvas.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  canvas.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: false };
};
canvas.onpointermove = e => {
  if (drag?.id !== e.pointerId) return;
  const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  if (!drag.moved && Math.hypot(dx, dy) < 4) return;
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, moved: true };
  rotate(dx * .008, dy * .006);
};
canvas.onpointerup = e => {
  if (drag?.id !== e.pointerId) return;
  if (!drag.moved) {
    const b = canvas.getBoundingClientRect();
    const index = scene.pick(e.clientX - b.left, e.clientY - b.top);
    if (index !== undefined) { select(index); if (!lesson) showTab('inspect'); }
  }
  drag = null;
};
canvas.onpointercancel = () => { drag = null; };
canvas.onkeydown = e => {
  switch (e.key) {
    case 'ArrowLeft': rotate(.14, 0); break;
    case 'ArrowRight': rotate(-.14, 0); break;
    case 'ArrowUp': rotate(0, .12); break;
    case 'ArrowDown': rotate(0, -.12); break;
    case '+': case '=': changeZoom(.15); break;
    case '-': changeZoom(-.15); break;
    case 'Home': reset(); break;
    default: return;
  }
  e.preventDefault();
};
$('expand').hidden = !document.fullscreenEnabled;
$('expand').onclick = async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await document.documentElement.requestFullscreen();
  } catch { $('expand').hidden = true; }
};
document.onfullscreenchange = () => {
  const label = document.fullscreenElement ? 'Exit fullscreen' : 'Fullscreen';
  $('expand').setAttribute('aria-label', label);
  $('expand').title = label;
};

$('totals').textContent = totals;
select(0);
remember();
placeCard();
try {
  const { makeScene } = await import('./hologram.js');
  scene = makeScene(canvas, nodes);
  resize();
  new ResizeObserver(resize).observe($('stage'));
  document.fonts.ready.then(resize);
  playback(paused);
} catch (error) {
  console.warn('WebGL unavailable', error);
  canvas.hidden = $('pause').hidden = document.querySelector('.views').hidden = true;
  document.querySelector('.toolbar').hidden = true;
  document.querySelector('.legend').hidden = true;
  $('labels').classList.add('fallback');
  $('totals').textContent = 'WebGL unavailable · Select a component';
  labels.forEach((el, i) => el.textContent = nodes[i].name);
  // The lessons still work as text: step through them with the buttons.
  $('auto').hidden = true;
  $('stop').hidden = true;
}
