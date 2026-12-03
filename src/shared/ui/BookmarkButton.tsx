import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Pressable, StyleSheet } from 'react-native';

import { iconSizes, radii } from '@/shared/theme/tokens';
import { useAppTheme } from '@/shared/theme/ThemeProvider';
import { mediumImpact } from '@/shared/utils/haptics';

type BookmarkButtonProps = {
  providerName: string;
  saved: boolean;
  onPress: () => Promise<void>;
};

export function BookmarkButton({ providerName, saved, onPress }: BookmarkButtonProps) {
  const { colors } = useAppTheme();
  async function toggle() {
    try {
      await onPress();
      if (!saved) void mediumImpact();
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
      style={({ pressed }) => [styles.button, { backgroundColor: saved ? colors.primary : colors.primarySoft }, pressed && styles.pressed]}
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
    borderRadius: radii.md,
    overflow: 'hidden',
  },
  pressed: {
    opacity: 0.78,
    transform: [{ scale: 0.96 }],
  },
});
