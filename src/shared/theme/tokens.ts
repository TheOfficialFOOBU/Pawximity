import type { TextStyle } from 'react-native';

export const brandRadar = {
  emerald: '#34D399',
  sky: '#0EA5E9',
  ink: '#020D0B',
  gradient: ['#10B981', '#0EA5E9'],
  darkGradient: ['#34D399', '#0EA5E9'],
} as const;

/** Alabaster light palette. */
export const lightColors = {
  lagoon950: '#0F172A',
  lagoon800: '#0F766E',
  lagoon700: '#0F766E',
  lagoon100: '#CCFBF1',
  mist50: '#FAF9F6',
  white: '#FFFFFF',
  slateGreen700: '#475569',
  leaf800: '#0F766E',
  cobalt800: '#1D4ED8',
  cobalt100: '#DBEAFE',
  clay800: '#92400E',
  clay100: '#FEF3C7',
  emergency800: '#C93B2B',
  emergency50: '#FBE9E5',
  clayInk900: '#201307',
  cobaltInk900: '#163D7B',
  borderDefault: 'rgba(15, 23, 42, 0.06)',
  focusOuter: '#FFFFFF',
  brandAccent: '#10B981',
  primary: '#0F766E',
  accentPrimary: '#0F766E',
  onPrimary: '#FFFFFF',
  onEmergency: '#FFFFFF',
  primarySoft: '#CCFBF1',
  background: '#FAF9F6',
  surface: '#FFFFFF',
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textTertiary: '#475569',
  disabled: '#475569',
  border: 'rgba(15, 23, 42, 0.06)',
  success: '#0F766E',
  warning: '#92400E',
  error: '#C93B2B',
  emergency: '#C93B2B',
  emergencySoft: '#FBE9E5',
} as const;

/** Carbon night palette; emerald accents stay legible on raised surfaces. */
export const darkColors = {
  ...lightColors,
  lagoon950: '#060908', lagoon800: '#34D399', lagoon700: '#34D399', lagoon100: '#12382D', brandAccent: '#34D399',
  mist50: '#060908', white: '#FFFFFF', slateGreen700: '#94A3B8', leaf800: '#34D399',
  cobalt800: '#93C5FD', cobalt100: '#172B43', clay800: '#FCD34D', clay100: '#3A3017',
  emergency800: '#FF897D', emergency50: '#3B2421', clayInk900: '#FEF3C7', cobaltInk900: '#BFDBFE',
  borderDefault: 'rgba(255, 255, 255, 0.09)', focusOuter: '#060908', primary: '#34D399', accentPrimary: '#34D399', primarySoft: '#12382D',
  background: '#060908', surface: '#101715', textPrimary: '#F8FAFC', textSecondary: '#94A3B8',
  onPrimary: '#060908', onEmergency: '#060908',
  textTertiary: '#94A3B8', disabled: '#94A3B8', border: 'rgba(255, 255, 255, 0.09)', success: '#34D399',
  warning: '#FCD34D', error: '#FF897D', emergency: '#FF897D', emergencySoft: '#3B2421',
} as const;

export type ThemeColors = { [Key in keyof typeof lightColors]: string };
export const colors: ThemeColors = lightColors;

export function getThemeEffects(palette: ThemeColors) {
  const dark = palette === darkColors;
  return {
    shadows: {
      card: { shadowColor: '#000000', shadowOffset: { width: 0, height: 3 }, shadowOpacity: dark ? 0.2 : 0.045, shadowRadius: 14, elevation: 2 },
      overlay: { shadowColor: '#000000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: dark ? 0.4 : 0.1, shadowRadius: 12, elevation: 3 },
    },
    overlays: {
      floating: { backgroundColor: dark ? 'rgba(16, 23, 21, 0.97)' : 'rgba(255, 255, 255, 0.97)', borderColor: dark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(15, 23, 42, 0.06)', borderWidth: 1 },
      sheet: { backgroundColor: dark ? 'rgba(16, 23, 21, 0.99)' : 'rgba(255, 255, 255, 0.99)', borderColor: dark ? 'rgba(255, 255, 255, 0.09)' : 'rgba(15, 23, 42, 0.06)', borderWidth: 1 },
      scrim: dark ? 'rgba(0, 0, 0, 0.64)' : 'rgba(15, 23, 42, 0.28)',
    },
  } as const;
}

export const spacing = {
  xs: 4,
  sm: 8,
  smMd: 12,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 40,
  xxxl: 48,
} as const;

export const radii = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  card: 20,
  xl: 24,
  spatial: 28,
  pill: 999,
} as const;

export const luminousSurfaces = {
  light: { gradient: ['#FFFFFF', '#FFFFFF', '#FFFFFF'], border: 'rgba(15, 23, 42, 0.06)' },
  dark: { gradient: ['#101715', '#101715', '#101715'], border: 'rgba(255, 255, 255, 0.09)' },
} as const;

export const { shadows } = getThemeEffects(lightColors);

export const { overlays } = getThemeEffects(lightColors);

export const borders = {
  width: 1,
  color: colors.borderDefault,
} as const;

export const iconSizes = {
  sm: 16,
  md: 20,
  lg: 24,
} as const;

export const touchTarget = {
  min: 48,
} as const;

export const fonts = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  displayBold: 'BricolageGrotesque_700Bold',
  displaySemibold: 'BricolageGrotesque_600SemiBold',
  tabular: 'IBMPlexMono_400Regular',
  tabularMedium: 'IBMPlexMono_500Medium',
} as const;

export const typography = {
  screenTitle: { fontFamily: fonts.displayBold, fontSize: 24, lineHeight: 32 },
  cardTitle: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  metadata: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
  display: { fontFamily: fonts.displayBold, fontSize: 34, lineHeight: 40 },
  h1: { fontFamily: fonts.displayBold, fontSize: 27, lineHeight: 34 },
  h2: { fontFamily: fonts.bold, fontSize: 22, lineHeight: 28 },
  h3: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  bodySmall: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 19 },
  control: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 },
  caption: { fontFamily: fonts.medium, fontSize: 13, lineHeight: 18 },
  tabular: { fontFamily: fonts.tabularMedium, fontSize: 13, lineHeight: 18, fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

/** WCAG relative-luminance ratios from docs/DESIGN-SYSTEM.md. */
export const contrastPairs = {
  primaryOnCanvas: { foreground: '#0F172A', background: '#FAF9F6', ratio: 16.96 },
  primaryOnCard: { foreground: '#0F172A', background: '#FFFFFF', ratio: 17.85 },
  secondaryOnCanvas: { foreground: '#475569', background: '#FAF9F6', ratio: 7.20 },
  secondaryOnCard: { foreground: '#475569', background: '#FFFFFF', ratio: 7.58 },
  whiteOnAction: { foreground: '#FFFFFF', background: '#0F766E', ratio: 5.47 },
  whiteOnLagoonAccent: { foreground: '#FFFFFF', background: '#0F766E', ratio: 5.47 },
  whiteOnLeaf: { foreground: '#FFFFFF', background: '#0F766E', ratio: 5.47 },
  whiteOnCobalt: { foreground: '#FFFFFF', background: '#1D4ED8', ratio: 6.70 },
  whiteOnClay: { foreground: '#FFFFFF', background: '#92400E', ratio: 7.09 },
  whiteOnEmergency: { foreground: '#FFFFFF', background: '#C93B2B', ratio: 5.07 },
  primaryOnPrimaryTint: { foreground: '#0F766E', background: '#CCFBF1', ratio: 4.86 },
  cobaltOnCobaltTint: { foreground: '#1D4ED8', background: '#DBEAFE', ratio: 5.49 },
  clayOnClayTint: { foreground: '#92400E', background: '#FEF3C7', ratio: 6.37 },
  clayInkOnClayTint: { foreground: '#201307', background: '#FEF3C7', ratio: 16.29 },
  emergencyOnEmergency: { foreground: '#C93B2B', background: '#FAF9F6', ratio: 4.81 },
  darkPrimaryOnCanvas: { foreground: '#F8FAFC', background: '#060908', ratio: 19.11 },
  darkPrimaryOnCard: { foreground: '#F8FAFC', background: '#101715', ratio: 17.37 },
  darkSecondaryOnCanvas: { foreground: '#94A3B8', background: '#060908', ratio: 7.80 },
  darkSecondaryOnCard: { foreground: '#94A3B8', background: '#101715', ratio: 7.09 },
  darkAquaOnCard: { foreground: '#34D399', background: '#101715', ratio: 9.45 },
  darkMarigoldOnCard: { foreground: '#FCD34D', background: '#101715', ratio: 12.60 },
  darkCobaltOnCard: { foreground: '#93C5FD', background: '#101715', ratio: 10.08 },
  darkCoralOnCard: { foreground: '#FF897D', background: '#101715', ratio: 7.90 },
  whiteOnLightPrimary: { foreground: '#FFFFFF', background: '#0F766E', ratio: 5.47 },
  darkOnDarkPrimary: { foreground: '#060908', background: '#34D399', ratio: 10.40 },
  whiteOnLightEmergency: { foreground: '#FFFFFF', background: '#C93B2B', ratio: 5.07 },
  darkOnDarkEmergency: { foreground: '#060908', background: '#FF897D', ratio: 8.69 },
} as const;

export const status = {
  neutral: { text: colors.textSecondary, accent: colors.textSecondary, background: colors.surface, border: colors.border },
  primary: { text: colors.textPrimary, accent: colors.lagoon800, background: colors.lagoon100, border: colors.lagoon800 },
  success: { text: colors.leaf800, accent: colors.leaf800, background: colors.surface, border: colors.border },
  warning: { text: colors.clayInk900, accent: colors.clay800, background: colors.clay100, border: colors.clay800 },
  error: { text: colors.emergency800, accent: colors.emergency800, background: colors.emergency50, border: colors.emergency800 },
  emergency: { text: colors.emergency800, accent: colors.emergency800, background: colors.emergency50, border: colors.emergency800 },
} as const;

export type StatusTone = keyof typeof status;
