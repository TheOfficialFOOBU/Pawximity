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
  expect(darkColors.onPrimary).toBe('#060908');
  expect(darkColors.onEmergency).toBe('#060908');
});

test('shared controls use the approved 48-unit touch target floor', () => {
  expect(touchTarget.min).toBe(48);
});

test('Alabaster and Carbon palette, type roles, and scales match the design spec', () => {
    expect(colors).toMatchObject({
    lagoon950: '#0F172A', lagoon800: '#0F766E', lagoon700: '#0F766E', lagoon100: '#CCFBF1',
    mist50: '#FAF9F6', white: '#FFFFFF', slateGreen700: '#475569', leaf800: '#0F766E',
    cobalt800: '#1D4ED8', cobalt100: '#DBEAFE', clay800: '#92400E', clay100: '#FEF3C7',
    emergency800: '#C93B2B', emergency50: '#FBE9E5', clayInk900: '#201307',
    cobaltInk900: '#163D7B', borderDefault: 'rgba(15, 23, 42, 0.06)', focusOuter: '#FFFFFF', brandAccent: '#10B981',
    primary: '#0F766E', background: '#FAF9F6', surface: '#FFFFFF', textPrimary: '#0F172A', textSecondary: '#475569',
  });
  expect(darkColors).toMatchObject({ background: '#060908', surface: '#101715', textPrimary: '#F8FAFC', textSecondary: '#94A3B8', primary: '#34D399', border: 'rgba(255, 255, 255, 0.09)' });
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
