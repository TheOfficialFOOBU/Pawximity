import { expect, test } from '@jest/globals';
import { getProviderLocationLabel } from './presentation.ts';

test('provider location includes city and province and removes repeated parts', () => {
  expect(getProviderLocationLabel({
    address_line: 'Quezon City',
    city_municipality: 'Quezon City',
    province_or_region: 'Metro Manila',
  })).toBe('Quezon City, Metro Manila');
});

test('provider location falls back to address then metro area', () => {
  expect(getProviderLocationLabel({ address_line: 'Poblacion' })).toBe('Poblacion');
  expect(getProviderLocationLabel({ metro_manila_area: 'Metro Manila' })).toBe('Metro Manila');
});

test('provider location falls back to a pinned map when coordinates exist', () => {
  expect(getProviderLocationLabel({ latitude: 14.6, longitude: 121.0 })).toBe('Philippines · Pinned on map');
  expect(getProviderLocationLabel({ latitude: 14.6 })).toBe('Location unavailable');
});
