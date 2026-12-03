import { expect, test } from '@jest/globals';
import { getSafeHttpsUrl, getSafePhoneUrl } from './external-links.ts';

test('phone links accept formatted numbers and reject other schemes or malformed values', () => {
  expect(getSafePhoneUrl('+63 (917) 123-4567')).toBe('tel:+639171234567');
  expect(getSafePhoneUrl('javascript:alert(1)')).toBeNull();
  expect(getSafePhoneUrl('12345')).toBeNull();
});

test('external web links require HTTPS and reject embedded credentials', () => {
  expect(getSafeHttpsUrl('https://example.com/book')).toBe('https://example.com/book');
  expect(getSafeHttpsUrl('example.com', true)).toBe('https://example.com/');
  expect(getSafeHttpsUrl('http://example.com')).toBeNull();
  expect(getSafeHttpsUrl('javascript:alert(1)', true)).toBeNull();
  expect(getSafeHttpsUrl('https://user:pass@example.com')).toBeNull();
});
