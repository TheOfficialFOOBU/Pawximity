import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { borders, radii, spacing, touchTarget, typography } from '@/shared/theme/tokens';
import { useAppTheme } from '@/shared/theme/ThemeProvider';

type ButtonVariant = 'primary' | 'secondary';

type ButtonProps = {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}: ButtonProps) {
  const isPrimary = variant === 'primary';
  const { colors: themeColors } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      android_ripple={disabled ? undefined : { color: themeColors.primarySoft }}
      style={({ pressed }) => [
        styles.base,
        isPrimary ? { backgroundColor: themeColors.primary } : { backgroundColor: themeColors.surface, borderWidth: borders.width, borderColor: themeColors.border },
        disabled && { backgroundColor: themeColors.background, borderWidth: borders.width, borderColor: themeColors.border },
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      <Text
        style={[
          styles.label,
          { color: disabled ? themeColors.textTertiary : isPrimary ? themeColors.onPrimary : themeColors.lagoon800 },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: touchTarget.min,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.86,
  },
  label: {
    ...typography.control,
    textAlign: 'center',
  },
});
