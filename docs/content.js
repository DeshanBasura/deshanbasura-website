// JSON and Markdown in content/ are the editable sources. No bundled copy.
export const content = { copy: {}, packages: {}, details: {} };

export async function fresh(path) {
  const url = new URL(path, import.meta.url);
  url.searchParams.set('updated', Date.now());
  const response = await fetch(url, { cache: 'no-store', signal: AbortSignal.timeout(10000) });
  if (!response.ok) throw new Error(`Unable to load ${path} (${response.status})`);
  return response;
}

export function validateCopy(value, path) {
  if (!value || Array.isArray(value) || typeof value !== 'object' ||
      !Object.keys(value).length || Object.values(value).some(item => typeof item !== 'string')) {
    throw new Error(`${path} must contain named text strings.`);
  }
  return value;
}

export function validatePackages(value) {
  for (const id of ['30', '60', '90']) {
    const item = value?.[id];
    if (!item || !Number.isFinite(item.price) || item.price <= 0 ||
        ['en', 'si'].some(lang => typeof item[lang]?.intro !== 'string' ||
          !Array.isArray(item[lang]?.features) || item[lang].features.some(text => typeof text !== 'string'))) {
      throw new Error(`Invalid ${id}-minute session in content/packages.json.`);
    }
  }
  if (!Number.isFinite(value[90].referralPrice) || value[90].referralPrice <= 0 || value[90].referralPrice > value[90].price) {
    throw new Error('The referral price must be positive and no higher than the regular price.');
  }
  return value;
}

export function validateDetails(value) {
  if (!value || typeof value.whatsappNumber !== 'string' || !/^\d{8,15}$/.test(value.whatsappNumber) ||
      ['bank', 'accountNumber', 'accountName', 'branch'].some(key => typeof value[key] !== 'string' || !value[key].trim())) {
    throw new Error('Check the WhatsApp number and bank fields in content/details.json.');
  }
  return value;
}

const filled = value => typeof value === 'string' && value.trim() !== '';

export function validateReviews(value) {
  const bilingual = field => ['en', 'si'].every(lang => filled(field?.[lang]));
  if (!Array.isArray(value?.reviews) || value.reviews.some(review =>
      !bilingual(review?.name) || !bilingual(review?.text) ||
      (review.place !== undefined && !bilingual(review.place)) ||
      (review.session !== undefined && !['30', '60', '90'].includes(review.session)) ||
      (review.sample !== undefined && typeof review.sample !== 'boolean'))) {
    throw new Error('Check the reviews in content/reviews.json.');
  }
  return value.reviews;
}

export function validateFaq(value) {
  if (!Array.isArray(value?.questions) || !value.questions.length || value.questions.some(item =>
      ['en', 'si'].some(lang => !filled(item?.[lang]?.q) || !filled(item?.[lang]?.a)))) {
    throw new Error('Check the questions in content/faq.json.');
  }
  return value.questions;
}

export async function loadContent(booking) {
  const paths = ['content/site.en.json', 'content/site.si.json'];
  if (booking) paths.push('content/packages.json', 'content/details.json');
  const values = await Promise.all(paths.map(async path => (await fresh(path)).json()));
  const en = validateCopy(values[0], paths[0]);
  const si = validateCopy(values[1], paths[1]);
  for (const key of new Set([...Object.keys(en), ...Object.keys(si)])) {
    if (!(key in en) || !(key in si)) throw new Error(`Missing translation: ${key}`);
  }
  // Commit only after every file passes validation, preventing mixed prices/details.
  if (booking) {
    validatePackages(values[2]);
    validateDetails(values[3]);
  }
  content.copy = { en, si };
  if (booking) {
    content.packages = values[2];
    content.details = values[3];
  }
}
