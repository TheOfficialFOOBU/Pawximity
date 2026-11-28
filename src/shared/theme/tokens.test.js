import { expect, test } from '@jest/globals';
import { contrastPairs, touchTarget } from './tokens.ts';

function luminance(hex) {
  const channels = hex.match(/[A-Fa-f0-9]{2}/g).map((channel) => parseInt(channel, 16) / 255);
  const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

test('approved text pairs meet WCAG AA contrast for normal text', () => {
  Object.values(contrastPairs).forEach(({ foreground, background, ratio }) => {
    const light = Math.max(luminance(foreground), luminance(background));
    const dark = Math.min(luminance(foreground), luminance(background));
    expect((light + 0.05) / (dark + 0.05)).toBeCloseTo(ratio, 2);
    expect(ratio).toBeGreaterThanOrEqual(4.5);
  });
});

test('shared controls use the approved 48-unit touch target floor', () => {
  expect(touchTarget.min).toBe(48);
});
