import { expect, test } from '@jest/globals';
import { getProviderAreaFilter } from '../area-filter.ts';

test('All Philippines leaves results nationwide', () => {
  expect(getProviderAreaFilter('All Philippines')).toBeNull();
});

test('a city or province term matches the corresponding location fields', () => {
  expect(getProviderAreaFilter('Baguio City')).toBe(
    'city_municipality.ilike."*Baguio City*",province_or_region.ilike."*Baguio City*",address_line.ilike."*Baguio City*"',
  );
  expect(getProviderAreaFilter('Pangasinan')).toBe(
    'city_municipality.ilike."*Pangasinan*",province_or_region.ilike."*Pangasinan*",address_line.ilike."*Pangasinan*"',
  );
});

test('a city and province selection preserves both parts of the location', () => {
  expect(getProviderAreaFilter('Alaminos City, Pangasinan')).toBe(
    'and(or(city_municipality.ilike."*Alaminos City*",province_or_region.ilike."*Alaminos City*",address_line.ilike."*Alaminos City*"),or(city_municipality.ilike."*Pangasinan*",province_or_region.ilike."*Pangasinan*",address_line.ilike."*Pangasinan*"))',
  );
});

test('Metro Manila includes its cities and coordinate-based providers', () => {
  const filter = getProviderAreaFilter('Metro Manila');
  expect(filter).toContain('city_municipality.ilike."*Quezon City*"');
  expect(filter).toContain('address_line.ilike."*Makati*"');
  expect(filter).toContain('and(latitude.gte.14.35,latitude.lte.14.80,longitude.gte.120.90,longitude.lte.121.15)');
});
