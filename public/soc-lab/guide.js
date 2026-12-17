const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

// ---------- copy buttons on every code block ----------
const copyIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="/icons.svg#copy"/></svg>';
const checkIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="/icons.svg#check"/></svg>';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const area = document.createElement('textarea'); // fallback for non-secure contexts
    area.value = text;
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}

for (const block of $$('.code')) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'copy';
  button.innerHTML = copyIcon + '<span>Copy</span>';
  button.setAttribute('aria-label', 'Copy ' + (block.dataset.label || 'command'));
  let timer = 0;
  button.addEventListener('click', async () => {
    const code = $('code', block);
    const ok = await copyText(code.innerText.trimEnd());
    if (!ok) { // the browser refused: select the text so the reader can copy it by hand
      const range = document.createRange();
      range.selectNodeContents(code);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
    }
    button.classList.toggle('is-copied', ok);
    button.innerHTML = (ok ? checkIcon : copyIcon) + '<span>' + (ok ? 'Copied' : 'Selected') + '</span>';
    clearTimeout(timer);
    timer = setTimeout(() => {
      button.classList.remove('is-copied');
      button.innerHTML = copyIcon + '<span>Copy</span>';
    }, 1800);
  });
  block.append(button);
}

// ---------- progress: tick a step done, remembered in this browser ----------
const KEY = 'soc-lab-guide-steps';
const boxes = $$('input[data-step]');
let done = new Set();
try { done = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { /* private mode */ }
// Keep only steps this page has, so stale or edited storage can't push progress past 100%.
done = new Set([...done].filter((step) => boxes.some((box) => box.dataset.step === step)));

function paint() {
  for (const box of boxes) {
    box.checked = done.has(box.dataset.step);
    box.closest('.g-sec').classList.toggle('is-done', box.checked);
    $('#toc a[href="#' + box.closest('.g-sec').id + '"]')?.parentElement.classList.toggle('is-done', box.checked);
  }
  $('#progress-label').textContent = done.size + ' of ' + boxes.length + ' steps';
  $('#progress-bar').style.width = (done.size / boxes.length * 100) + '%';
  try { localStorage.setItem(KEY, JSON.stringify([...done])); } catch { /* ignore */ }
}
for (const box of boxes) {
  box.addEventListener('change', () => {
    if (box.checked) done.add(box.dataset.step); else done.delete(box.dataset.step);
    paint();
  });
}
$('#reset-progress').addEventListener('click', () => { done.clear(); paint(); });
paint();

// ---------- table of contents follows the reader ----------
const links = new Map($$('#toc a').map(a => [a.getAttribute('href').slice(1), a]));
const spy = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    for (const [id, link] of links) {
      const active = id === entry.target.id;
      link.classList.toggle('is-active', active);
      if (active) link.setAttribute('aria-current', 'location'); else link.removeAttribute('aria-current');
    }
  }
}, { rootMargin: '-25% 0px -65% 0px' });
for (const id of links.keys()) spy.observe(document.getElementById(id));

// on phones the contents list starts folded so the guide comes first
const toc = $('.toc-box');
const narrow = matchMedia('(max-width: 1020px)');
const syncToc = () => { toc.open = !narrow.matches; };
syncToc();
narrow.addEventListener('change', syncToc);
