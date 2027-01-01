'use strict';

const menus = document.querySelectorAll('header details');
const languages = document.querySelectorAll('.choices a');
const sections = Array.from(document.querySelectorAll('.desktop a'));
const bar = document.querySelector('header');
const targets = sections.map(link => document.getElementById(link.hash.slice(1)));

document.addEventListener('click', event => {
  for (const menu of menus) {
    if (!menu.contains(event.target) || event.target.closest('a')) menu.open = false;
  }
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  for (const menu of menus) {
    if (!menu.open) continue;
    menu.open = false;
    menu.querySelector('summary').focus();
  }
});

document.addEventListener('focusin', event => {
  for (const menu of menus) {
    if (!menu.contains(event.target)) menu.open = false;
  }
});

// Keep the same section when switching language.
function syncLanguageLinks() {
  const ids = [...sections.map(link => link.hash), '#contact'];
  for (const link of languages) link.hash = ids.includes(location.hash) ? location.hash : '';
}
syncLanguageLinks();
window.addEventListener('hashchange', syncLanguageLinks);

let pending = false;
function updateNavigation() {
  pending = false;
  const threshold = bar.offsetHeight + window.innerHeight * 0.22;
  let current = 0;
  targets.forEach((item, i) => {
    if (item.getBoundingClientRect().top <= threshold) current = i;
  });
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
    current = targets.length - 1;
  }
  sections.forEach((link, i) => {
    if (i === current) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function scheduleNavigation() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(updateNavigation);
}
updateNavigation();
window.addEventListener('scroll', scheduleNavigation, { passive: true });
window.addEventListener('resize', scheduleNavigation);
document.querySelectorAll('.areas details').forEach(item => item.addEventListener('toggle', scheduleNavigation));

const copy = document.querySelector('address button');
const feedback = document.querySelector('address output');
if (navigator.clipboard && navigator.clipboard.writeText) {
  copy.hidden = false;
  let dismiss;
  copy.addEventListener('click', async () => {
    const address = document.querySelector('address a').textContent;
    try {
      await navigator.clipboard.writeText(address);
      feedback.textContent = copy.dataset.copied;
    } catch {
      feedback.textContent = copy.dataset.failed;
    }
    clearTimeout(dismiss);
    dismiss = setTimeout(() => { feedback.textContent = ''; }, 2500);
  });
}
document.getElementById('year').textContent = Math.max(2027, new Date().getFullYear());
