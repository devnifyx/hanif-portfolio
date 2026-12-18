const byId = id => document.getElementById(id);
const modes = document.querySelectorAll('[data-mode]');
const nodes = document.querySelectorAll('[data-stage]');
const address = byId('address');
let local = false;
let stage = 0;

function showStage(index) {
  stage = index;
  const steps = [
    local
      ? ['Connect inside Ubuntu', 'The SSH client and Docker share one VM. The request goes to 127.0.0.1 on port 2222 without a separate Windows client.']
      : ['Connect from Windows', 'PowerShell sends an SSH request to the Ubuntu VM’s host-only address on port 2222.'],
    ['Enter the decoy', 'Docker forwards the request to Cowrie. It records the login attempt and shows an emulated Linux shell if the login succeeds.'],
    ['Read the evidence', 'Match the session ID across connection, login and command events in cowrie.json. The TTY recording lets you replay the terminal session.'],
  ];
  nodes.forEach((node, i) => node.setAttribute('aria-pressed', i === index));
  byId('count').textContent = '0' + (index + 1) + ' / 03';
  byId('stage').textContent = steps[index][0];
  byId('explain').textContent = steps[index][1];
  byId('prev').disabled = index === 0;
  byId('next').querySelector('span').textContent = index === steps.length - 1 ? 'Restart' : 'Next stage';
}

function isPrivateIP(value) {
  const parts = value.split('.');
  if (parts.length !== 4 || !parts.every(octet => /^(0|[1-9]\d{0,2})$/.test(octet) && Number(octet) <= 255)) return false;
  const [a, b] = parts.map(Number);
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
}

function updateCommands() {
  const host = local ? '127.0.0.1' : address.value.trim();
  const valid = local || isPrivateIP(host);
  byId('error').hidden = valid;
  address.setAttribute('aria-invalid', !valid);
  const hint = 'Enter a valid private VM address in Lab requirements.';
  byId('run').textContent = valid
    ? 'sudo docker run -d --name cowrie -p ' + host + ':2222:2222 cowrie/cowrie:latest'
    : hint;
  byId('ssh').textContent = valid ? 'ssh -p 2222 root@' + host : hint;
  for (const id of ['run', 'ssh']) byId(id).nextElementSibling.disabled = !valid;
}

function selectMode(mode) {
  local = mode === 'local';
  modes.forEach(button => button.setAttribute('aria-pressed', button.dataset.mode === mode));
  byId('client').textContent = byId('mode-name').textContent = local ? 'Ubuntu VM' : 'Windows PC';
  document.querySelector('.client use').setAttribute('href', 'devices.svg#' + (local ? 'local' : 'client'));
  byId('terminal').textContent = local ? 'Local terminal' : 'PowerShell';
  byId('vm-config').hidden = local;
  byId('local-note').hidden = !local;
  byId('bind-note').textContent = local
    ? 'After the download, disconnect the VM’s network adapter. Bind the port to loopback for a test inside Ubuntu.'
    : 'Use a VMware host-only adapter shared with Windows. After the download, disconnect the NAT adapter and confirm the VM address in Lab requirements before running this block.';
  byId('test-note').textContent = local
    ? 'Open a second terminal on the same Ubuntu VM. Connect to the loopback address.'
    : 'On your Windows PC, open PowerShell. Confirm that the destination is your own lab VM.';
  updateCommands();
  showStage(0);
}

for (const code of document.querySelectorAll('pre code')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.innerHTML = '<svg aria-hidden="true"><use href="/icons.svg#copy"/></svg><span aria-live="polite">Copy</span>';
  const label = button.querySelector('span');
  let timer;
  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      label.textContent = 'Copied';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(code);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      label.textContent = 'Selected';
    }
    clearTimeout(timer);
    timer = setTimeout(() => { label.textContent = 'Copy'; }, 2000);
  });
  code.after(button);
}
modes.forEach(button => button.addEventListener('click', () => selectMode(button.dataset.mode)));
nodes.forEach(node => node.addEventListener('click', () => showStage(Number(node.dataset.stage))));
byId('prev').addEventListener('click', () => showStage(stage - 1));
byId('next').addEventListener('click', () => showStage((stage + 1) % nodes.length));
address.addEventListener('input', updateCommands);
selectMode('windows');
