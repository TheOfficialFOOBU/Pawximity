import type { TextStyle } from 'react-native';

export const colors = {
  inkForest: '#263A2E',
  leaf: '#275D45',
  paper: '#FFF8E8',
  chalk: '#FFFFFF',
  honeyWash: '#FFF0D7',
  bark: '#8B3E1E',
  bodyForest: '#43584A',
  mutedPaper: '#EEE4D2',
  marigold: '#E7B84B',
  marigoldInk: '#6B3F12',
  emergency: '#A8322A',
  emergencyWash: '#FFF1EC',
  borderWarm: '#D9CCB8',
  focusInk: '#263A2E',
  // Semantic aliases retained so existing screens keep their current API.
  primary: '#275D45',
  primarySoft: '#FFF0D7',
  background: '#FFF8E8',
  surface: '#FFFFFF',
  textPrimary: '#263A2E',
  textSecondary: '#43584A',
  textTertiary: '#43584A',
  disabled: '#43584A',
  border: '#D9CCB8',
  success: '#275D45',
  warning: '#6B3F12',
  error: '#A8322A',
  emergencySoft: '#FFF1EC',
  espresso: '#263A2E',
  honeyAccent: '#E7B84B',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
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
    shadowColor: '#263A2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 2,
  },
  overlay: {
    shadowColor: '#263A2E',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
} as const;

export const overlays = {
  glass: {
    backgroundColor: 'rgba(255, 248, 232, 0.94)',
    borderColor: 'rgba(217, 204, 184, 0.92)',
    borderWidth: 1,
  },
  sheet: {
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    borderColor: 'rgba(217, 204, 184, 0.92)',
    borderWidth: 1,
  },
  scrim: 'rgba(38, 58, 46, 0.38)',
} as const;

export const borders = {
  width: 1,
  color: colors.border,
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
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semibold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
  displayBold: 'Fraunces_700Bold',
  displaySemibold: 'Fraunces_600SemiBold',
  tabular: 'IBMPlexMono_400Regular',
  tabularMedium: 'IBMPlexMono_500Medium',
} as const;

export const typography = {
  display: { fontFamily: fonts.displayBold, fontSize: 32, lineHeight: 38 },
  h1: { fontFamily: fonts.displayBold, fontSize: 26, lineHeight: 32 },
  h2: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 26 },
  h3: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 23 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  bodySmall: { fontFamily: fonts.regular, fontSize: 14, lineHeight: 20 },
  caption: { fontFamily: fonts.medium, fontSize: 12, lineHeight: 16 },
  tabular: { fontFamily: fonts.tabular, fontSize: 12, lineHeight: 16, fontVariant: ['tabular-nums'] },
} satisfies Record<string, TextStyle>;

/** WCAG 2.1 relative-luminance contrast pairs approved for normal text. */
export const contrastPairs = {
  primaryOnCanvas: { foreground: '#263A2E', background: '#FFF8E8', ratio: 11.49 },
  primaryOnCard: { foreground: '#263A2E', background: '#FFFFFF', ratio: 12.16 },
  secondaryOnCanvas: { foreground: '#43584A', background: '#FFF8E8', ratio: 7.26 },
  secondaryOnCard: { foreground: '#43584A', background: '#FFFFFF', ratio: 7.68 },
  actionOnCard: { foreground: '#275D45', background: '#FFFFFF', ratio: 7.67 },
  actionOnLeaf: { foreground: '#FFFFFF', background: '#275D45', ratio: 7.67 },
  barkOnHoney: { foreground: '#8B3E1E', background: '#FFF0D7', ratio: 6.66 },
  emergencyOnWash: { foreground: '#A8322A', background: '#FFF1EC', ratio: 6.04 },
  whiteOnEmergency: { foreground: '#FFFFFF', background: '#A8322A', ratio: 6.66 },
  marigoldInkOnWash: { foreground: '#6B3F12', background: '#F5D98A', ratio: 6.47 },
} as const;

export const status = {
  neutral: { text: colors.textSecondary, accent: colors.textSecondary, background: colors.surface, border: colors.border },
  primary: { text: colors.textPrimary, accent: colors.leaf, background: colors.honeyWash, border: colors.leaf },
  success: { text: colors.leaf, accent: colors.leaf, background: colors.surface, border: colors.border },
  warning: { text: colors.marigoldInk, accent: colors.marigoldInk, background: '#F5D98A', border: colors.marigoldInk },
  error: { text: colors.emergency, accent: colors.emergency, background: colors.emergencyWash, border: colors.emergency },
  emergency: { text: colors.emergency, accent: colors.emergency, background: colors.emergencyWash, border: colors.emergency },
} as const;

export type StatusTone = keyof typeof status;
