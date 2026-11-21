import type { TextStyle } from 'react-native';

export const colors = {
  primary: '#A85513',
  primarySoft: '#FBEAD2',
  background: '#FAF6F0',
  surface: '#FFFFFF',
  textPrimary: '#241C18',
  textSecondary: '#6B5E57',
  textTertiary: '#6F635C',
  disabled: '#81756E',
  border: '#EAE0D5',
  success: '#245546',
  warning: '#704600',
  error: '#9A342E',
  emergency: '#BD2E2E',
  emergencySoft: '#FDECEC',
  espresso: '#241C18',
  honeyAccent: '#E8A23A',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

export const radii = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const shadows = {
  card: {
    shadowColor: '#29211F',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.09,
    shadowRadius: 12,
    elevation: 2,
  },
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

export const fonts = {
  regular: 'DMSans_400Regular',
  medium: 'DMSans_500Medium',
  semibold: 'DMSans_600SemiBold',
  bold: 'DMSans_700Bold',
  displayBold: 'Fraunces_700Bold',
  displaySemibold: 'Fraunces_600SemiBold',
} as const;

export const typography = {
  display: {
    fontFamily: fonts.displayBold,
    fontSize: 32,
    lineHeight: 38,
  },
  h1: {
    fontFamily: fonts.displayBold,
    fontSize: 26,
    lineHeight: 32,
  },
  h2: {
    fontFamily: fonts.displaySemibold,
    fontSize: 22,
    lineHeight: 28,
  },
  h3: {
    fontFamily: fonts.semibold,
    fontSize: 18,
    lineHeight: 24,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 16,
    lineHeight: 24,
  },
  bodySmall: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 20,
  },
  caption: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 16,
  },
} satisfies Record<string, TextStyle>;

/**
 * Semantic state pairs. Text colors are checked against their backgrounds;
 * warning and emergency use primary text because their accent colors do not
 * meet 4.5:1 for normal text on white. The accent still carries the state.
 */
export const status = {
  neutral: {
    text: colors.textSecondary,
    accent: colors.textSecondary,
    background: colors.surface,
    border: colors.border,
  },
  primary: {
    text: colors.textPrimary,
    accent: colors.textPrimary,
    background: colors.primarySoft,
    border: colors.primary,
  },
  success: {
    text: colors.success,
    accent: colors.success,
    background: colors.surface,
    border: colors.border,
  },
  warning: {
    text: colors.textPrimary,
    accent: colors.warning,
    background: colors.surface,
    border: colors.warning,
  },
  error: {
    text: colors.error,
    accent: colors.error,
    background: colors.surface,
    border: colors.error,
  },
  emergency: {
    text: colors.textPrimary,
    accent: colors.emergency,
    background: colors.surface,
    border: colors.emergency,
  },
} as const;

export type StatusTone = keyof typeof status;
