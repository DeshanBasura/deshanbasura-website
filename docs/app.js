import { loadContent } from './content.js';
import { currentLanguage, setLanguage } from './language.js';

const booking = Boolean(document.getElementById('booking-form'));
const controls = document.querySelectorAll('#booking-form button[type="submit"], #send-request, .language-switch button');
const status = document.createElement('div');
status.className = 'content-status';
status.setAttribute('role', 'alert');
status.hidden = true;
document.querySelector('main').before(status);
document.getElementById('year').textContent = new Date().getFullYear();

const calmMotion = matchMedia('(prefers-reduced-motion: reduce)');
if (calmMotion.matches || !('IntersectionObserver' in window)) {
  document.querySelectorAll('svg').forEach(svg => svg.pauseAnimations?.());
} else {
  // Content stays visible without JavaScript; only this class hides it until scrolled into view.
  document.documentElement.classList.add('motion');
  const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('is-visible');
    reveal.unobserve(entry.target);
  }), { rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('[data-reveal]').forEach(element => reveal.observe(element));
}

let page;
let pending = false;
let queued = false;

async function refresh() {
  if (pending) { queued = true; return; }
  pending = true;
  document.body.dataset.contentReady = 'false';
  controls.forEach(control => { control.disabled = true; });
  try {
    if (booking) {
      await loadContent(true);
      page ||= await import('./script.js?v=20261219j');
      await page.refreshContent();
      // Reviews are optional; a problem with them must not block booking.
      import('./reviews.js').then(reviews => reviews.refreshReviews()).catch(error => console.error(error));
    } else {
      // Editorial copy and Markdown are independent; start both requests together.
      const copyRequest = loadContent(false);
      page ||= await import('./editorial.js?v=20261219e');
      await Promise.all([copyRequest, page.refreshContent()]);
    }
    setLanguage(currentLanguage);
    document.body.dataset.contentReady = 'true';
    status.hidden = true;
    controls.forEach(control => { control.disabled = false; });
  } catch (error) {
    console.error(error);
    const message = document.createElement('span');
    message.textContent = 'The latest content could not be loaded. Please try again. / නවතම තොරතුරු ලබාගත නොහැක. නැවත උත්සාහ කරන්න. ';
    const retry = document.createElement('button');
    retry.type = 'button';
    retry.textContent = 'Retry / නැවත උත්සාහ කරන්න';
    retry.addEventListener('click', refresh);
    status.replaceChildren(message, retry);
    status.hidden = false;
  } finally {
    pending = false;
    if (queued) { queued = false; void refresh(); }
  }
}

document.querySelectorAll('[data-lang]').forEach(button => {
  button.addEventListener('click', () => setLanguage(button.dataset.lang));
});
// Only the development server injects the live-reload client that emits this event.
document.addEventListener('contentchange', refresh);
void refresh();
