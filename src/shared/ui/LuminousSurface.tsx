import type { PropsWithChildren } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import type { StyleProp, ViewStyle } from 'react-native';

import { luminousSurfaces, radii } from '@/shared/theme/tokens';
import { useAppTheme } from '@/shared/theme/ThemeProvider';

export function LuminousSurface({ children, style }: PropsWithChildren<{ style?: StyleProp<ViewStyle> }>) {
  const { scheme } = useAppTheme();
  const surface = luminousSurfaces[scheme];
  return (
    <LinearGradient
      colors={surface.gradient}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[{ overflow: 'hidden', borderRadius: radii.spatial, borderWidth: 1, borderColor: surface.border }, style]}
    >
      {children}
    </LinearGradient>
  );
}
