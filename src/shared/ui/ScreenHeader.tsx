import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, spacing, typography } from '@/shared/theme/tokens';

type ScreenHeaderProps = {
  title: string;
  description?: string;
  style?: StyleProp<ViewStyle>;
};

export function ScreenHeader({ title, description, style }: ScreenHeaderProps) {
  return (
    <View style={[styles.base, style]}>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
      </Text>
      {description ? <Text style={styles.description}>{description}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    gap: spacing.sm,
  },
  title: {
    ...typography.h1,
    color: colors.textPrimary,
  },
  description: {
    ...typography.bodySmall,
    color: colors.textSecondary,
  },
});
