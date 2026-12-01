import Ionicons from '@expo/vector-icons/Ionicons';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';
import { Button } from '@/shared/ui/Button';
import { useAppTheme } from '@/shared/theme/ThemeProvider';

type ErrorStateProps = {
  title?: string;
  description?: string;
  onRetry?: () => void;
  retryLabel?: string;
  style?: StyleProp<ViewStyle>;
};

export function ErrorState({
  title = 'Something went wrong',
  description = 'Please try again.',
  onRetry,
  retryLabel = 'Try again',
  style,
}: ErrorStateProps) {
  const { colors } = useAppTheme();
  return (
    <View style={[styles.base, style]}>
      <View style={[styles.iconCircle, { backgroundColor: colors.emergencySoft }]}>
        <Ionicons
          accessible={false}
          importantForAccessibility="no"
          name="alert-circle-outline"
          size={iconSizes.lg}
          color={colors.error}
        />
      </View>
      <View accessibilityLiveRegion="polite" accessibilityRole="alert" style={styles.textColumn}>
        <Text accessibilityRole="header" style={[styles.title, { color: colors.textPrimary }]}>
          {title}
        </Text>
        <Text style={[styles.description, { color: colors.textSecondary }]}>{description}</Text>
      </View>
      {onRetry ? <Button label={retryLabel} onPress={onRetry} style={styles.retryButton} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    gap: spacing.md,
    padding: spacing.lg,
    backgroundColor: 'transparent',
  },
  iconCircle: {
    width: 56,
    height: 56,
    borderRadius: radii.md,
    backgroundColor: colors.emergencySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.xs,
  },
  textColumn: {
    alignItems: 'center',
    gap: spacing.sm,
  },
  title: {
    ...typography.h2,
    color: colors.textPrimary,
    textAlign: 'center',
  },
  description: {
    ...typography.bodySmall,
    color: colors.textSecondary,
    textAlign: 'center',
    maxWidth: 300,
  },
  retryButton: {
    width: '100%',
  },
});
