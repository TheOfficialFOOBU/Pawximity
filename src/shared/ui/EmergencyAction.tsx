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

import { borders, iconSizes, radii, spacing, typography, type ThemeColors } from '@/shared/theme/tokens';
import { useAppTheme } from '@/shared/theme/ThemeProvider';
import { mediumImpact } from '@/shared/utils/haptics';

type EmergencyActionProps = {
  icon: ComponentProps<typeof Ionicons>['name'];
  label: string;
  description: string;
  tone: 'emergency' | 'support';
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
};

export function EmergencyAction({
  icon,
  label,
  description,
  tone,
  onPress,
  style,
}: EmergencyActionProps) {
  const { colors } = useAppTheme();
  const styles = createStyles(colors);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${label}. ${description}`}
      onPress={() => { void mediumImpact(); onPress(); }}
      android_ripple={{ color: tone === 'emergency' ? colors.emergency : colors.lagoon800 }}
      style={({ pressed }) => [
        styles.base,
        tone === 'emergency' ? styles.emergency : styles.support,
        pressed && styles.pressed,
        style,
      ]}
    >
      <View style={[styles.iconBadge, tone === 'support' && styles.supportIconBadge]}>
        <Ionicons
          accessible={false}
          importantForAccessibility="no"
          name={icon}
          size={iconSizes.md}
          color={colors.onEmergency}
        />
      </View>
      <View style={styles.copy}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.description}>{description}</Text>
      </View>
      <Ionicons
        accessible={false}
        importantForAccessibility="no"
        name="chevron-forward"
        size={iconSizes.sm}
        color={tone === 'emergency' ? colors.emergency : colors.lagoon800}
      />
    </Pressable>
  );
}

function createStyles(colors: ThemeColors) {
return StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 52,
    paddingHorizontal: spacing.md,
    borderRadius: radii.md,
    overflow: 'hidden',
    borderWidth: borders.width,
    borderColor: colors.border,
  },
  emergency: {
    backgroundColor: colors.emergencySoft,
  },
  support: {
    backgroundColor: colors.lagoon100,
  },
  iconBadge: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.emergency,
    borderRadius: radii.md,
  },
  supportIconBadge: { backgroundColor: colors.lagoon800 },
  pressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  label: {
    ...typography.h3,
    fontSize: 16,
    lineHeight: 22,
    color: colors.textPrimary,
    flex: 1,
  },
  copy: { flex: 1, gap: spacing.xs },
  description: { ...typography.bodySmall, color: colors.textSecondary },
});
}
