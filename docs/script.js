document.getElementById('year').textContent = new Date().getFullYear();

// Only SHA-256 digests are public. Share the links privately with referrers.
const issuedReferralHashes = new Set([
  '091ee823e658ed29edb302b1dde885c7437de5c9f8b17485a3f35141656367a0',
  'a8f03fe7f17c99913e140f334883e980246ce48b40e9c6fb5ca01e824411fb92',
  'e509795f0b462538a4ecb662f56b6ad51afecc319fd0f13f633d53fe111fbfb0',
  '8ba7657ba82421e557b00d71cacd817be14584420b0e4d8010d6549264e551bb',
  'ea99129b197302391d5de65baffb3c40729c4c4b646338ab7df201374b6ae98f',
  '8bc9668b2f7ad8e2923fbceb5bbcdc3788adf84d8073e1800bf675d2acbc4015'
]);
const queryReferral = new URLSearchParams(location.search).get('ref')?.trim().toUpperCase();
let referralCode = null;

async function verifyReferral() {
  if (!/^DB-[A-F0-9]{24}$/.test(queryReferral || '') || !crypto.subtle) return;
  const bytes = new TextEncoder().encode(queryReferral);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const hex = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
  if (!issuedReferralHashes.has(hex)) return;
  referralCode = queryReferral;
  referralBanner.hidden = false;
  ninetyCard.classList.add('has-referral');
  ninetyCard.querySelector('.referral-price').hidden = false;
  if (!chosenSession()) ninetyCard.querySelector('input[name="package"]').checked = true;
  updateSelectedSession();
}

const packageCatalog = window.consultationPackages;
let whatsappNumber = '94771871020';
// Editable GitHub content uses a unique URL on each load, so a new Pages deployment is visible after refresh.
const freshJson = async path => {
  const response = await fetch(`${path}?updated=${Date.now()}`, {cache: 'no-store'});
  if (!response.ok) throw new Error(`Content unavailable: ${path}`);
  return response.json();
};
const money = amount => `LKR ${Number(amount).toLocaleString('en-US')}`;
const sessionPrices = {30: money(packageCatalog[30].price), 60: money(packageCatalog[60].price), 90: money(packageCatalog[90].price)};
const sessionRadios = document.querySelectorAll('input[name="package"]');
const selectedSession = document.getElementById('selected-session');
const form = document.getElementById('booking-form');
const review = document.getElementById('booking-review');
const referralBanner = document.getElementById('referral-banner');
const ninetyCard = document.querySelector('input[name="package"][value="90"]').closest('.package-card');

referralBanner.hidden = true;
ninetyCard.querySelector('.referral-price').hidden = true;

function renderPackages() {
  for (const radio of sessionRadios) {
    const session = packageCatalog[radio.value];
    const card = radio.closest('.package-card');
    const words = session[currentLanguage];
    card.querySelector('.package-description').textContent = words.intro;
    const features = words.features.map(feature => {
      const item = document.createElement('span');
      item.textContent = feature;
      return item;
    });
    card.querySelector('.package-features').replaceChildren(...features);
    if (radio.value === '90') {
      card.querySelector('.standard-price').textContent = money(session.price);
      card.querySelector('.referral-price').textContent = money(session.referralPrice);
    } else card.querySelector('.package-price').textContent = money(session.price);
  }
  const ninety = packageCatalog[90];
  const savings = ninety.price - ninety.referralPrice;
  sessionPrices[90] = money(referralCode ? ninety.referralPrice : ninety.price);
  referralBanner.querySelector('[data-i18n="referralBenefit"]').textContent = currentLanguage === 'si'
    ? `මෙම යොමු කිරීමේ සබැඳියෙන් මිනිත්තු 90 ජ්‍යෝතිෂ උපදේශනය ${money(ninety.referralPrice)}කි (${Math.round(savings / ninety.price * 100)}%ක් පමණ වට්ටමක්).`
    : `The 90-minute reading is ${money(ninety.referralPrice)} with this referral link (about ${Math.round(savings / ninety.price * 100)}% off).`;
}

function chosenSession() { return document.querySelector('input[name="package"]:checked'); }
function sessionText(chosen) { return `${chosen.value} ${copy[currentLanguage].minutes} · ${sessionPrices[chosen.value]}`; }
function formValues() {
  const data = new FormData(form);
  return Object.fromEntries(['name','birthDate','birthTime','birthPlace','questions','format','preferred'].map(key => [key, String(data.get(key) || '').trim()]));
}

function updateSelectedSession() {
  renderPackages();
  const chosen = chosenSession();
  selectedSession.textContent = chosen ? sessionText(chosen) : copy[currentLanguage].selectPackage;
  sessionRadios.forEach(radio => {
    radio.closest('.package-card').querySelector('.package-select').textContent = radio.checked
      ? copy[currentLanguage].selectedPackage : copy[currentLanguage].chooseSession;
  });
  if (!review.hidden) renderReview();
}

function renderReview() {
  const chosen = chosenSession();
  if (!chosen) return;
  const values = formValues();
  const text = copy[currentLanguage];
  const fields = [
    [text.yourSession, sessionText(chosen)], [text.fullName, values.name],
    [text.birthDate, values.birthDate], [text.birthTime, values.birthTime],
    [text.birthPlace, values.birthPlace], [text.questions, values.questions],
    [text.format, values.format === 'In person' ? text.inPerson : text.zoom],
    [text.preferred, values.preferred || text.flexible]
  ];
  const list = document.getElementById('review-fields');
  list.replaceChildren();
  fields.forEach(([label, value]) => {
    const row = document.createElement('div');
    const dt = document.createElement('dt');
    const dd = document.createElement('dd');
    dt.textContent = label;
    dd.textContent = value;
    row.append(dt, dd);
    list.append(row);
  });
  const referralLine = document.getElementById('review-referral');
  referralLine.hidden = !(referralCode && chosen.value === '90');
  referralLine.textContent = referralCode && chosen.value === '90' ? `${text.referralLabel}: ${referralCode} · ${text.referralApplied}` : '';
}

sessionRadios.forEach(radio => radio.addEventListener('change', updateSelectedSession));
document.addEventListener('languagechange', updateSelectedSession);
updateSelectedSession();

form.addEventListener('submit', event => {
  event.preventDefault();
  if (!chosenSession()) {
    document.getElementById('packages').scrollIntoView({behavior: 'smooth'});
    sessionRadios[0].focus();
    return;
  }
  if (!form.reportValidity()) return;
  renderReview();
  form.hidden = true;
  review.hidden = false;
  review.scrollIntoView({behavior: 'smooth', block: 'start'});
  review.focus({preventScroll: true});
});

document.getElementById('edit-request').addEventListener('click', () => {
  review.hidden = true;
  form.hidden = false;
  document.getElementById('request').scrollIntoView({behavior: 'smooth'});
  form.querySelector('[name="name"]').focus({preventScroll: true});
});

document.getElementById('send-request').addEventListener('click', () => {
  if (!form.reportValidity() || !chosenSession()) return;
  const values = formValues();
  const chosen = chosenSession();
  const text = copy[currentLanguage];
  const session = sessionText(chosen);
  const format = values.format === 'In person' ? text.inPerson : text.zoom;
  const referral = referralCode ? `\n${text.referralLabel}: ${referralCode}${chosen.value === '90' ? ` (${money(packageCatalog[90].price - packageCatalog[90].referralPrice)} off)` : ''}` : '';
  const message = currentLanguage === 'si'
    ? `ආයුබෝවන් දේශාන්, මට ජ්‍යෝතිෂ උපදේශනයක් ඉල්ලීමට අවශ්‍යයි.\n\nනම: ${values.name}\nඋපදේශනය: ${session}\nඋපන් දිනය: ${values.birthDate}\nඋපන් වේලාව: ${values.birthTime}\nඋපන් ස්ථානය: ${values.birthPlace}\nප්‍රශ්න: ${values.questions}\nකැමති ආකාරය: ${format}\nකැමති දිනය/වේලාව: ${values.preferred || text.flexible}${referral}\n\nකරුණාකර ලබාගත හැකි වේලාවක් තහවුරු කරන්න. කේන්දරයේ ඡායාරූප මෙහි අමුණන්නම්. ගෙවීමෙන් පසු බැංකු රිසිට්පත එවන්නම්.`
    : `Hello Deshan, I would like to request a consultation.\n\nName: ${values.name}\nSession: ${session}\nDate of birth: ${values.birthDate}\nTime of birth: ${values.birthTime}\nPlace of birth: ${values.birthPlace}\nQuestions: ${values.questions}\nPreferred format: ${format}\nPreferred date/time: ${values.preferred || text.flexible}${referral}\n\nPlease confirm an available time. I can attach my horoscope photos here if I have them, and I will share the bank slip after payment.`;
  window.open(`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});

const referralReady = verifyReferral().catch(() => {});

async function loadEditableContent() {
  const paths = ['content/site.en.json', 'content/site.si.json', 'content/packages.json', 'content/details.json'];
  const results = await Promise.allSettled(paths.map(freshJson));
  for (const [index, language] of ['en', 'si'].entries()) {
    const result = results[index];
    if (result.status === 'fulfilled' && result.value && typeof result.value === 'object') Object.assign(copy[language], result.value);
  }
  const packages = results[2];
  if (packages.status === 'fulfilled') {
    for (const id of ['30', '60', '90']) {
      const item = packages.value[id];
      if (item && Number.isFinite(item.price) && Array.isArray(item.en?.features) && Array.isArray(item.si?.features)) {
        packageCatalog[id] = item;
        sessionPrices[id] = money(item.price);
      }
    }
  }
  const details = results[3];
  if (details.status === 'fulfilled') {
    const values = details.value;
    for (const key of ['bank', 'accountNumber', 'accountName', 'branch']) {
      if (typeof values[key] === 'string') document.querySelector(`[data-detail="${key}"]`).textContent = values[key];
    }
    if (/^\d{8,15}$/.test(values.whatsappNumber || '')) {
      whatsappNumber = values.whatsappNumber;
      document.querySelector('footer a[href^="https://wa.me/"]').href = `https://wa.me/${whatsappNumber}`;
    }
  }
  setLanguage(currentLanguage);
}
loadEditableContent().catch(console.error);
