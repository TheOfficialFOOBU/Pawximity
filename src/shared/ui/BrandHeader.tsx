import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

import { colors, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';
import { AreaPicker } from './AreaPicker';

type BrandHeaderProps = {
  style?: StyleProp<ViewStyle>;
  location: string;
  onSelectLocation: (area: string) => void;
};

export function BrandHeader({
  style,
  location,
  onSelectLocation,
}: BrandHeaderProps) {
  const [locationOpen, setLocationOpen] = useState(false);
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
          onPress={() => setLocationOpen(true)}
          style={({ pressed }) => [styles.locationButton, pressed && styles.pressed]}
        >
          <Ionicons accessible={false} importantForAccessibility="no" name="location-outline" size={iconSizes.sm} color={colors.primary} />
          <Text numberOfLines={1} style={styles.locationText}>{location}</Text>
          <Ionicons accessible={false} importantForAccessibility="no" name="chevron-down" size={iconSizes.sm} color={colors.textSecondary} />
        </Pressable>
      </View>
      <AreaPicker visible={locationOpen} selectedArea={location} onClose={() => setLocationOpen(false)} onSelect={(area) => { onSelectLocation(area); setLocationOpen(false); }} />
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
  pressed: {
    opacity: 0.78,
  },
});
