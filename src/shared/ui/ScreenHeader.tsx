import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, spacing, typography } from '@/shared/theme/tokens';
import { useAppTheme } from '@/shared/theme/ThemeProvider';

type ScreenHeaderProps = {
  title: string;
  description?: string;
  style?: StyleProp<ViewStyle>;
};

export function ScreenHeader({ title, description, style }: ScreenHeaderProps) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.base, style]}>
      <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>
        {title}
      </Text>
      {description ? <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    gap: spacing.sm,
  },
  title: {
    ...typography.screenTitle,
    color: colors.textPrimary,
  },
  description: {
    ...typography.metadata,
    color: colors.textSecondary,
  },
});
