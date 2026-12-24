import { expect, jest, test, beforeEach } from '@jest/globals';
import { listPublicEmergencyEntries } from './providers.ts';
import { getEmergencyUnavailableCopy } from '../emergency.ts';

const mockFrom = jest.fn();
let mockCachedEmergencyEntries = null;

jest.mock('@/lib/supabase', () => ({ supabase: { from: (...args) => mockFrom(...args) } }));
jest.mock('expo-sqlite', () => ({ openDatabaseAsync: async () => ({ execAsync: async () => {}, runAsync: async () => {}, getFirstAsync: async () => mockCachedEmergencyEntries }) }));

function mockView(data) {
  const query = {
    select: jest.fn(() => query),
    order: jest.fn(() => query),
    range: jest.fn(() => query),
    then: (resolve) => resolve({ data, error: null }),
  };
  mockFrom.mockReturnValue(query);
}

beforeEach(() => { mockFrom.mockReset(); mockCachedEmergencyEntries = null; });

test('veterinary emergency returns published veterinary entries without querying providers', async () => {
  const entries = [{ id: 'vet-1', name: 'Published veterinary clinic', phone: '09170000000', is_24_7: true }];
  mockView(entries);

  await expect(listPublicEmergencyEntries('Veterinary Emergency')).resolves.toEqual({ data: entries, error: null });
  expect(mockFrom).toHaveBeenCalledWith('public_emergency_veterinary');
  expect(mockFrom).toHaveBeenCalledTimes(1);
  expect(mockFrom).not.toHaveBeenCalledWith('public_providers');
});

test('veterinary draft-only view returns an empty result and unavailable-card copy', async () => {
  mockView([]);

  await expect(listPublicEmergencyEntries('Veterinary Emergency')).resolves.toEqual({ data: [], error: null });
  expect(mockFrom).toHaveBeenCalledWith('public_emergency_veterinary');
  expect(getEmergencyUnavailableCopy('Veterinary Emergency')).toEqual({
    title: "Veterinary Emergency directory isn't available yet",
    description: 'There are no emergency contacts to show in this directory yet.',
  });
  expect(mockFrom).not.toHaveBeenCalledWith('public_providers');
});

test('rescue and welfare returns published rescue entries without querying providers', async () => {
  const entries = [{ id: 'rescue-1', name: 'Published rescue service' }];
  mockView(entries);

  await expect(listPublicEmergencyEntries('Rescue & Welfare')).resolves.toEqual({ data: entries, error: null });
  expect(mockFrom).toHaveBeenCalledWith('public_emergency_rescue_welfare');
  expect(mockFrom).toHaveBeenCalledTimes(1);
  expect(mockFrom).not.toHaveBeenCalledWith('public_providers');
});

test('rescue draft-only view returns an empty result and unavailable-card copy', async () => {
  mockView([]);

  await expect(listPublicEmergencyEntries('Rescue & Welfare')).resolves.toEqual({ data: [], error: null });
  expect(mockFrom).toHaveBeenCalledWith('public_emergency_rescue_welfare');
  expect(getEmergencyUnavailableCopy('Rescue & Welfare')).toEqual({
    title: "Rescue & Welfare directory isn't available yet",
    description: 'There are no emergency contacts to show in this directory yet.',
  });
  expect(mockFrom).not.toHaveBeenCalledWith('public_providers');
});

test('unknown emergency pathway returns empty without querying a view or providers', async () => {
  await expect(listPublicEmergencyEntries('Unknown')).resolves.toEqual({ data: [], error: null });
  expect(mockFrom).not.toHaveBeenCalled();
});

test('offline emergency directory returns saved contacts without claiming cached hours are current', async () => {
  const query = { select: jest.fn(() => query), order: jest.fn(() => query), range: jest.fn(() => query), then: (resolve) => resolve({ data: null, error: { message: 'offline' } }) };
  mockFrom.mockReturnValue(query);
  mockCachedEmergencyEntries = { entries_json: JSON.stringify([{ id: 'vet-1', name: 'Saved clinic', is_24_7: true }]) };

  await expect(listPublicEmergencyEntries('Veterinary Emergency')).resolves.toEqual({
    data: [{ id: 'vet-1', name: 'Saved clinic', is_24_7: false }],
    error: null,
    stale: true,
  });
});
