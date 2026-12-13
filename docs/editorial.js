document.getElementById('year').textContent = new Date().getFullYear();
const pageKind = document.body.dataset.page;
const fresh = async path => {
  const response = await fetch(`${path}?updated=${Date.now()}`, {cache: 'no-store'});
  if (!response.ok) throw new Error(`Unable to load ${path}`);
  return response;
};
let entries = [];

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
  const lang = currentLanguage;
  const strings = copy[lang];
  if (pageKind === 'articles') {
    document.title = `${strings.articlesHeading} · Deshan Bhasura`;
    const list = document.getElementById('article-list');
    list.replaceChildren();
    if (!entries.length) { list.textContent = strings.articleMissing; return; }
    for (const entry of entries) {
      const info = entry[lang] || entry.en;
      const card = document.createElement('article'); card.className = 'article-card';
      const date = document.createElement('time'); date.dateTime = entry.date; date.textContent = entry.date;
      const heading = document.createElement('h2');
      const link = document.createElement('a'); link.href = `article.html?slug=${encodeURIComponent(entry.slug)}`; link.textContent = info.title;
      heading.append(link);
      const summary = document.createElement('p'); summary.textContent = info.summary;
      const read = document.createElement('a'); read.href = link.href; read.className = 'article-read'; read.textContent = strings.readArticle;
      card.append(date, heading, summary, read); list.append(card);
    }
    return;
  }
  const container = document.getElementById('markdown-content');
  if (pageKind === 'about') {
    document.title = `${strings.aboutHeading} · Deshan Bhasura`;
    try {
      const markdown = await (await fresh(`content/about.${lang}.md`)).text();
      if (lang === currentLanguage) showMarkdown(container, markdown);
    } catch { if (lang === currentLanguage) container.textContent = strings.articleMissing; }
    return;
  }
  const slug = new URLSearchParams(location.search).get('slug');
  const entry = entries.find(item => item.slug === slug && /^[a-z0-9-]+$/.test(slug));
  if (!entry) { container.textContent = strings.articleMissing; return; }
  const info = entry[lang] || entry.en;
  document.getElementById('article-title').textContent = info.title;
  document.getElementById('article-date').textContent = entry.date;
  document.title = `${info.title} · Deshan Bhasura`;
  document.querySelector('meta[name="description"]').content = info.summary;
  try {
    const markdown = await (await fresh(`content/articles/${slug}.${lang}.md`)).text();
    if (lang === currentLanguage) showMarkdown(container, markdown, true);
  } catch { if (lang === currentLanguage) container.textContent = strings.articleMissing; }
}

document.addEventListener('languagechange', () => { renderPage().catch(console.error); });
(async () => {
  const paths = ['content/site.en.json', 'content/site.si.json'];
  const results = await Promise.allSettled(paths.map(async path => (await fresh(path)).json()));
  for (const [index, lang] of ['en', 'si'].entries()) {
    if (results[index].status === 'fulfilled') Object.assign(copy[lang], results[index].value);
  }
  if (pageKind !== 'about') {
    try {
      const data = await (await fresh('content/articles/index.json')).json();
      entries = Array.isArray(data) ? data.filter(item => /^[a-z0-9-]+$/.test(item.slug) && item.en?.title) : [];
    } catch { entries = []; }
  }
  setLanguage(currentLanguage);
})().catch(console.error);
