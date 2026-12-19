import test from 'node:test';
import assert from 'node:assert/strict';
import { currencyForTimeZone, formatPrice } from '../docs/currency.js';

test('India time zones change the label without changing the amount', () => {
  for (const zone of ['Asia/Kolkata', 'Asia/Calcutta']) {
    const currency = currencyForTimeZone(zone);
    assert.equal(formatPrice(2800, currency), 'INR 2,800');
    assert.equal(formatPrice(3500, currency), 'INR 3,500');
    assert.equal(formatPrice(4500, currency), 'INR 4,500');
    assert.equal(formatPrice(5800, currency), 'INR 5,800');
  }
  assert.equal(formatPrice(3500, currencyForTimeZone('Asia/Colombo')), 'LKR 3,500');
});
