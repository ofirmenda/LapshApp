import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, shadows } from '../theme';

const ICONS: Record<string, keyof typeof MaterialIcons.glyphMap | 'crystal'> = {
  Members: 'group',
  Places: 'favorite',
  Memories: 'auto-stories',
  Predictions: 'crystal',
};

export function BottomTabBar({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.bar, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      {state.routes.map((route, index) => {
        const focused = state.index === index;
        const icon = ICONS[route.name];
        const onPress = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) navigation.navigate(route.name);
        };
        return (
          <Pressable key={route.key} onPress={onPress} style={styles.tab}>
            <View style={[styles.iconWrap, focused && styles.iconWrapActive]}>
              {icon === 'crystal' ? (
                <Text style={[styles.crystal, focused && styles.crystalActive]}>🔮</Text>
              ) : (
                <MaterialIcons
                  name={icon}
                  size={24}
                  color={focused ? colors.rose500 : colors.zinc400}
                />
              )}
              {focused ? <Text style={styles.sparkle}>✦</Text> : null}
            </View>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 12,
    backgroundColor: 'rgba(255,255,255,0.92)',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,228,230,0.5)',
    ...shadows.bottomBar,
  },
  tab: { padding: 4 },
  iconWrap: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconWrapActive: { backgroundColor: colors.rose50 },
  crystal: { fontSize: 22 },
  crystalActive: { fontSize: 24 },
  sparkle: {
    position: 'absolute',
    top: -2,
    left: -2,
    fontSize: 10,
    color: colors.rose500,
  },
});
