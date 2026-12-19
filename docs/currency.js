// A static site has no visitor-country header. Use the browser time zone
// without sending the visitor's IP address to a third-party service.
export function currencyForTimeZone(timeZone) {
  return timeZone === 'Asia/Kolkata' || timeZone === 'Asia/Calcutta' ? 'INR' : 'LKR';
}

export function formatPrice(amount, currency) {
  return `${currency} ${Number(amount).toLocaleString('en-US')}`;
}
