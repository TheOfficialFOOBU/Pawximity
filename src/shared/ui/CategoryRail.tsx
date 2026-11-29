import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, fonts, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';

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
        selected && styles.selected,
        pressed && styles.pressed,
      ]}
    >
      <View style={styles.iconWrapper}>
        <Ionicons
          accessible={false}
          importantForAccessibility="no"
          name={category.icon}
          size={iconSizes.lg}
          color={colors.textPrimary}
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
          onPress={() => onPress(category.id)}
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
