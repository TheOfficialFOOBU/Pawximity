import { expect, test } from '@jest/globals';
import { getEmergencyEntriesForArea } from './emergency.ts';

const entry = (id, city, latitude = null, longitude = null, metro = null) => ({
  id, name: id, city_municipality: city, latitude, longitude, metro_manila_area: metro,
});

test('emergency directories are scoped to a selected city or Metro Manila', () => {
  const entries = [entry('alaminos', 'Alaminos'), entry('cebu', 'Cebu City'), entry('makati', 'Makati City')];
  expect(getEmergencyEntriesForArea(entries, 'Alaminos City, Pangasinan', null).map(({ id }) => id)).toEqual(['alaminos']);
  expect(getEmergencyEntriesForArea(entries, 'Metro Manila', null).map(({ id }) => id)).toEqual(['makati']);
  expect(getEmergencyEntriesForArea(entries, 'All Philippines', null)).toBe(entries);
});

test('Near me sorts coordinate-backed entries by haversine distance and keeps unlocated rows', () => {
  const entries = [entry('unlocated', 'Somewhere'), entry('far', 'Far', 14.7, 121), entry('near', 'Near', 14.6005, 120.9842)];
  expect(getEmergencyEntriesForArea(entries, 'All Philippines', { latitude: 14.5995, longitude: 120.9842 }).map(({ id }) => id))
    .toEqual(['near', 'far', 'unlocated']);
});
