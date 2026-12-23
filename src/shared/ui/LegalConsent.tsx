import Ionicons from '@expo/vector-icons/Ionicons';
import { Pressable, Text, View } from 'react-native';

import { useAppTheme } from '@/shared/theme/ThemeProvider';
import { spacing, typography } from '@/shared/theme/tokens';

type Props = { accepted: boolean; onToggle: () => void; onTerms: () => void; onPrivacy: () => void };

export function LegalConsent({ accepted, onToggle, onTerms, onPrivacy }: Props) {
  const { colors } = useAppTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.xs }}>
      <Pressable accessibilityRole="checkbox" accessibilityLabel="I agree to the Terms of Use and Privacy Policy" accessibilityState={{ checked: accepted }} onPress={onToggle} style={{ minWidth: 48, minHeight: 48, alignItems: 'center', justifyContent: 'center' }}>
        <Ionicons accessible={false} name={accepted ? 'checkbox' : 'square-outline'} size={24} color={colors.primary} />
      </Pressable>
      <Text style={{ ...typography.bodySmall, color: colors.textSecondary, flex: 1, paddingTop: spacing.sm }}>
        By continuing, you agree to our{' '}
        <Text accessibilityRole="link" onPress={onTerms} style={{ color: colors.primary, textDecorationLine: 'underline' }}>Terms of Use</Text>
        {' '}and{' '}
        <Text accessibilityRole="link" onPress={onPrivacy} style={{ color: colors.primary, textDecorationLine: 'underline' }}>Privacy Policy</Text>.
      </Text>
    </View>
  );
}
