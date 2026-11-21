import { expect, jest, test, beforeEach } from '@jest/globals';
import { listPublicRescueWelfareEntries, listPublicVeterinaryEmergencies } from './providers.ts';

const mockFrom = jest.fn();

jest.mock('@/lib/supabase', () => ({ supabase: { from: (...args) => mockFrom(...args) } }));

function mockView(data) {
  const query = {
    select: jest.fn(() => query),
    order: jest.fn(() => query),
    then: (resolve) => resolve({ data, error: null }),
  };
  mockFrom.mockReturnValue(query);
}

beforeEach(() => mockFrom.mockReset());

test('veterinary emergency reads only published veterinary view rows', async () => {
  const entries = [{ id: 'vet-1', name: 'Published veterinary clinic', phone: '09170000000', is_24_7: true }];
  mockView(entries);

  await expect(listPublicVeterinaryEmergencies()).resolves.toEqual({ data: entries, error: null });
  expect(mockFrom).toHaveBeenCalledWith('public_emergency_veterinary');
  expect(mockFrom).toHaveBeenCalledTimes(1);
});

test('veterinary draft-only view returns the calm empty result', async () => {
  mockView([]);

  await expect(listPublicVeterinaryEmergencies()).resolves.toEqual({ data: [], error: null });
  expect(mockFrom).toHaveBeenCalledWith('public_emergency_veterinary');
});

test('rescue and welfare reads only published rescue view rows', async () => {
  const entries = [{ id: 'rescue-1', name: 'Published rescue service' }];
  mockView(entries);

  await expect(listPublicRescueWelfareEntries()).resolves.toEqual({ data: entries, error: null });
  expect(mockFrom).toHaveBeenCalledWith('public_emergency_rescue_welfare');
  expect(mockFrom).toHaveBeenCalledTimes(1);
});

test('rescue draft-only view returns the calm empty result', async () => {
  mockView([]);

  await expect(listPublicRescueWelfareEntries()).resolves.toEqual({ data: [], error: null });
  expect(mockFrom).toHaveBeenCalledWith('public_emergency_rescue_welfare');
});
