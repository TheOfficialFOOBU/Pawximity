import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';

type BrandHeaderProps = {
  style?: StyleProp<ViewStyle>;
  location: string;
  areas: readonly string[];
  locationOpen: boolean;
  onToggleLocation: () => void;
  onSelectLocation: (area: string) => void;
};

export function BrandHeader({
  style,
  location,
  areas,
  locationOpen,
  onToggleLocation,
  onSelectLocation,
}: BrandHeaderProps) {
  return (
    <View style={[styles.base, style]}>
      <View style={styles.topRow}>
        <View style={styles.wordmark}>
          <Ionicons accessible={false} importantForAccessibility="no" name="paw" size={18} color={colors.primary} />
          <Text accessibilityRole="header" style={styles.wordmarkText}>Pawximity</Text>
        </View>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Choose area. Current area: ${location}`}
          accessibilityState={{ expanded: locationOpen }}
          onPress={onToggleLocation}
          style={({ pressed }) => [styles.locationButton, pressed && styles.pressed]}
        >
          <Ionicons accessible={false} importantForAccessibility="no" name="location-outline" size={iconSizes.sm} color={colors.primary} />
          <Text numberOfLines={1} style={styles.locationText}>{location}</Text>
          <Ionicons accessible={false} importantForAccessibility="no" name={locationOpen ? 'chevron-up' : 'chevron-down'} size={iconSizes.sm} color={colors.textSecondary} />
        </Pressable>
      </View>
      {locationOpen ? (
        <View style={styles.areaOptions}>
          {areas.map((area) => (
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ selected: location === area }}
              key={area}
              onPress={() => onSelectLocation(area)}
              style={({ pressed }) => [styles.areaOption, pressed && styles.pressed]}
            >
              <Text style={styles.areaLabel}>{area}</Text>
              {location === area ? <Ionicons name="checkmark" size={iconSizes.md} color={colors.primary} /> : null}
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    gap: spacing.xs,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  wordmarkText: {
    ...typography.h1,
    fontSize: 28,
    lineHeight: 34,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  wordmark: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    flexShrink: 1,
  },
  locationButton: {
    minHeight: 48,
    maxWidth: '58%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: radii.pill,
  },
  locationText: {
    ...typography.caption,
    color: colors.textPrimary,
    flexShrink: 1,
  },
  areaOptions: {
    marginTop: spacing.xs,
    paddingHorizontal: spacing.md,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
  },
  areaOption: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  areaLabel: {
    ...typography.body,
    color: colors.textPrimary,
  },
  pressed: {
    opacity: 0.78,
  },
});
