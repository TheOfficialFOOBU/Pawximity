import { expect, test } from '@jest/globals';
import { colors, contrastPairs, darkColors, fonts, radii, spacing, touchTarget, typography } from './tokens.ts';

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

test('action foregrounds meet WCAG AA in light and dark themes', () => {
  expect(contrastPairs.whiteOnLightPrimary.ratio).toBeGreaterThanOrEqual(4.5);
  expect(contrastPairs.darkOnDarkPrimary.ratio).toBeGreaterThanOrEqual(4.5);
  expect(contrastPairs.whiteOnLightEmergency.ratio).toBeGreaterThanOrEqual(4.5);
  expect(contrastPairs.darkOnDarkEmergency.ratio).toBeGreaterThanOrEqual(4.5);
  expect(darkColors.onPrimary).toBe('#0B1715');
  expect(darkColors.onEmergency).toBe('#0B1715');
});

test('shared controls use the approved 48-unit touch target floor', () => {
  expect(touchTarget.min).toBe(48);
});

test('Borderless Sunlit palette, type roles, and scales match the design spec', () => {
  expect(colors).toMatchObject({
    lagoon950: '#0D3B36', lagoon800: '#0D3B36', lagoon700: '#0D3B36', lagoon100: '#E6F0ED',
    mist50: '#F7F6F2', white: '#FFFFFF', slateGreen700: '#3E514C', leaf800: '#0D3B36',
    cobalt800: '#1D56B8', cobalt100: '#E7EEFA', clay800: '#D9821B', clay100: '#FBEAD2',
    emergency800: '#C93B2B', emergency50: '#FBE9E5', clayInk900: '#201307',
    cobaltInk900: '#163D7B', borderDefault: '#D8D7D1', focusOuter: '#FFFFFF',
  });
  expect([spacing.xs, spacing.sm, spacing.smMd, spacing.md, spacing.lg, spacing.xl, spacing.xxl, spacing.xxxl]).toEqual([4, 8, 12, 16, 24, 32, 40, 48]);
  expect([radii.sm, radii.md, radii.lg, radii.xl]).toEqual([8, 12, 16, 24]);
  expect(fonts.displayBold).toBe('BricolageGrotesque_700Bold');
  expect(fonts.regular).toBe('Manrope_400Regular');
  expect(fonts.tabularMedium).toBe('IBMPlexMono_500Medium');
  expect(typography.display).toMatchObject({ fontSize: 34, lineHeight: 40 });
  expect(typography.h1).toMatchObject({ fontSize: 27, lineHeight: 34 });
  expect(typography.control).toMatchObject({ fontFamily: 'Manrope_600SemiBold', fontSize: 15, lineHeight: 20 });
  expect(typography.tabular).toMatchObject({ fontSize: 13, lineHeight: 18 });
});
