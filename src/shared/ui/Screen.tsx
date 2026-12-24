import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { spacing } from '@/shared/theme/tokens';
import { useAppTheme } from '@/shared/theme/ThemeProvider';
import { useResponsiveLayout } from '@/shared/theme/useResponsiveLayout';
import { ResponsiveContainer } from '@/shared/ui/ResponsiveContainer';

type ScreenProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  edges?: Edge[];
  fullWidth?: boolean;
}>;

const defaultEdges: Edge[] = ['top', 'left', 'right'];

export function Screen({
  children,
  style,
  contentStyle,
  edges = defaultEdges,
  fullWidth = false,
}: ScreenProps) {
  const { colors } = useAppTheme();
  const { horizontalPadding } = useResponsiveLayout();
  const content = <ResponsiveContainer fullWidth={fullWidth} style={styles.container}><View style={[styles.content, { paddingHorizontal: horizontalPadding }, contentStyle]}>{children}</View></ResponsiveContainer>;

  return (
    <SafeAreaView edges={edges} style={[styles.safeArea, { backgroundColor: colors.background }, style]}>
      {content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    flex: 1,
    paddingTop: spacing.lg,
  },
  container: { flex: 1 },
});
