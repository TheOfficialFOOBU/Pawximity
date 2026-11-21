import { expect, test } from '@jest/globals';
import { filterMappedProviders, getMapFallbackReason, getResultsForMode } from './map.ts';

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
