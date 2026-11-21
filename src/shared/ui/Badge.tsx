import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import {
  StyleSheet,
  Text,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import {
  borders,
  iconSizes,
  radii,
  spacing,
  status,
  typography,
  type StatusTone,
} from '@/shared/theme/tokens';

type BadgeProps = {
  label: string;
  tone?: StatusTone;
  icon?: ComponentProps<typeof Ionicons>['name'];
  style?: StyleProp<ViewStyle>;
};

export function Badge({ label, tone = 'neutral', icon, style }: BadgeProps) {
  const toneStyle = status[tone];

  return (
    <View
      style={[
        styles.base,
        {
          backgroundColor: toneStyle.background,
          borderColor: toneStyle.border,
        },
        style,
      ]}
    >
      {icon ? (
        <Ionicons
          accessible={false}
          importantForAccessibility="no"
          name={icon}
          size={iconSizes.sm - 2}
          color={toneStyle.accent}
        />
      ) : null}
      <Text style={[styles.label, { color: toneStyle.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radii.pill,
    borderWidth: borders.width,
  },
  label: {
    ...typography.caption,
    flexShrink: 1,
  },
});
