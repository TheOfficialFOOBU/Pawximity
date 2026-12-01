import { createContext, useContext, type ComponentRef, type PropsWithChildren, type RefObject } from 'react';
import { BlurTargetView } from 'expo-blur';
import { useIsFocused } from 'expo-router';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { spacing } from '@/shared/theme/tokens';
import { useAppTheme } from '@/shared/theme/ThemeProvider';

export const TabBlurTargetContext = createContext<RefObject<ComponentRef<typeof View> | null> | null>(null);

type ScreenProps = PropsWithChildren<{
  style?: StyleProp<ViewStyle>;
  contentStyle?: StyleProp<ViewStyle>;
  edges?: Edge[];
}>;

const defaultEdges: Edge[] = ['top', 'left', 'right'];

export function Screen({
  children,
  style,
  contentStyle,
  edges = defaultEdges,
}: ScreenProps) {
  const blurTargetRef = useContext(TabBlurTargetContext);
  const isFocused = useIsFocused();
  const { colors } = useAppTheme();
  const content = <View style={[styles.content, contentStyle]}>{children}</View>;

  return (
    <SafeAreaView edges={edges} style={[styles.safeArea, { backgroundColor: colors.background }, style]}>
      {blurTargetRef ? (
        <BlurTargetView ref={isFocused ? blurTargetRef : null} style={styles.blurTarget}>
          {content}
        </BlurTargetView>
      ) : content}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  blurTarget: {
    flex: 1,
  },
});
