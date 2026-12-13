document.getElementById('year').textContent = new Date().getFullYear();

const sessionPrices = {30: 'LKR 2,800', 60: 'LKR 3,500', 90: 'LKR 5,000'};
const sessionRadios = document.querySelectorAll('input[name="package"]');
const selectedSession = document.getElementById('selected-session');

function updateSelectedSession() {
  const chosen = document.querySelector('input[name="package"]:checked');
  selectedSession.textContent = chosen
    ? `${chosen.value} ${copy[currentLanguage].minutes} · ${sessionPrices[chosen.value]}`
    : copy[currentLanguage].selectPackage;
}

sessionRadios.forEach(radio => radio.addEventListener('change', updateSelectedSession));
document.addEventListener('languagechange', updateSelectedSession);
updateSelectedSession();

document.getElementById('booking-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  const chosen = document.querySelector('input[name="package"]:checked');
  if (!chosen) {
    document.getElementById('packages').scrollIntoView({behavior: 'smooth'});
    sessionRadios[0].focus();
    return;
  }
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const val = key => String(data.get(key) || '').trim();
  const text = copy[currentLanguage];
  const session = `${chosen.value} ${text.minutes} · ${sessionPrices[chosen.value]}`;
  const format = val('format') === 'In person' ? text.inPerson : text.zoom;
  const message = currentLanguage === 'si'
    ? `ආයුබෝවන් දේශාන්, මට ජ්‍යෝතිෂ උපදේශනයක් ඉල්ලීමට අවශ්‍යයි.\n\nනම: ${val('name')}\nඋපදේශනය: ${session}\nඋපන් දිනය: ${val('birthDate')}\nඋපන් වේලාව: ${val('birthTime')}\nඋපන් ස්ථානය: ${val('birthPlace')}\nප්‍රශ්න: ${val('questions')}\nකැමති ආකාරය: ${format}\nකැමති දිනය/වේලාව: ${val('preferred') || text.flexible}\n\nලබාගත හැකි ඊළඟ වේලාව සහ ගෙවීම් විස්තර දන්වන්න.`
    : `Hello Deshan, I would like to request a consultation.\n\nName: ${val('name')}\nSession: ${session}\nDate of birth: ${val('birthDate')}\nTime of birth: ${val('birthTime')}\nPlace of birth: ${val('birthPlace')}\nQuestions: ${val('questions')}\nPreferred format: ${format}\nPreferred date/time: ${val('preferred') || text.flexible}\n\nPlease let me know the next available time and payment details.`;
  window.open(`https://wa.me/94771871020?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});
