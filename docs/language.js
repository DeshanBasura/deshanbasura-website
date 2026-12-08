const copy = {
  en: {
    description:'Request a personal Jyotiṣa consultation with Deshan Bhasura in Sri Lanka.',title:'Deshan Bhasura ✦ Vedic Astrology',home:'Deshan Bhasura home',name:'DESHAN BHASURA',role:'VEDIC SCHOLAR & ASTROLOGER',location:'SRI LANKA · EST. 2026',eyebrow:'PERSONAL CONSULTATIONS',chapter:'A PRIVATE READING',heroFirst:'Request a',heroSecond:'consultation.',caption:'Share your details and the questions on your mind.',
    chartTitle:'RĀŚI CAKRA',mina:'Mīna',mesa:'Meṣa',vrsabha:'Vṛṣabha',mithuna:'Mithuna',karkata:'Karkaṭa',simha:'Siṃha',kanya:'Kanyā',tula:'Tulā',vrscika:'Vṛścika',dhanus:'Dhanuṣ',makara:'Makara',kumbha:'Kumbha',
    formHeading:'Consultation Request',fullName:'Full name',namePlaceholder:'Your full name',consultation:'Consultation',selectOne:'Select one',general:'General consultation',childbirth:'Childbirth & progeny',porondam:'Porondam & compatibility',naming:'Baby naming',birthDate:'Date of birth',birthTime:'Time of birth',birthPlace:'Place of birth',placePlaceholder:'City, country',questions:'Your questions',questionsPlaceholder:'What would you like to ask?',format:'Preferred format',zoom:'Zoom',inPerson:'In person',preferred:'Preferred date / time',optional:'Optional',submit:'Continue to WhatsApp',privacy:'Your details open in WhatsApp for you to review before sending. For a two-person reading, you can share the second person’s details in chat.',footer:'DESHAN BHASURA · JYOTIṢA',contact:'WhatsApp +94 77 187 1020',flexible:'Flexible'
  },
  si: {
    description:'දේශාන් භාසුර සමඟ පෞද්ගලික ජ්‍යෝතිෂ උපදේශනයක් ඉල්ලන්න.',title:'දේශාන් භාසුර ✦ වෛදික ජ්‍යෝතිෂය',home:'දේශාන් භාසුර මුල් පිටුව',name:'දේශාන් භාසුර',role:'වෛදික ශාස්ත්‍රවේදී සහ ජ්‍යෝතිෂවේදී',location:'ශ්‍රී ලංකාව · 2026 සිට',eyebrow:'පෞද්ගලික උපදේශන',chapter:'පෞද්ගලික ජ්‍යෝතිෂ කියවීමක්',heroFirst:'උපදේශනයක්',heroSecond:'ඉල්ලන්න.',caption:'ඔබේ උපන් විස්තර සහ ප්‍රශ්න අප සමඟ බෙදාගන්න.',
    chartTitle:'රාශි චක්‍රය',mina:'මීන',mesa:'මේෂ',vrsabha:'වෘෂභ',mithuna:'මිථුන',karkata:'කටක',simha:'සිංහ',kanya:'කන්‍යා',tula:'තුලා',vrscika:'වෘශ්චික',dhanus:'ධනු',makara:'මකර',kumbha:'කුම්භ',
    formHeading:'උපදේශන ඉල්ලීම',fullName:'සම්පූර්ණ නම',namePlaceholder:'ඔබේ සම්පූර්ණ නම',consultation:'උපදේශන වර්ගය',selectOne:'තෝරන්න',general:'සාමාන්‍ය උපදේශනය',childbirth:'දරු සම්පත් උපදේශනය',porondam:'පොරොන්දම් ගැළපීම',naming:'බිළිඳාට නමක් තැබීම',birthDate:'උපන් දිනය',birthTime:'උපන් වේලාව',birthPlace:'උපන් ස්ථානය',placePlaceholder:'නගරය, රට',questions:'ඔබේ ප්‍රශ්න',questionsPlaceholder:'ඔබට දැනගැනීමට අවශ්‍ය දේ ලියන්න',format:'කැමති ආකාරය',zoom:'Zoom',inPerson:'පෞද්ගලිකව හමුවී',preferred:'කැමති දිනය / වේලාව',optional:'අවශ්‍ය නම්',submit:'WhatsApp වෙත යන්න',privacy:'ඔබේ විස්තර යැවීමට පෙර පරීක්ෂා කිරීමට WhatsApp තුළ විවෘත වේ. දෙදෙනෙකුගේ උපදේශනයක් නම්, දෙවන පුද්ගලයාගේ විස්තර චැට් එකේ බෙදාගත හැක.',footer:'දේශාන් භාසුර · ජ්‍යෝතිෂය',contact:'WhatsApp +94 77 187 1020',flexible:'නම්‍යශීලීයි'
  }
};

const serviceKeys = {'General consultation':'general','Childbirth & progeny':'childbirth','Porondam & compatibility':'porondam','Baby naming':'naming'};

function detectLanguage() {
  const sriLankanBrowser = (navigator.languages || [navigator.language || 'en']).some(language => /^si(?:-|$)|-LK$/i.test(language));
  let sriLankanTimeZone = false;
  try { sriLankanTimeZone = Intl.DateTimeFormat().resolvedOptions().timeZone === 'Asia/Colombo'; } catch (_) {}
  return sriLankanBrowser || sriLankanTimeZone ? 'si' : 'en';
}

let savedLanguage = null;
try { savedLanguage = localStorage.getItem('deshan-language'); } catch (_) {}
let currentLanguage = ['en','si'].includes(savedLanguage) ? savedLanguage : detectLanguage();

function setLanguage(language, remember = false) {
  currentLanguage = language;
  const text = copy[language];
  document.documentElement.lang = language;
  document.body.classList.toggle('is-sinhala', language === 'si');
  document.title = text.title;
  document.querySelectorAll('[data-i18n]').forEach(el => { el.textContent = text[el.dataset.i18n]; });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => { el.placeholder = text[el.dataset.i18nPlaceholder]; });
  document.querySelectorAll('[data-i18n-aria-label]').forEach(el => { el.setAttribute('aria-label', text[el.dataset.i18nAriaLabel]); });
  document.querySelectorAll('[data-i18n-content]').forEach(el => { el.content = text[el.dataset.i18nContent]; });
  document.querySelectorAll('.language-switch button').forEach(button => { button.setAttribute('aria-pressed', String(button.dataset.lang === language)); });
  if (remember) { try { localStorage.setItem('deshan-language', language); } catch (_) {} }
}

document.querySelectorAll('.language-switch button').forEach(button => button.addEventListener('click', () => setLanguage(button.dataset.lang, true)));
setLanguage(currentLanguage);
