import type { PropsWithChildren } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { lightImpact } from '@/shared/utils/haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

type SpringPressableProps = PropsWithChildren<Omit<PressableProps, 'style'> & {
  style?: StyleProp<ViewStyle>;
}>;

export function SpringPressable({ children, onPress, onPressIn, onPressOut, style, ...props }: SpringPressableProps) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <AnimatedPressable
      {...props}
      onPress={(event) => { void lightImpact(); onPress?.(event); }}
      // Shared-value writes are the supported event bridge for Reanimated.
      // eslint-disable-next-line react-hooks/immutability
      onPressIn={(event) => { scale.value = withSpring(0.97, { damping: 18, stiffness: 260, reduceMotion: ReduceMotion.System }); onPressIn?.(event); }}
      // eslint-disable-next-line react-hooks/immutability
      onPressOut={(event) => { scale.value = withSpring(1, { damping: 18, stiffness: 260, reduceMotion: ReduceMotion.System }); onPressOut?.(event); }}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}
