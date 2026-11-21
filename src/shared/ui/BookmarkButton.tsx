import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Pressable, StyleSheet } from 'react-native';

import { colors, iconSizes, radii } from '@/shared/theme/tokens';

type BookmarkButtonProps = {
  providerName: string;
  saved: boolean;
  onPress: () => Promise<void>;
};

export function BookmarkButton({ providerName, saved, onPress }: BookmarkButtonProps) {
  async function toggle() {
    try {
      await onPress();
    } catch {
      Alert.alert('Unable to update saved providers', 'Please try again.');
    }
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={saved ? `Remove ${providerName} from saved providers` : `Save ${providerName}`}
      accessibilityState={{ selected: saved }}
      onPress={() => { void toggle(); }}
      android_ripple={{ color: colors.primarySoft, borderless: false }}
      style={({ pressed }) => [styles.button, saved && styles.saved, pressed && styles.pressed]}
    >
      <Ionicons
        accessible={false}
        importantForAccessibility="no"
        name={saved ? 'bookmark' : 'bookmark-outline'}
        size={iconSizes.md}
        color={saved ? colors.surface : colors.primary}
      />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primarySoft,
    borderRadius: radii.md,
    overflow: 'hidden',
  },
  saved: {
    backgroundColor: colors.primary,
  },
  pressed: {
    opacity: 0.78,
  },
});
