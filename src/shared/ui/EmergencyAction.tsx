import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { colors, iconSizes, radii, shadows, spacing, typography } from '@/shared/theme/tokens';

type EmergencyActionProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export function EmergencyAction({
  icon,
  label,
  onPress,
  style,
}: EmergencyActionProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      android_ripple={{ color: colors.emergencySoft }}
      style={({ pressed }) => [
        styles.base,
        styles.emergency,
        pressed && styles.pressed,
        style,
      ]}
    >
      <View style={styles.iconBadge}>
        <Ionicons
          accessible={false}
          importantForAccessibility="no"
          name={icon}
          size={iconSizes.md}
          color={colors.surface}
        />
      </View>
      <Text style={styles.label}>{label}</Text>
      <Ionicons
        accessible={false}
        importantForAccessibility="no"
        name="chevron-forward"
        size={iconSizes.sm}
        color={colors.emergency}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    overflow: 'hidden',
    ...shadows.card,
  },
  emergency: {
    backgroundColor: colors.emergencySoft,
  },
  iconBadge: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.emergency,
    borderRadius: radii.md,
  },
  pressed: {
    transform: [{ scale: 0.99 }],
  },
  label: {
    ...typography.h3,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textPrimary,
    flex: 1,
  },
});
