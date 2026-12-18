import { content } from './content.js';

export let currentLanguage = 'en';
try { if (localStorage.getItem('deshan-language') === 'si') currentLanguage = 'si'; } catch {}

export function setLanguage(language) {
  if (!['en', 'si'].includes(language) || !content.copy[language]) return;
  currentLanguage = language;
  const text = content.copy[language];
  try { localStorage.setItem('deshan-language', language); } catch {}
  document.documentElement.lang = language;
  document.body.classList.toggle('is-sinhala', language === 'si');
  document.title = text.title;
  document.querySelectorAll('[data-i18n]').forEach(el => { if (text[el.dataset.i18n] !== undefined) el.textContent = text[el.dataset.i18n]; });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { if (text[el.dataset.i18nPlaceholder] !== undefined) el.placeholder = text[el.dataset.i18nPlaceholder]; });
  document.querySelectorAll('[data-i18n-aria-label]').forEach(el => { if (text[el.dataset.i18nAriaLabel] !== undefined) el.setAttribute('aria-label', text[el.dataset.i18nAriaLabel]); });
  document.querySelectorAll('[data-i18n-alt]').forEach(el => { if (text[el.dataset.i18nAlt] !== undefined) el.alt = text[el.dataset.i18nAlt]; });
  document.querySelectorAll('[data-i18n-content]').forEach(el => { if (text[el.dataset.i18nContent] !== undefined) el.content = text[el.dataset.i18nContent]; });
  document.querySelectorAll('.language-switch button').forEach(button => { button.setAttribute('aria-pressed', String(button.dataset.lang === language)); });
  document.dispatchEvent(new Event('languagechange'));
}
