import type { PropsWithChildren } from 'react';
import { View, type StyleProp, type ViewStyle } from 'react-native';

type AnimatedEntryProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
}>;

export function AnimatedEntry({ children, style }: AnimatedEntryProps) {
  return <View style={style}>{children}</View>;
}
