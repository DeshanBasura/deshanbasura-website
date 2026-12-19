import { content, fresh, validateReviews } from './content.js';
import { currentLanguage } from './language.js';

const section = document.getElementById('reviews');
const carousel = section.querySelector('.review-carousel');
const track = section.querySelector('.review-track');
const dots = section.querySelector('.review-dots');
const toggle = section.querySelector('.review-toggle');
const note = section.querySelector('.review-preview-note');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
// Sample reviews are for the local preview only; the live site shows real ones or hides the section.
const preview = ['localhost', '127.0.0.1'].includes(location.hostname);

let reviews = [];
let index = 0;
let paused = calm;
const holds = new Set();

const text = (key, values = {}) => content.copy[currentLanguage][key].replace(/\{(\w+)\}/g, (_, name) => values[name]);

function updatePlayback() {
  const playing = !paused && reviews.length > 1;
  carousel.classList.toggle('is-playing', playing);
  carousel.classList.toggle('is-held', holds.size > 0);
  track.setAttribute('aria-live', playing ? 'off' : 'polite');
  toggle.hidden = calm || reviews.length < 2;
  toggle.classList.toggle('is-paused', paused);
  toggle.setAttribute('aria-label', text(paused ? 'reviewsPlay' : 'reviewsPause'));
}

function show(next, direction = 1) {
  const count = reviews.length;
  const previous = index;
  index = (next + count) % count;
  carousel.style.setProperty('--dir', direction);
  [...track.children].forEach((slide, i) => {
    const active = i === index;
    slide.classList.toggle('is-active', active);
    slide.classList.toggle('is-leaving', i === previous && !active);
    slide.inert = !active;
    slide.setAttribute('aria-hidden', String(!active));
  });
  [...dots.children].forEach((dot, i) => dot.setAttribute('aria-current', String(i === index)));
}

function step(direction) {
  if (reviews.length > 1) show(index + direction, direction);
}

function render() {
  if (!reviews.length || !content.copy[currentLanguage]) return;
  track.replaceChildren(...reviews.map((review, i) => {
    const slide = document.createElement('figure');
    slide.className = 'review-slide';
    slide.setAttribute('role', 'group');
    slide.setAttribute('aria-roledescription', 'slide');
    slide.setAttribute('aria-label', text('reviewsSlide', { i: i + 1, n: reviews.length }));
    const quote = document.createElement('blockquote');
    const words = document.createElement('p');
    words.textContent = review.text[currentLanguage];
    quote.append(words);
    const caption = document.createElement('figcaption');
    const name = document.createElement('strong');
    name.textContent = review.name[currentLanguage];
    const meta = document.createElement('span');
    meta.textContent = [review.place?.[currentLanguage], review.session && text('reviewsSession', { n: review.session })]
      .filter(Boolean).join(' · ');
    caption.append(name, meta);
    slide.append(quote, caption);
    return slide;
  }));
  dots.replaceChildren(...reviews.map((_, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'review-dot';
    dot.setAttribute('aria-label', text('reviewsGoTo', { i: i + 1 }));
    dot.innerHTML = '<span class="review-dot-bar"><span class="review-dot-fill"></span></span>';
    dot.addEventListener('click', () => { if (i !== index) show(i, i > index ? 1 : -1); });
    return dot;
  }));
  dots.hidden = reviews.length < 2;
  section.querySelectorAll('.review-arrow').forEach(arrow => { arrow.hidden = reviews.length < 2; });
  show(index);
  updatePlayback();
}

export async function refreshReviews() {
  const all = validateReviews(await (await fresh('content/reviews.json')).json());
  reviews = all.filter(review => !review.sample || preview);
  section.hidden = !reviews.length;
  note.hidden = !reviews.some(review => review.sample);
  index = Math.min(index, Math.max(reviews.length - 1, 0));
  render();
}

function hold(reason, on) {
  if (on) holds.add(reason); else holds.delete(reason);
  updatePlayback();
}

dots.addEventListener('animationend', event => {
  if (event.animationName === 'review-progress') step(1);
});
section.querySelectorAll('.review-arrow').forEach(arrow => {
  arrow.addEventListener('click', () => step(Number(arrow.dataset.step)));
});
toggle.addEventListener('click', () => { paused = !paused; updatePlayback(); });
carousel.addEventListener('keydown', event => {
  if (event.key === 'ArrowRight') step(1);
  else if (event.key === 'ArrowLeft') step(-1);
});
carousel.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') hold('hover', true); });
carousel.addEventListener('pointerleave', () => hold('hover', false));
carousel.addEventListener('focusin', () => hold('focus', true));
carousel.addEventListener('focusout', event => { if (!carousel.contains(event.relatedTarget)) hold('focus', false); });
document.addEventListener('visibilitychange', () => hold('hidden', document.hidden));
new IntersectionObserver(([entry]) => hold('offscreen', !entry.isIntersecting)).observe(carousel);

let swipeStart = null;
track.addEventListener('pointerdown', event => { if (event.pointerType !== 'mouse') swipeStart = event.clientX; });
track.addEventListener('pointerup', event => {
  if (swipeStart === null) return;
  const distance = event.clientX - swipeStart;
  swipeStart = null;
  if (Math.abs(distance) > 40) step(distance < 0 ? 1 : -1);
});
track.addEventListener('pointercancel', () => { swipeStart = null; });

document.addEventListener('languagechange', render);
