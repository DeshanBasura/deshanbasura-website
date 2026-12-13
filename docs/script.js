document.getElementById('year').textContent = new Date().getFullYear();

// GitHub Pages has no private redemption database; issued codes are not single-use.
const issuedReferrals = new Set([
  'DB-A0F75568E1CA', 'DB-12AE8D4F786E', 'DB-3B10A18586F8',
  'DB-D9E5B624FF09', 'DB-6E840B0AF1A5', 'DB-86A766B925F8'
]);
const queryReferral = new URLSearchParams(location.search).get('ref')?.trim().toUpperCase();
let referralCode = null;
if (queryReferral && issuedReferrals.has(queryReferral)) {
  referralCode = queryReferral;
  try { localStorage.setItem('deshan-referral', referralCode); } catch (_) { /* URL still works. */ }
} else {
  try {
    const saved = localStorage.getItem('deshan-referral');
    if (issuedReferrals.has(saved)) referralCode = saved;
  } catch (_) { /* Storage may be disabled. */ }
}

const sessionPrices = {30: 'LKR 2,800', 60: 'LKR 3,500', 90: referralCode ? 'LKR 5,000' : 'LKR 6,000'};
const sessionRadios = document.querySelectorAll('input[name="package"]');
const selectedSession = document.getElementById('selected-session');
const form = document.getElementById('booking-form');
const review = document.getElementById('booking-review');
const referralBanner = document.getElementById('referral-banner');
const ninetyCard = document.querySelector('input[name="package"][value="90"]').closest('.package-card');

referralBanner.hidden = !referralCode;
ninetyCard.classList.toggle('has-referral', Boolean(referralCode));
ninetyCard.querySelector('.referral-price').hidden = !referralCode;

function chosenSession() { return document.querySelector('input[name="package"]:checked'); }
function sessionText(chosen) { return `${chosen.value} ${copy[currentLanguage].minutes} · ${sessionPrices[chosen.value]}`; }
function formValues() {
  const data = new FormData(form);
  return Object.fromEntries(['name','birthDate','birthTime','birthPlace','questions','format','preferred'].map(key => [key, String(data.get(key) || '').trim()]));
}

function updateSelectedSession() {
  const chosen = chosenSession();
  selectedSession.textContent = chosen ? sessionText(chosen) : copy[currentLanguage].selectPackage;
  sessionRadios.forEach(radio => {
    radio.closest('.package-card').querySelector('.package-select').textContent = radio.checked
      ? copy[currentLanguage].selectedPackage : copy[currentLanguage].chooseSession;
  });
  ninetyCard.querySelector('.referral-teaser').textContent = referralCode
    ? copy[currentLanguage].referralApplied : copy[currentLanguage].referralTeaser;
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
  const referral = referralCode ? `\n${text.referralLabel}: ${referralCode}${chosen.value === '90' ? ' (LKR 1,000 off)' : ''}` : '';
  const message = currentLanguage === 'si'
    ? `ආයුබෝවන් දේශාන්, මට උපදේශනයක් ඉල්ලීමට අවශ්‍යයි.\n\nනම: ${values.name}\nඋපදේශනය: ${session}\nඋපන් දිනය: ${values.birthDate}\nඋපන් වේලාව: ${values.birthTime}\nඋපන් ස්ථානය: ${values.birthPlace}\nප්‍රශ්න: ${values.questions}\nකැමති ආකාරය: ${format}\nකැමති දිනය/වේලාව: ${values.preferred || text.flexible}${referral}\n\nකරුණාකර ලබාගත හැකි වේලාවක් තහවුරු කරන්න. කේන්දරයේ ඡායාරූප මෙහි අමුණන්නම්. ගෙවීමෙන් පසු බැංකු රිසිට්පත එවන්නම්.`
    : `Hello Deshan, I would like to request a consultation.\n\nName: ${values.name}\nSession: ${session}\nDate of birth: ${values.birthDate}\nTime of birth: ${values.birthTime}\nPlace of birth: ${values.birthPlace}\nQuestions: ${values.questions}\nPreferred format: ${format}\nPreferred date/time: ${values.preferred || text.flexible}${referral}\n\nPlease confirm an available time. I can attach my horoscope photos here if I have them, and I will share the bank slip after payment.`;
  window.open(`https://wa.me/94771871020?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});
