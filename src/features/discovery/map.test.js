import { expect, test } from '@jest/globals';
import { filterMappedProviders, getMapFallbackReason, getNearestMappedProviders, getProviderBounds, getProvidersNearestTo, getResultsForMode } from './map.ts';

const provider = (id, latitude, longitude) => ({ id, latitude, longitude });

test('map results include only providers with finite in-range coordinates', () => {
  const rows = [
    provider('mapped', 14.5995, 120.9842),
    provider('missing', null, null),
    provider('partial', 14.5995, null),
    provider('out-of-range', 91, 120),
    provider('not-finite', Number.NaN, 120),
  ];

  expect(filterMappedProviders(rows)).toEqual([rows[0]]);
});

test('map fallback distinguishes a missing MapTiler key and no mapped results', () => {
  expect(getMapFallbackReason(undefined, [provider('mapped', 14, 121)])).toBe('missing-key');
  expect(getMapFallbackReason('test-key', [provider('unmapped', null, null)])).toBe('no-mapped-providers');
  expect(getMapFallbackReason('test-key', [provider('mapped', 14, 121)])).toBeNull();
});

test('List mode keeps every filtered provider unchanged', () => {
  const rows = [provider('mapped', 14, 121), provider('unmapped', null, null)];

  expect(getResultsForMode('list', rows)).toBe(rows);
});

test('nearest mapped providers are ordered by distance and exclude invalid coordinates', () => {
  const rows = [provider('far', 14.7, 121), provider('missing', null, null), provider('near', 14.6005, 120.9842)];
  expect(getNearestMappedProviders(rows, { latitude: 14.5995, longitude: 120.9842 }).map(({ id }) => id)).toEqual(['near', 'far']);
  expect(rows.map(({ id }) => id)).toEqual(['far', 'missing', 'near']);
});

test('map deck stays within five kilometres, expanding to ten only when fewer than three clinics exist', () => {
  const rows = [provider('far', 14.8, 121), provider('selected', 14.6, 121), provider('near', 14.601, 121), provider('nearer', 14.602, 121), provider('middle', 14.65, 121)];
  expect(getProvidersNearestTo(rows, 'selected').map(({ id }) => id)).toEqual(['selected', 'near', 'nearer']);
  expect(getProvidersNearestTo([rows[0], rows[1], rows[4]], 'selected').map(({ id }) => id)).toEqual(['selected', 'middle']);
});

test('map bounds cover only valid mapped providers', () => {
  expect(getProviderBounds(filterMappedProviders([
    provider('west', 14.5, 120.9),
    provider('east', 14.7, 121.1),
    provider('missing', null, null),
  ]))).toEqual([120.9, 14.5, 121.1, 14.7]);
  expect(getProviderBounds([])).toBeNull();
});
