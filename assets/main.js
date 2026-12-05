import { mountDotField } from './dotfield.js';

document.documentElement.classList.add('js');

// Hero background, kept to the left so the dots stay quiet behind the headline.
const field = document.getElementById('field');
if (field) mountDotField(field, { calm: { x: 0.32, y: 0.5 } });

// Project cards and sections rise once as they enter the viewport.
const reveals = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -8% 0px' });
  reveals.forEach((el) => io.observe(el));
} else {
  reveals.forEach((el) => el.classList.add('in'));
}

// Filter the projects grid by tag. Cards carry data-tags="design engineering".
export function filterProjects(tag) {
  document.querySelectorAll('#projects .project').forEach((card) => {
    const tags = (card.dataset.tags || '').split(/\s+/);
    card.hidden = tag !== 'all' && !tags.includes(tag);
    if (!card.hidden) card.classList.add('in');
  });
  document.querySelectorAll('.filters .chip').forEach((b) => {
    const on = b.dataset.filter === tag;
    b.classList.toggle('on', on);
    b.setAttribute('aria-pressed', String(on));
  });
}
document.querySelectorAll('.filters .chip').forEach((b) => b.addEventListener('click', () => filterProjects(b.dataset.filter)));

// Copy the contact email.
const copy = document.getElementById('copy');
const msg = document.getElementById('copy-msg');
copy?.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('hello@example.com');
    msg.textContent = 'Copied.';
  } catch {
    msg.textContent = 'Copy failed. The address is hello@example.com';
  }
});
