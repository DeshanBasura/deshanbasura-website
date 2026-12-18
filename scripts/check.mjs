import assert from 'node:assert/strict';
import { readFile, readdir, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import { execFileSync } from 'node:child_process';
import { validateCopy, validatePackages, validateDetails, validateReviews, validateFaq } from '../docs/content.js';

const root = fileURLToPath(new URL('../', import.meta.url));
const docs = resolve(root, 'docs');
const json = async path => JSON.parse(await readFile(resolve(docs, path), 'utf8'));
const en = validateCopy(await json('content/site.en.json'), 'English');
const si = validateCopy(await json('content/site.si.json'), 'Sinhala');
assert.deepEqual(Object.keys(en).sort(), Object.keys(si).sort(), 'Both languages must contain the same keys.');
validatePackages(await json('content/packages.json'));
validateDetails(await json('content/details.json'));
validateReviews(await json('content/reviews.json'));
validateFaq(await json('content/faq.json'));

for (const file of await readdir(docs)) {
  if (!file.endsWith('.html')) continue;
  const html = await readFile(resolve(docs, file), 'utf8');
  assert.ok(html.includes('සිංහල'), `${file}: Sinhala switch text was damaged during publishing.`);
  assert.doesNotMatch(html, /\uFFFD|[\x00-\x08\x0B\x0C\x0E-\x1F]/, `${file}: HTML contains replacement or control characters.`);
  for (const match of html.matchAll(/data-i18n(?:-placeholder|-aria-label|-content|-alt)?="([^"]+)"/g)) {
    assert.ok(match[1] in en, `${file}: missing translation ${match[1]}`);
  }
  for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (/^(?:https?:|data:|#)/.test(match[1])) continue;
    await access(resolve(docs, match[1].split(/[?#]/)[0]));
  }
  assert.equal((html.match(/type="module" src="app.js(?:\?v=[\w-]+)?"/g) || []).length, 1, `${file}: expected one application entry point`);
}

const articles = await json('content/articles/index.json');
assert.ok(Array.isArray(articles), 'Article index must be an array.');
const slugs = new Set();
for (const entry of articles) {
  assert.match(entry.slug, /^[a-z0-9-]+$/);
  assert.ok(!slugs.has(entry.slug), `Duplicate article slug: ${entry.slug}`);
  slugs.add(entry.slug);
  assert.match(entry.date, /^\d{4}-\d{2}-\d{2}$/);
  for (const lang of ['en', 'si']) {
    assert.equal(typeof entry[lang]?.title, 'string');
    assert.equal(typeof entry[lang]?.summary, 'string');
    await access(resolve(docs, `content/articles/${entry.slug}.${lang}.md`));
  }
}
for (const lang of ['en', 'si']) await access(resolve(docs, `content/about.${lang}.md`));
for (const directory of ['docs', 'scripts', 'tests']) {
  for (const file of await readdir(resolve(root, directory))) {
    if (!/\.(?:m?js)$/.test(file)) continue;
    const path = resolve(root, directory, file);
    execFileSync(process.execPath, ['--check', path], { stdio: 'pipe' });
    const source = await readFile(path, 'utf8');
    for (const match of source.matchAll(/(?:from\s+|import\()['"](\.[^'"]+)['"]/g)) {
      await access(resolve(dirname(path), match[1].split('?')[0]));
    }
  }
}
console.log('Content, translations, article files, local HTML links, module imports and JavaScript syntax are valid.');
