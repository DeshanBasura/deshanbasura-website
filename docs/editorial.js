import { content, fresh, validateFaq } from './content.js';
import { currentLanguage } from './language.js';
const pageKind = document.body.dataset.page;
let entries = [];
let questions = [];
let renderVersion = 0;
const markdownRequests = new Map();

function markdownFor(path) {
  if (!markdownRequests.has(path)) markdownRequests.set(path, fresh(path).then(response => response.text()));
  return markdownRequests.get(path);
}

function displayDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  return match ? `${match[3]}.${match[2]}.${match[1]}` : value;
}

function inlineMarkdown(parent, source) {
  const pattern = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`/g;
  let start = 0;
  for (const match of source.matchAll(pattern)) {
    parent.append(document.createTextNode(source.slice(start, match.index)));
    let node;
    if (match[1]) {
      node = document.createElement('a');
      const url = match[2].trim();
      if (/^(https?:\/\/|\.\.?\/|[\w-]+\.html(?:[?#]|$))/.test(url)) node.href = url;
      node.textContent = match[1];
    } else {
      node = document.createElement(match[3] ? 'strong' : match[4] ? 'em' : 'code');
      node.textContent = match[3] || match[4] || match[5];
    }
    parent.append(node);
    start = match.index + match[0].length;
  }
  parent.append(document.createTextNode(source.slice(start)));
}

function showMarkdown(container, markdown, skipTitle = false) {
  container.replaceChildren();
  container.setAttribute('aria-busy', 'false');
  let paragraph = [];
  let list = null;
  const flush = () => {
    if (!paragraph.length) return;
    const p = document.createElement('p');
    inlineMarkdown(p, paragraph.join(' '));
    container.append(p);
    paragraph = [];
  };
  for (const raw of markdown.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.trim();
    if (!line) { flush(); list = null; continue; }
    const heading = /^(#{1,3})\s+(.+)$/.exec(line);
    const item = /^([-*]|\d+\.)\s+(.+)$/.exec(line);
    if (heading) {
      flush(); list = null;
      if (skipTitle && heading[1].length === 1) continue;
      const h = document.createElement(`h${Math.max(2, heading[1].length)}`);
      inlineMarkdown(h, heading[2]);
      container.append(h);
    } else if (item) {
      flush();
      const kind = item[1].endsWith('.') ? 'ol' : 'ul';
      if (!list || list.tagName.toLowerCase() !== kind) { list = document.createElement(kind); container.append(list); }
      const li = document.createElement('li'); inlineMarkdown(li, item[2]); list.append(li);
    } else if (line.startsWith('> ')) {
      flush(); list = null;
      const quote = document.createElement('blockquote'); inlineMarkdown(quote, line.slice(2)); container.append(quote);
    } else { list = null; paragraph.push(line); }
  }
  flush();
}

async function renderPage() {
  const version = ++renderVersion;
  const lang = currentLanguage;
  const strings = content.copy[lang];
  if (pageKind === 'articles') {
    document.title = `${strings.articlesHeading} · Deshan Bhasura`;
    const list = document.getElementById('article-list');
    list.replaceChildren();
    list.setAttribute('aria-busy', 'false');
    if (!entries.length) { list.textContent = strings.articleMissing; return; }
    for (const entry of entries) {
      const info = entry[lang] || entry.en;
      const card = document.createElement('article'); card.className = 'article-card';
      const date = document.createElement('time'); date.dateTime = entry.date; date.textContent = displayDate(entry.date);
      const heading = document.createElement('h2');
      const link = document.createElement('a'); link.href = `article.html?slug=${encodeURIComponent(entry.slug)}`; link.textContent = info.title;
      heading.append(link);
      const summary = document.createElement('p'); summary.textContent = info.summary;
      const read = document.createElement('a'); read.href = link.href; read.className = 'article-read'; read.textContent = strings.readArticle;
      card.append(date, heading, summary, read); list.append(card);
    }
    return;
  }
  if (pageKind === 'faq') {
    document.title = `${strings.faqHeading} · Deshan Bhasura`;
    const list = document.getElementById('faq-list');
    const open = new Set([...list.querySelectorAll('details[open]')].map(item => item.dataset.index));
    list.setAttribute('aria-busy', 'false');
    list.replaceChildren(...questions.map((item, i) => {
      const entry = item[lang];
      const details = document.createElement('details');
      details.className = 'faq-item';
      details.dataset.index = i;
      details.style.setProperty('--i', i);
      details.open = open.has(String(i));
      const summary = document.createElement('summary');
      const number = document.createElement('span');
      number.className = 'faq-number';
      number.textContent = String(i + 1).padStart(2, '0');
      const question = document.createElement('span');
      question.className = 'faq-question';
      question.textContent = entry.q;
      summary.append(number, question);
      const answer = document.createElement('div');
      answer.className = 'faq-answer';
      const text = document.createElement('p');
      text.textContent = entry.a;
      answer.append(text);
      details.append(summary, answer);
      return details;
    }));
    let data = document.getElementById('faq-data');
    if (!data) {
      data = document.createElement('script');
      data.type = 'application/ld+json';
      data.id = 'faq-data';
      document.head.append(data);
    }
    data.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: questions.map(item => ({ '@type': 'Question', name: item[lang].q, acceptedAnswer: { '@type': 'Answer', text: item[lang].a } }))
    });
    return;
  }
  const container = document.getElementById('markdown-content');
  if (pageKind === 'about') {
    document.title = `${strings.aboutHeading} · Deshan Bhasura`;
    try {
      const markdown = await markdownFor(`content/about.${lang}.md`);
      if (version === renderVersion) showMarkdown(container, markdown);
    } catch { if (version === renderVersion) { container.textContent = strings.articleMissing; container.setAttribute('aria-busy', 'false'); } }
    return;
  }
  const slug = new URLSearchParams(location.search).get('slug');
  const entry = entries.find(item => item.slug === slug && /^[a-z0-9-]+$/.test(slug));
  if (!entry) { container.textContent = strings.articleMissing; container.setAttribute('aria-busy', 'false'); return; }
  const info = entry[lang] || entry.en;
  document.getElementById('article-title').textContent = info.title;
  document.getElementById('article-date').textContent = displayDate(entry.date);
  document.title = `${info.title} · Deshan Bhasura`;
  document.querySelector('meta[name="description"]').content = info.summary;
  try {
    const markdown = await markdownFor(`content/articles/${slug}.${lang}.md`);
    if (version === renderVersion) showMarkdown(container, markdown, true);
  } catch { if (version === renderVersion) { container.textContent = strings.articleMissing; container.setAttribute('aria-busy', 'false'); } }
}

document.addEventListener('languagechange', () => { renderPage().catch(console.error); });
export async function refreshContent() {
  markdownRequests.clear();
  if (pageKind === 'faq') {
    questions = validateFaq(await (await fresh('content/faq.json')).json());
    return;
  }
  if (pageKind === 'about') {
    await Promise.all(['en', 'si'].map(lang => markdownFor(`content/about.${lang}.md`)));
    return;
  }
  const indexRequest = fresh('content/articles/index.json').then(response => response.json());
  const slug = pageKind === 'article' ? new URLSearchParams(location.search).get('slug') : null;
  const markdown = slug && /^[a-z0-9-]+$/.test(slug)
    ? Promise.all(['en', 'si'].map(lang => markdownFor(`content/articles/${slug}.${lang}.md`)))
    : Promise.resolve();
  const [data, markdownError] = await Promise.all([indexRequest, markdown.then(() => null, error => error)]);
  if (!Array.isArray(data) || data.some(item => !item || !/^[a-z0-9-]+$/.test(item.slug) ||
    typeof item.date !== 'string' || ['en', 'si'].some(lang => typeof item[lang]?.title !== 'string' || typeof item[lang]?.summary !== 'string'))) {
    throw new Error('Check the article entries in content/articles/index.json.');
  }
  if (data.some(item => item.slug === slug) && markdownError) throw markdownError;
  entries = data;
}
