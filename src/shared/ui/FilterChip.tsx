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
  iconSizes,
  radii,
  spacing,
  touchTarget,
  typography,
} from '@/shared/theme/tokens';
import { useAppTheme } from '@/shared/theme/ThemeProvider';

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
  const { colors } = useAppTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      android_ripple={disabled ? undefined : { color: colors.primarySoft }}
      style={({ pressed }) => [
        styles.base,
        selected ? { backgroundColor: colors.primarySoft, borderColor: colors.lagoon800 } : { backgroundColor: colors.surface, borderColor: colors.border },
        disabled && { backgroundColor: colors.background, borderColor: colors.border },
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
          color={colors.textPrimary}
        />
      ) : null}
      <Text
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.8}
        style={[
          styles.label,
          { color: disabled ? colors.textTertiary : selected ? colors.textPrimary : colors.textSecondary },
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
  pressed: {
    opacity: 0.86,
  },
  label: {
    ...typography.control,
  },
});
