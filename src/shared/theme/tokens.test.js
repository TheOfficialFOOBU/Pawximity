import { expect, test } from '@jest/globals';
import { colors, contrastPairs, fonts, radii, spacing, touchTarget, typography } from './tokens.ts';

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

test('Tidepool Atlas palette, type roles, and scales match the design spec', () => {
  expect(colors).toMatchObject({
    lagoon950: '#173B36', lagoon800: '#174C43', lagoon700: '#006B5E', lagoon100: '#DDF2EC',
    mist50: '#F3F8F6', white: '#FFFFFF', slateGreen700: '#3E5A54', leaf800: '#245D43',
    cobalt800: '#234FA3', cobalt100: '#E8F0FF', clay800: '#9D3E2D', clay100: '#FCEDE8',
    emergency800: '#A12B22', emergency50: '#FFF0ED', clayInk900: '#7A3528',
    cobaltInk900: '#183B74', borderDefault: '#C5D5D0', focusOuter: '#FFFFFF',
  });
  expect([spacing.xs, spacing.sm, spacing.smMd, spacing.md, spacing.lg, spacing.xl, spacing.xxl, spacing.xxxl]).toEqual([4, 8, 12, 16, 24, 32, 40, 48]);
  expect([radii.sm, radii.md, radii.lg, radii.xl]).toEqual([8, 12, 18, 24]);
  expect(fonts.displayBold).toBe('BricolageGrotesque_700Bold');
  expect(fonts.regular).toBe('Manrope_400Regular');
  expect(fonts.tabularMedium).toBe('IBMPlexMono_500Medium');
  expect(typography.display).toMatchObject({ fontSize: 34, lineHeight: 40 });
  expect(typography.h1).toMatchObject({ fontSize: 27, lineHeight: 34 });
  expect(typography.control).toMatchObject({ fontFamily: 'Manrope_600SemiBold', fontSize: 15, lineHeight: 20 });
  expect(typography.tabular).toMatchObject({ fontSize: 13, lineHeight: 18 });
});
