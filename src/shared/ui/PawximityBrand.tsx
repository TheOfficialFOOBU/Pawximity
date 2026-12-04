import { Image, StyleSheet } from 'react-native';

import { useAppTheme } from '@/shared/theme/ThemeProvider';

export function PawximityBrand() {
  const { scheme } = useAppTheme();
  return <Image accessibilityLabel="Pawximity" accessible resizeMode="contain" source={scheme === 'light' ? require('../../../assets/images/logo-light.png') : require('../../../assets/images/logo-transparent.png')} style={styles.logo} />;
}

const styles = StyleSheet.create({
  logo: { height: 30, aspectRatio: 2.3355 },
});
