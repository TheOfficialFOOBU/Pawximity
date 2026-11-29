import type { TextStyle } from 'react-native';

/** Tidepool Atlas primitive and semantic light-theme values. */
export const colors = {
  lagoon950: '#173B36',
  lagoon800: '#174C43',
  lagoon700: '#006B5E',
  lagoon100: '#DDF2EC',
  mist50: '#F3F8F6',
  white: '#FFFFFF',
  slateGreen700: '#3E5A54',
  leaf800: '#245D43',
  cobalt800: '#234FA3',
  cobalt100: '#E8F0FF',
  clay800: '#9D3E2D',
  clay100: '#FCEDE8',
  emergency800: '#A12B22',
  emergency50: '#FFF0ED',
  clayInk900: '#7A3528',
  cobaltInk900: '#183B74',
  borderDefault: '#C5D5D0',
  focusOuter: '#FFFFFF',
  primary: '#174C43',
  primarySoft: '#DDF2EC',
  background: '#F3F8F6',
  surface: '#FFFFFF',
  textPrimary: '#173B36',
  textSecondary: '#3E5A54',
  textTertiary: '#3E5A54',
  disabled: '#3E5A54',
  border: '#C5D5D0',
  success: '#245D43',
  warning: '#9D3E2D',
  error: '#A12B22',
  emergency: '#A12B22',
  emergencySoft: '#FFF0ED',
} as const;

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
  lg: 18,
  xl: 24,
  pill: 999,
} as const;

export const shadows = {
  card: {
    shadowColor: colors.lagoon950,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  overlay: {
    shadowColor: colors.lagoon950,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
} as const;

export const overlays = {
  floating: {
    backgroundColor: 'rgba(243, 248, 246, 0.86)',
    borderColor: 'rgba(197, 213, 208, 0.92)',
    borderWidth: 1,
  },
  sheet: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderColor: 'rgba(197, 213, 208, 0.92)',
    borderWidth: 1,
  },
  scrim: 'rgba(23, 59, 54, 0.38)',
} as const;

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
  display: { fontFamily: fonts.displayBold, fontSize: 34, lineHeight: 40 },
  h1: { fontFamily: fonts.displayBold, fontSize: 27, lineHeight: 34 },
  h2: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26 },
  h3: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 24 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  bodySmall: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 21 },
  control: { fontFamily: fonts.semibold, fontSize: 15, lineHeight: 20 },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  tabular: { fontFamily: fonts.tabularMedium, fontSize: 13, lineHeight: 18, fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

/** WCAG relative-luminance ratios from docs/DESIGN-SYSTEM.md. */
export const contrastPairs = {
  primaryOnCanvas: { foreground: '#173B36', background: '#F3F8F6', ratio: 11.41 },
  primaryOnCard: { foreground: '#173B36', background: '#FFFFFF', ratio: 12.24 },
  secondaryOnCanvas: { foreground: '#3E5A54', background: '#F3F8F6', ratio: 7.00 },
  secondaryOnCard: { foreground: '#3E5A54', background: '#FFFFFF', ratio: 7.51 },
  whiteOnAction: { foreground: '#FFFFFF', background: '#174C43', ratio: 9.76 },
  whiteOnLagoonAccent: { foreground: '#FFFFFF', background: '#006B5E', ratio: 6.43 },
  whiteOnLeaf: { foreground: '#FFFFFF', background: '#245D43', ratio: 7.72 },
  whiteOnCobalt: { foreground: '#FFFFFF', background: '#234FA3', ratio: 7.72 },
  whiteOnClay: { foreground: '#FFFFFF', background: '#9D3E2D', ratio: 6.64 },
  whiteOnEmergency: { foreground: '#FFFFFF', background: '#A12B22', ratio: 7.28 },
  primaryOnLagoon: { foreground: '#173B36', background: '#DDF2EC', ratio: 10.49 },
  cobaltInkOnCobalt: { foreground: '#183B74', background: '#E8F0FF', ratio: 9.57 },
  clayInkOnClay: { foreground: '#7A3528', background: '#FCEDE8', ratio: 7.78 },
  emergencyOnEmergency: { foreground: '#A12B22', background: '#FFF0ED', ratio: 6.57 },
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
