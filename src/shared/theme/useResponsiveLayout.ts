import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { spacing } from '@/shared/theme/tokens';

export function getResponsiveLayout(width: number, bottomInset: number) {
  const isCompact = width < 380;
  const isTablet = width >= 600;
  return {
    width,
    breakpoint: (isTablet ? 'tablet' : isCompact ? 'compact' : 'standard') as 'compact' | 'standard' | 'tablet',
    isCompact,
    isTablet,
    horizontalPadding: spacing.md,
    contentMaxWidth: isTablet ? 680 : undefined,
    gridColumns: isTablet ? (width >= 900 ? 4 : 3) : 2,
    bottomNavClearance: bottomInset + 140,
  };
}

export function useResponsiveLayout() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  return getResponsiveLayout(width, insets.bottom);
}
