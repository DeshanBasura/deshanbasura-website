document.getElementById('year').textContent = new Date().getFullYear();

const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('nav');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') !== 'true';
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  nav.classList.toggle('open', open);
});
nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  nav.classList.remove('open');
  menu.setAttribute('aria-expanded', 'false');
  menu.setAttribute('aria-label', 'Open menu');
}));
document.querySelectorAll('[data-service]').forEach(link => link.addEventListener('click', () => {
  document.getElementById('service').value = link.dataset.service;
}));
document.getElementById('booking-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const val = key => String(data.get(key) || '').trim();
  const message = `Hello Deshan, I would like to request a consultation.\n\nName: ${val('name')}\nService: ${val('service')}\nDate of birth: ${val('birthDate')}\nTime of birth: ${val('birthTime')}\nPlace of birth: ${val('birthPlace')}\nQuestions: ${val('questions')}\nPreferred format: ${val('format')}\nPreferred date/time: ${val('preferred') || 'Flexible'}\n\nPlease let me know the next available time and payment details.`;
  window.open(`https://wa.me/94771871020?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});

