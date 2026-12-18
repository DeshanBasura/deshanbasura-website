import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { content, loadContent, validatePackages, validateDetails, validateReviews, validateFaq } from '../docs/content.js';

const json = async file => JSON.parse(await readFile(new URL(`../docs/content/${file}`, import.meta.url), 'utf8'));

test('rejects invalid booking prices, translations and contact details', async () => {
  const packages = await json('packages.json');
  validatePackages(packages);
  for (const price of [undefined, null, -1, '4500', Infinity, 999999]) {
    assert.throws(() => validatePackages({ ...packages, 90: { ...packages[90], referralPrice: price } }));
  }
  assert.throws(() => validatePackages({ ...packages, 30: { ...packages[30], price: -1 } }));
  assert.throws(() => validatePackages({ ...packages, 30: { ...packages[30], si: { features: ['text'] } } }));
  const details = await json('details.json');
  validateDetails(details);
  assert.throws(() => validateDetails({ ...details, whatsappNumber: 'https://example.com' }));
  assert.throws(() => validateDetails({ ...details, accountNumber: '' }));
});

test('loading is fresh and atomic; malformed updates retain the last valid state', async t => {
  const files = Object.fromEntries(await Promise.all(['site.en.json', 'site.si.json', 'packages.json', 'details.json'].map(async name => [name, await json(name)])));
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.equal(options.cache, 'no-store');
    assert.ok(url.searchParams.has('updated'));
    return new Response(JSON.stringify(files[url.pathname.split('/').at(-1)]));
  });
  await loadContent(true);
  const oldCopy = content.copy;
  const oldPackages = content.packages;
  files['site.en.json'].heroFirst = 'Updated heading';
  files['packages.json'][90].referralPrice = -100;
  await assert.rejects(loadContent(true));
  assert.equal(content.copy, oldCopy);
  assert.equal(content.packages, oldPackages);
  files['packages.json'][90].referralPrice = 4000;
  await loadContent(true);
  assert.equal(content.copy.en.heroFirst, 'Updated heading');
  assert.equal(content.packages[90].referralPrice, 4000);
  delete files['site.si.json'].heroFirst;
  await assert.rejects(loadContent(true), /Missing translation/);
});

test('validates bilingual FAQ entries and reviews', async () => {
  const faq = await json('faq.json');
  assert.ok(validateFaq(faq).length > 0);
  assert.throws(() => validateFaq({ questions: [] }));
  assert.throws(() => validateFaq({ questions: [{ ...faq.questions[0], si: { q: 'ප්‍රශ්නය', a: '' } }] }));
  const reviews = await json('reviews.json');
  validateReviews(reviews);
  assert.throws(() => validateReviews({ reviews: [{ ...reviews.reviews[0], session: '45' }] }));
  assert.throws(() => validateReviews({ reviews: [{ ...reviews.reviews[0], text: { en: 'Only English' } }] }));
});
