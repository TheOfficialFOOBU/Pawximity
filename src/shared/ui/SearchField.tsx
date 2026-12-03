import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  Pressable,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';

import { borders, colors, iconSizes, radii, spacing, typography } from '@/shared/theme/tokens';
import { IconButton } from '@/shared/ui/IconButton';
import { useAppTheme } from '@/shared/theme/ThemeProvider';

type SearchFieldProps = {
  value: string;
  onChangeText: (text: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
  onSubmitEditing?: () => void;
  autoFocus?: boolean;
  showSubmitButton?: boolean;
  showLeadingIcon?: boolean;
  elevated?: boolean;
  style?: StyleProp<ViewStyle>;
};

export function SearchField({
  value,
  onChangeText,
  placeholder = 'Search providers, services, or areas',
  accessibilityLabel = 'Search providers, services, or areas',
  onSubmitEditing,
  autoFocus = false,
  showSubmitButton = false,
  showLeadingIcon = true,
  elevated = false,
  style,
}: SearchFieldProps) {
  const [focused, setFocused] = useState(false);
  const { colors: themeColors, shadows: themeShadows } = useAppTheme();

  return (
    <View style={[styles.base, { backgroundColor: themeColors.surface, borderColor: focused ? themeColors.primary : themeColors.border }, (elevated || showSubmitButton) && [styles.elevated, themeShadows.card], style]}>
      {showLeadingIcon ? (
        <Ionicons
          accessible={false}
          importantForAccessibility="no"
          name="search-outline"
          size={iconSizes.md}
          color={themeColors.primary}
        />
      ) : null}
      <TextInput
        accessibilityLabel={accessibilityLabel}
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={autoFocus}
        onBlur={() => setFocused(false)}
        onChangeText={onChangeText}
        onFocus={() => setFocused(true)}
        onSubmitEditing={onSubmitEditing}
        placeholder={placeholder}
        placeholderTextColor={themeColors.textSecondary}
        returnKeyType="search"
        style={[styles.input, { color: themeColors.textPrimary }]}
        value={value}
      />
      {value.length > 0 ? (
        <IconButton
          accessibilityLabel="Clear search"
          icon="close-circle"
          onPress={() => onChangeText('')}
        />
      ) : null}
      {showSubmitButton ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Search"
          onPress={onSubmitEditing}
          style={({ pressed }) => [styles.submitButton, { backgroundColor: themeColors.primary }, pressed && styles.submitPressed]}
        >
          <Ionicons accessible={false} importantForAccessibility="no" name="search" size={iconSizes.md} color={themeColors.onPrimary} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    backgroundColor: colors.surface,
    borderWidth: borders.width,
    borderColor: borders.color,
    borderRadius: radii.md,
  },
  elevated: {
    minHeight: 56,
    paddingLeft: spacing.md,
    paddingRight: spacing.xs,
    borderWidth: 0,
    borderRadius: radii.pill,
  },
  input: {
    ...typography.body,
    flex: 1,
    minHeight: 48,
    paddingVertical: spacing.sm,
  },
  submitButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
  },
  submitPressed: {
    opacity: 0.82,
  },
});
