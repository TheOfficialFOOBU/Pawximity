import type { TextStyle } from 'react-native';

/** Borderless Sunlit primitive and semantic light-theme values. */
export const colors = {
  lagoon950: '#0D3B36',
  lagoon800: '#0D3B36',
  lagoon700: '#0D3B36',
  lagoon100: '#E6F0ED',
  mist50: '#F7F6F2',
  white: '#FFFFFF',
  slateGreen700: '#3E514C',
  leaf800: '#0D3B36',
  cobalt800: '#1D56B8',
  cobalt100: '#E7EEFA',
  clay800: '#D9821B',
  clay100: '#FBEAD2',
  emergency800: '#C93B2B',
  emergency50: '#FBE9E5',
  clayInk900: '#201307',
  cobaltInk900: '#163D7B',
  borderDefault: '#D8D7D1',
  focusOuter: '#FFFFFF',
  primary: '#0D3B36',
  primarySoft: '#E6F0ED',
  background: '#F7F6F2',
  surface: '#FFFFFF',
  textPrimary: '#0D3B36',
  textSecondary: '#3E514C',
  textTertiary: '#3E514C',
  disabled: '#3E514C',
  border: '#D8D7D1',
  success: '#0D3B36',
  warning: '#D9821B',
  error: '#C93B2B',
  emergency: '#C93B2B',
  emergencySoft: '#FBE9E5',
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
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const shadows = {
  card: {
    shadowColor: colors.lagoon950,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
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
    backgroundColor: 'rgba(247, 246, 242, 0.86)',
    borderColor: 'rgba(216, 215, 209, 0.92)',
    borderWidth: 1,
  },
  sheet: {
    backgroundColor: 'rgba(255, 255, 255, 0.98)',
    borderColor: 'rgba(216, 215, 209, 0.92)',
    borderWidth: 1,
  },
  scrim: 'rgba(13, 59, 54, 0.38)',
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
  primaryOnCanvas: { foreground: '#0D3B36', background: '#F7F6F2', ratio: 11.45 },
  primaryOnCard: { foreground: '#0D3B36', background: '#FFFFFF', ratio: 12.38 },
  secondaryOnCanvas: { foreground: '#3E514C', background: '#F7F6F2', ratio: 7.81 },
  secondaryOnCard: { foreground: '#3E514C', background: '#FFFFFF', ratio: 8.45 },
  whiteOnAction: { foreground: '#FFFFFF', background: '#0D3B36', ratio: 12.38 },
  whiteOnLagoonAccent: { foreground: '#FFFFFF', background: '#0D3B36', ratio: 12.38 },
  whiteOnLeaf: { foreground: '#FFFFFF', background: '#0D3B36', ratio: 12.38 },
  whiteOnCobalt: { foreground: '#FFFFFF', background: '#1D56B8', ratio: 6.83 },
  whiteOnClay: { foreground: '#201307', background: '#D9821B', ratio: 6.18 },
  whiteOnEmergency: { foreground: '#FFFFFF', background: '#C93B2B', ratio: 5.07 },
  primaryOnLagoon: { foreground: '#0D3B36', background: '#FBEAD2', ratio: 10.50 },
  cobaltInkOnCobalt: { foreground: '#163D7B', background: '#E7EEFA', ratio: 9.06 },
  clayInkOnClay: { foreground: '#201307', background: '#FBEAD2', ratio: 15.38 },
  emergencyOnEmergency: { foreground: '#C93B2B', background: '#F7F6F2', ratio: 4.69 },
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
