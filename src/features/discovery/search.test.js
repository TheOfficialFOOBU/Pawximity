import { expect, test } from '@jest/globals';
import { isNonPetGroomingFalsePositive, matchesProviderSearch } from './search.ts';

const provider = {
  name: 'Pawsitive Vet Clinic',
  address_line: null,
  barangay: 'San Antonio',
  city_municipality: 'Makati',
  metro_manila_area: 'Makati',
  postal_code: null,
};

test('matches provider name, category, services, and location', () => {
  expect(matchesProviderSearch(provider, 'Veterinary', ['Vaccination'], 'pawsitive')).toBe(true);
  expect(matchesProviderSearch(provider, 'Veterinary', ['Vaccination'], 'veterinary')).toBe(true);
  expect(matchesProviderSearch(provider, 'Veterinary', ['Vaccination'], 'vaccination')).toBe(true);
  expect(matchesProviderSearch(provider, 'Veterinary', ['Vaccination'], 'makati')).toBe(true);
});

test('handles blank queries and empty or null searchable fields', () => {
  const sparseProvider = {
    name: 'Clinic',
    address_line: null,
    barangay: null,
    city_municipality: null,
    metro_manila_area: null,
    postal_code: null,
  };

  expect(matchesProviderSearch(sparseProvider, undefined, [], '   ')).toBe(true);
  expect(matchesProviderSearch(sparseProvider, undefined, [], 'missing')).toBe(false);
});

test('excludes non-pet automotive names only from grooming results', () => {
  expect(isNonPetGroomingFalsePositive('Autostyle Express Carwash', 'grooming')).toBe(true);
  expect(isNonPetGroomingFalsePositive('Pet Carwash and Grooming', 'grooming')).toBe(false);
  expect(isNonPetGroomingFalsePositive('Auto Repair', 'veterinary')).toBe(false);
});
