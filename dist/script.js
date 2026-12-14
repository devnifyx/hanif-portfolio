const menuButton = document.querySelector('.menu-toggle');
const menu = document.querySelector('#site-menu');
const mobile = window.matchMedia('(max-width: 760px)');
function setMenu(open) {
  menu.classList.toggle('open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.textContent = open ? 'Close' : 'Menu';
}
function updateMenu() {
  menuButton.hidden = !mobile.matches;
  setMenu(false);
}
document.body.classList.add('menu-ready');
updateMenu();
mobile.addEventListener('change', updateMenu);
menuButton.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', event => {
  if (event.target.closest('a')) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    menuButton.focus();
  }
});

const filters = document.querySelector('.filters');
const projects = [...document.querySelectorAll('.project')];
filters.hidden = false;
filters.addEventListener('click', event => {
  const selected = event.target.closest('button');
  if (!selected) return;
  const category = selected.dataset.filter;
  for (const button of filters.querySelectorAll('button')) {
    button.setAttribute('aria-pressed', String(button === selected));
  }
  for (const project of projects) {
    project.hidden = category !== 'all' && !project.dataset.categories.split(' ').includes(category);
  }
  const count = projects.filter(project => !project.hidden).length;
  document.querySelector('#project-status').textContent = count + (count === 1 ? ' project shown' : ' projects shown');
});

const links = [...menu.querySelectorAll('nav a')];
const sections = links.map(link => document.querySelector(link.hash));
function updateCurrentSection() {
  const nearBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  const section = nearBottom ? sections.at(-1) : sections.findLast(item => item.getBoundingClientRect().top <= 110) || sections[0];
  for (const link of links) {
    if (link.hash === '#' + section.id) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll', updateCurrentSection, { passive: true });
updateCurrentSection();
