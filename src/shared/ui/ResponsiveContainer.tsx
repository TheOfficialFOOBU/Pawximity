import type { PropsWithChildren } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';

import { useResponsiveLayout } from '@/shared/theme/useResponsiveLayout';

export function ResponsiveContainer({ children, style, fullWidth = false }: PropsWithChildren<{ style?: StyleProp<ViewStyle>; fullWidth?: boolean }>) {
  const { contentMaxWidth } = useResponsiveLayout();
  return <View style={[styles.container, !fullWidth && contentMaxWidth ? { maxWidth: contentMaxWidth } : undefined, style]}>{children}</View>;
}

const styles = StyleSheet.create({ container: { width: '100%', alignSelf: 'center' } });
