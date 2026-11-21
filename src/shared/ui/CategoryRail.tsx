import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { colors, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';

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
        selected ? styles.selected : styles.unselected,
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
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.container}>
      {categories.map((category) => (
        <CategoryRailItem
          key={category.id}
          category={category}
          selected={selectedId === category.id}
          onPress={() => onPress(category.id)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  base: {
    width: 76,
    minHeight: 104,
    alignItems: 'center',
    justifyContent: 'flex-start',
    gap: spacing.xs,
  },
  selected: {
    backgroundColor: colors.surface,
    opacity: 1,
  },
  unselected: {
    opacity: 0.82,
  },
  pressed: {
    opacity: 0.86,
  },
  iconWrapper: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.lg,
  },
  label: {
    ...typography.caption,
    textAlign: 'center',
    lineHeight: 16,
    flexShrink: 1,
  },
  selectedLabel: {
    color: colors.textPrimary,
  },
  unselectedLabel: {
    color: colors.textPrimary,
  },
});
