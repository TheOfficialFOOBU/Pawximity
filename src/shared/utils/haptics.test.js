import { expect, jest, test } from '@jest/globals';
import { lightImpact, mediumImpact, selectionHaptic, successHaptic } from './haptics.ts';

jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn().mockRejectedValue(new Error('unsupported')),
  selectionAsync: jest.fn().mockRejectedValue(new Error('unsupported')),
  notificationAsync: jest.fn().mockRejectedValue(new Error('unsupported')),
  ImpactFeedbackStyle: { Light: 'light', Medium: 'medium' },
  NotificationFeedbackType: { Success: 'success' },
}));

test('haptics safely ignore unsupported runtimes', async () => {
  await expect(Promise.all([lightImpact(), mediumImpact(), selectionHaptic(), successHaptic()])).resolves.toEqual([undefined, undefined, undefined, undefined]);
});
