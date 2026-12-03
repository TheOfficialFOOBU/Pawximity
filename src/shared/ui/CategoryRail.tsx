import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, fonts, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';
import { lightImpact } from '@/shared/utils/haptics';

type CategoryRailItemProps = {
  category: { id: string; name: string; icon: ComponentProps<typeof Ionicons>['name']; subtitle: string };
  selected: boolean;
  onPress: () => void;
};

export function CategoryRailItem({
  category,
  selected,
  onPress,
}: CategoryRailItemProps) {
  const tint = {
    veterinary: [colors.lagoon100, colors.lagoon700],
    grooming: [colors.clay100, colors.clay800],
    'pet-pharmacy': [colors.cobalt100, colors.cobalt800],
    'boarding-daycare': [colors.clay100, colors.clay800],
  }[category.id] ?? [colors.primarySoft, colors.primary];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${category.name}. ${category.subtitle}`}
      accessibilityHint="Opens category results"
      accessibilityState={{ selected }}
      onPress={onPress}
      android_ripple={{ color: colors.primarySoft }}
      style={({ pressed }) => [
        styles.base,
        { backgroundColor: tint[0], borderColor: colors.border },
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <View style={[styles.iconWrapper, { backgroundColor: tint[1] }]}>
        <Ionicons
          accessible={false}
          importantForAccessibility="no"
          name={category.icon}
          size={iconSizes.lg}
          color={colors.surface}
        />
      </View>
      <Text numberOfLines={2} style={[styles.label, selected ? styles.selectedLabel : styles.unselectedLabel]}>{category.name}</Text>
    </Pressable>
  );
}

type CategoryRailProps = {
  categories: readonly { id: string; name: string; icon: ComponentProps<typeof Ionicons>['name']; subtitle: string }[];
  selectedId: string | null;
  onPress: (id: string) => void;
};

export function CategoryRail({
  categories,
  selectedId,
  onPress,
}: CategoryRailProps) {
  return (
    <View style={styles.container}>
      {categories.map((category) => (
        <CategoryRailItem
          key={category.id}
          category={category}
          selected={selectedId === category.id}
          onPress={() => { void lightImpact(); onPress(category.id); }}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  base: {
    width: '44%',
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    padding: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radii.md,
    backgroundColor: colors.surface,
  },
  selected: { backgroundColor: colors.primarySoft },
  pressed: {
    opacity: 0.86,
    transform: [{ scale: 0.96 }],
  },
  iconWrapper: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.sm,
  },
  label: {
    ...typography.bodySmall,
    fontFamily: fonts.semibold,
    textAlign: 'left',
    flexShrink: 1,
  },
  selectedLabel: {
    color: colors.textPrimary,
  },
  unselectedLabel: {
    color: colors.textPrimary,
  },
});
