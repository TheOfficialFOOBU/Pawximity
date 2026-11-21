import { expect, test } from '@jest/globals';
import { getProviderAreaFilter } from '../area-filter.ts';

test('All Philippines leaves results nationwide', () => {
  expect(getProviderAreaFilter('All Philippines')).toBeNull();
});

test('a city or province term matches the corresponding location fields', () => {
  expect(getProviderAreaFilter('Baguio City')).toBe(
    'city_municipality.eq."Baguio City",province_or_region.eq."Baguio City",barangay.eq."Baguio City"',
  );
  expect(getProviderAreaFilter('Pangasinan')).toBe(
    'city_municipality.eq."Pangasinan",province_or_region.eq."Pangasinan",barangay.eq."Pangasinan"',
  );
});

test('a city and province selection preserves both parts of the location', () => {
  expect(getProviderAreaFilter('Alaminos City, Pangasinan')).toBe(
    'and(city_municipality.eq."Alaminos City",province_or_region.eq."Pangasinan")',
  );
});
