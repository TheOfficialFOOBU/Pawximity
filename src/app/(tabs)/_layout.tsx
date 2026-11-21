import Ionicons from '@expo/vector-icons/Ionicons';
import { Tabs } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import type { ComponentProps } from 'react';
import { Pressable, StyleSheet, Text, View, type ColorValue } from 'react-native';

import { colors, fonts } from '@/shared/theme/tokens';

type IconName = ComponentProps<typeof Ionicons>['name'];

function TabBarIcon({ color, name, size }: { color: ColorValue; name: IconName; size: number }) {
  return <Ionicons accessible={false} importantForAccessibility="no" name={name} size={size} color={typeof color === 'string' ? color : colors.surface} />;
}

function FloatingTabBar({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View style={[styles.tabBar, { bottom: insets.bottom + 12 }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const { options } = descriptors[route.key];
        const label = typeof options.tabBarLabel === 'string'
          ? options.tabBarLabel
          : options.title ?? route.name;
        const color = focused ? colors.surface : 'rgba(250, 246, 240, 0.55)';
        const icon = options.tabBarIcon?.({ focused, color, size: focused ? 18 : 24 });

        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={options.tabBarAccessibilityLabel ?? label}
            accessibilityState={{ selected: focused }}
            onPress={() => navigateToTab(route.key)}
            style={focused ? styles.activeTab : styles.inactiveTab}
          >
            {icon}
            {focused && (
              <Text numberOfLines={1} style={styles.tabLabel}>{label}</Text>
            )}
          </Pressable>
        );
      })}
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        sceneStyle: { backgroundColor: colors.background },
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
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    left: 16,
    right: 16,
    height: 64,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    backgroundColor: colors.espresso,
    borderRadius: 32,
    elevation: 8,
    shadowColor: colors.espresso,
    shadowOpacity: 0.18,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
  },
  activeTab: {
    height: 44,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    backgroundColor: colors.primary,
    borderRadius: 22,
  },
  inactiveTab: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabLabel: {
    color: colors.surface,
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 18,
  },
});
