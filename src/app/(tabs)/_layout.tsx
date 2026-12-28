import { Ionicons } from '@expo/vector-icons';
import type { BottomTabBarProps } from 'expo-router/build/layouts/Tabs';
import { Tabs } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, fonts, shadow } from '@/theme';

const TABS: Record<string, { label: string; icon: keyof typeof Ionicons.glyphMap; active: keyof typeof Ionicons.glyphMap }> = {
  index: { label: '今日', icon: 'today-outline', active: 'today' },
  shelf: { label: '货架', icon: 'basket-outline', active: 'basket' },
  ledger: { label: '账本', icon: 'wallet-outline', active: 'wallet' },
  water: { label: '喝水', icon: 'water-outline', active: 'water' },
};

function FloatingTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View pointerEvents="box-none" style={[styles.outer, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={[styles.bar, shadow.float]}>
        {state.routes.map((route, index) => {
          const meta = TABS[route.name] ?? TABS.index;
          const focused = state.index === index;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={meta.label}
              accessibilityState={{ selected: focused }}
              onPress={() => {
                const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                if (!focused && !event.defaultPrevented) navigateToTab(route.key);
              }}
              style={({ pressed }) => [styles.item, focused && styles.itemActive, pressed && { transform: [{ scale: 0.94 }] }]}
            >
              <Ionicons name={focused ? meta.active : meta.icon} size={22} color={focused ? '#FFB24F' : '#8D8DA6'} />
              <Text style={[styles.label, focused && styles.labelActive]}>{meta.label}</Text>
              {focused ? <View style={styles.dot} /> : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs tabBar={(props) => <FloatingTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.bg } }}>
      <Tabs.Screen name="index" options={{ title: '今日' }} />
      <Tabs.Screen name="shelf" options={{ title: '货架' }} />
      <Tabs.Screen name="ledger" options={{ title: '账本' }} />
      <Tabs.Screen name="water" options={{ title: '喝水' }} />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  outer: { position: 'absolute', left: 0, right: 0, bottom: 0, alignItems: 'center', paddingHorizontal: 16, zIndex: 20 },
  bar: { width: '100%', maxWidth: 448, height: 68, borderRadius: 26, backgroundColor: '#17171C', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, gap: 4, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)' },
  item: { flex: 1, height: 54, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 2 },
  itemActive: { backgroundColor: '#2B2B33' },
  label: { fontFamily: fonts.medium, fontSize: 11, color: '#9A9AB0', fontWeight: '600' },
  labelActive: { color: colors.white, fontWeight: '800' },
  dot: { position: 'absolute', bottom: 3, width: 4, height: 4, borderRadius: 2, backgroundColor: '#FFB24F' },
});




