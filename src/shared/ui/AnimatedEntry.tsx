import type { PropsWithChildren } from 'react';
import type { StyleProp, ViewStyle } from 'react-native';
import Animated, { FadeInDown, ReduceMotion } from 'react-native-reanimated';

type AnimatedEntryProps = PropsWithChildren<{
  delay?: number;
  style?: StyleProp<ViewStyle>;
}>;

export function AnimatedEntry({ children, delay = 0, style }: AnimatedEntryProps) {
  return (
    <Animated.View
      entering={FadeInDown.duration(320).delay(delay).springify().damping(18).reduceMotion(ReduceMotion.System)}
      style={style}
    >
      {children}
    </Animated.View>
  );
}
