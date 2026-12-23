import { Image, StyleSheet, Text, View } from 'react-native';

import { useAppTheme } from '@/shared/theme/ThemeProvider';

export function PawximityBrand({ compact = false }: { compact?: boolean }) {
  const { scheme } = useAppTheme();
  return (
    <View style={[styles.lockup, compact && styles.compactLockup]}>
      <Image accessibilityElementsHidden importantForAccessibility="no" source={require('../../../assets/images/emblem-transparent.png')} style={[styles.emblem, compact && styles.compactEmblem]} />
      <Text style={[styles.wordmark, { color: scheme === 'dark' ? '#F4F8F7' : '#0C1F1C' }]}>Pawximity</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start', marginTop: 4 },
  compactLockup: { marginTop: 0 },
  emblem: { width: 34, height: 38, resizeMode: 'contain' },
  compactEmblem: { width: 22, height: 25 },
  wordmark: { fontSize: 19, fontWeight: '700', letterSpacing: -0.4 },
});
