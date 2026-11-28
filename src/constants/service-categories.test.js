import { expect, test } from '@jest/globals';
import {
  activeProviderCategoryIds,
  getActiveServiceCategory,
  getServiceCategory,
  serviceCategories,
} from './service-categories.ts';

test('V1 exposes only the four approved categories', () => {
  expect(serviceCategories.map(({ name }) => name)).toEqual([
    'Veterinary',
    'Grooming',
    'Pet Pharmacy',
    'Boarding & Daycare',
  ]);
  expect(getActiveServiceCategory('Training')).toBeUndefined();
});

test('boarding and daycare include the legacy provider category IDs', () => {
  expect(getActiveServiceCategory('Boarding & Daycare')?.providerCategoryIds).toEqual([
    'pet-boarding',
    'pet-sitting',
  ]);
  expect(activeProviderCategoryIds).not.toContain('training');
});

test('legacy training providers remain renderable without becoming an active category', () => {
  expect(getServiceCategory('training')).toMatchObject({
    name: 'Training (legacy)',
    subtitle: 'Not available in V1',
  });
  expect(getServiceCategory('unknown-category')).toBeUndefined();
});
