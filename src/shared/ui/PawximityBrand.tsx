import { Image, StyleSheet } from 'react-native';

import { useAppTheme } from '@/shared/theme/ThemeProvider';

export function PawximityBrand({ compact = false }: { compact?: boolean }) {
  const { scheme } = useAppTheme();
  return <Image accessibilityLabel="Pawximity" accessible resizeMode="contain" source={scheme === 'light' ? require('../../../assets/images/logo-light.png') : require('../../../assets/images/logo-transparent.png')} style={[styles.logo, compact && styles.compactLogo]} />;
}

const styles = StyleSheet.create({
  logo: { width: 80, height: 34, alignSelf: 'flex-start', marginTop: 4 },
  compactLogo: { width: 57, height: 24, alignSelf: 'flex-start' },
});
