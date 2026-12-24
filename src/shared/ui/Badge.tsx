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
  typography,
  type StatusTone,
} from '@/shared/theme/tokens';
import { useAppTheme } from '@/shared/theme/ThemeProvider';

type BadgeProps = {
  label: string;
  tone?: StatusTone;
  icon?: ComponentProps<typeof Ionicons>['name'];
  style?: StyleProp<ViewStyle>;
};

export function Badge({ label, tone = 'neutral', icon, style }: BadgeProps) {
  const { colors } = useAppTheme();
  const toneStyle = tone === 'warning'
    ? { text: colors.textPrimary, accent: colors.warning, background: colors.clay100, border: colors.clay800 }
    : tone === 'error' || tone === 'emergency'
      ? { text: colors.error, accent: colors.error, background: colors.emergencySoft, border: colors.error }
      : tone === 'success'
        ? { text: colors.success, accent: colors.success, background: colors.surface, border: colors.border }
        : tone === 'primary'
          ? { text: colors.textPrimary, accent: colors.lagoon800, background: colors.primarySoft, border: colors.lagoon800 }
          : { text: colors.textSecondary, accent: colors.textSecondary, background: colors.surface, border: colors.border };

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
      <Text numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.8} style={[styles.label, { color: toneStyle.text }]}>{label}</Text>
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
