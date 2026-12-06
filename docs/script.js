document.getElementById('year').textContent = new Date().getFullYear();

document.getElementById('booking-form').addEventListener('submit', event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const data = new FormData(form);
  const val = key => String(data.get(key) || '').trim();
  const message = `Hello Deshan, I would like to request a consultation.\n\nName: ${val('name')}\nService: ${val('service')}\nDate of birth: ${val('birthDate')}\nTime of birth: ${val('birthTime')}\nPlace of birth: ${val('birthPlace')}\nQuestions: ${val('questions')}\nPreferred format: ${val('format')}\nPreferred date/time: ${val('preferred') || 'Flexible'}\n\nPlease let me know the next available time and payment details.`;
  window.open(`https://wa.me/94771871020?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
});
