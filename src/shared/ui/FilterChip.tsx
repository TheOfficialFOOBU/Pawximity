import Ionicons from '@expo/vector-icons/Ionicons';
import {
  Pressable,
  StyleSheet,
  Text,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import {
  borders,
  colors,
  fonts,
  iconSizes,
  radii,
  spacing,
  status,
  touchTarget,
  typography,
} from '@/shared/theme/tokens';

type FilterChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function FilterChip({
  label,
  selected = false,
  onPress,
  disabled = false,
  style,
}: FilterChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      android_ripple={disabled ? undefined : { color: colors.primarySoft }}
      style={({ pressed }) => [
        styles.base,
        selected ? styles.selected : styles.unselected,
        disabled && styles.disabled,
        pressed && !disabled && styles.pressed,
        style,
      ]}
    >
      {selected ? (
        <Ionicons
          accessible={false}
          importantForAccessibility="no"
          name="checkmark"
          size={iconSizes.sm}
          color={status.primary.text}
        />
      ) : null}
      <Text
        style={[
          styles.label,
          selected ? styles.selectedLabel : styles.unselectedLabel,
          disabled && styles.disabledLabel,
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
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radii.pill,
    borderWidth: borders.width,
    overflow: 'hidden',
  },
  selected: {
    backgroundColor: status.primary.background,
    borderColor: status.primary.border,
  },
  unselected: {
    backgroundColor: colors.surface,
    borderColor: borders.color,
  },
  disabled: {
    backgroundColor: colors.background,
    borderColor: borders.color,
  },
  pressed: {
    opacity: 0.86,
  },
  label: {
    ...typography.bodySmall,
    fontFamily: fonts.medium,
  },
  selectedLabel: {
    color: status.primary.text,
  },
  unselectedLabel: {
    color: colors.textSecondary,
  },
  disabledLabel: {
    color: colors.textTertiary,
  },
});
