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

import { borders, colors, iconSizes, radii, shadows, spacing, typography } from '@/shared/theme/tokens';
import { IconButton } from '@/shared/ui/IconButton';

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

  return (
    <View style={[styles.base, (elevated || showSubmitButton) && styles.elevated, focused && styles.focused, style]}>
      {showLeadingIcon ? (
        <Ionicons
          accessible={false}
          importantForAccessibility="no"
          name="search-outline"
          size={iconSizes.md}
          color={colors.primary}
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
        placeholderTextColor={colors.textSecondary}
        returnKeyType="search"
        style={styles.input}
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
          style={({ pressed }) => [styles.submitButton, pressed && styles.submitPressed]}
        >
          <Ionicons accessible={false} importantForAccessibility="no" name="search" size={iconSizes.md} color={colors.surface} />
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
    borderWidth: borders.width,
    borderColor: 'transparent',
    borderRadius: radii.lg,
    ...shadows.card,
  },
  focused: {
    borderColor: colors.primary,
  },
  input: {
    ...typography.body,
    flex: 1,
    minHeight: 48,
    paddingVertical: spacing.sm,
    color: colors.textPrimary,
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
