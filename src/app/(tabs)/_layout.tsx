import Ionicons from '@expo/vector-icons/Ionicons';
import { BlurView } from 'expo-blur';
import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { useMemo, useRef, type ComponentProps, type ComponentRef, type RefObject } from 'react';
import { Pressable, StyleSheet, Text, View, type ColorValue } from 'react-native';

import { fonts, radii, spacing, touchTarget } from '@/shared/theme/tokens';
import { TabBlurTargetContext } from '@/shared/ui/Screen';
import { useAppTheme, type AppTheme } from '@/shared/theme/ThemeProvider';
import { lightImpact } from '@/shared/utils/haptics';

type IconName = ComponentProps<typeof Ionicons>['name'];
type FloatingTabBarProps = BottomTabBarProps & { blurTargetRef: RefObject<ComponentRef<typeof View> | null> };

function TabBarIcon({ color, name, size }: { color: ColorValue; name: IconName; size: number }) {
  const theme = useAppTheme();
  return <Ionicons accessible={false} importantForAccessibility="no" name={name} size={size} color={typeof color === 'string' ? color : theme.colors.surface} />;
}

function FloatingTabBar({ state, descriptors, navigateToTab, insets, blurTargetRef }: FloatingTabBarProps) {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const tabs = state.routes.map((route, index) => {
    const focused = state.index === index;
    const { options } = descriptors[route.key];
    const label = typeof options.tabBarLabel === 'string'
      ? options.tabBarLabel
      : options.title ?? route.name;
    const color = focused ? theme.colors.onPrimary : theme.colors.textSecondary;
    const icon = options.tabBarIcon?.({ focused, color, size: 20 });

    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
        accessibilityState={{ selected: focused }}
        onPress={() => { if (!focused) void lightImpact(); navigateToTab(route.key); }}
        style={({ pressed }) => [styles.tab, focused && styles.activeTab, pressed && styles.tabPressed]}
      >
        {icon}
        <Text numberOfLines={1} style={[styles.tabLabel, focused && styles.activeTabLabel]}>{label}</Text>
      </Pressable>
    );
  });
  const style = [styles.tabBar, theme.scheme === 'dark' && styles.darkTabBar, { bottom: insets.bottom + 12 }];

  return theme.scheme === 'dark' ? (
    <View style={style}>{tabs}</View>
  ) : (
    <BlurView
      blurTarget={blurTargetRef}
      blurMethod="dimezisBlurViewSdk31Plus"
      intensity={50}
      style={style}
      tint="light"
    >
      {tabs}
    </BlurView>
  );
}

export default function TabsLayout() {
  const blurTargetRef = useRef<ComponentRef<typeof View> | null>(null);
  const theme = useAppTheme();

  return (
    <TabBlurTargetContext.Provider value={blurTargetRef}>
      <Tabs
        tabBar={(props) => <FloatingTabBar {...props} blurTargetRef={blurTargetRef} />}
        screenOptions={{
          headerShown: false,
          tabBarHideOnKeyboard: true,
          sceneStyle: { backgroundColor: theme.colors.background },
        }}
      >
        <Tabs.Screen
          name="index"
          options={{
            title: 'Discover',
            tabBarAccessibilityLabel: 'Discover tab',
            tabBarIcon: ({ color, size, focused }) => <TabBarIcon color={color} name={focused ? 'compass' : 'compass-outline'} size={size} />,
          }}
        />
        <Tabs.Screen
          name="pets"
          options={{
            title: 'Pets',
            tabBarAccessibilityLabel: 'Pets tab',
            tabBarIcon: ({ color, size, focused }) => <TabBarIcon color={color} name={focused ? 'paw' : 'paw-outline'} size={size} />,
          }}
        />
        <Tabs.Screen
          name="saved"
          options={{
            title: 'Saved',
            tabBarAccessibilityLabel: 'Saved tab',
            tabBarIcon: ({ color, size, focused }) => <TabBarIcon color={color} name={focused ? 'bookmark' : 'bookmark-outline'} size={size} />,
          }}
        />
        <Tabs.Screen
          name="you"
          options={{
            title: 'You',
            tabBarAccessibilityLabel: 'You tab',
            tabBarIcon: ({ color, size, focused }) => <TabBarIcon color={color} name={focused ? 'person' : 'person-outline'} size={size} />,
          }}
        />
      </Tabs>
    </TabBlurTargetContext.Provider>
  );
}

function createStyles({ colors, shadows, overlays }: AppTheme) {
return StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: spacing.md,
    right: spacing.md,
    height: 72,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.xs,
    paddingHorizontal: spacing.sm,
    backgroundColor: overlays.floating.backgroundColor,
    borderColor: overlays.floating.borderColor,
    borderWidth: overlays.floating.borderWidth,
    borderRadius: radii.xl,
    overflow: 'hidden',
    ...shadows.overlay,
  },
  darkTabBar: { backgroundColor: colors.surface, borderColor: 'rgba(165, 181, 178, 0.22)' },
  tab: {
    flex: 1,
    minHeight: touchTarget.min,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    borderRadius: radii.lg,
  },
  tabPressed: { opacity: 0.82, transform: [{ scale: 0.97 }] },
  activeTab: {
    backgroundColor: colors.lagoon800,
  },
  activeTabLabel: {
    color: colors.onPrimary,
  },
  tabLabel: {
    color: colors.textSecondary,
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
  },
});
}
