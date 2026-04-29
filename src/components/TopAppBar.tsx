import React from 'react';
import { Image, Pressable, StyleSheet, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from './Avatar';
import { useAuth } from '../context/AuthContext';
import { colors, logoUrl, shadows } from '../theme';

export function TopAppBar() {
  const insets = useSafeAreaInsets();
  const { myProfile } = useAuth();

  return (
    <View style={[styles.bar, { paddingTop: insets.top + 8 }]}>
      <Pressable hitSlop={8} style={styles.iconButton}>
        <MaterialIcons name="auto-awesome" size={24} color={colors.rose400} />
      </Pressable>
      <Image source={{ uri: logoUrl }} style={styles.logo} />
      <Pressable hitSlop={8}>
        <Avatar
          uri={myProfile?.avatarUrl}
          name={myProfile?.name ?? '?'}
          size={40}
          borderColor={colors.surfaceContainerHighest}
          borderWidth={2}
        />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    zIndex: 50,
    paddingHorizontal: 24,
    paddingBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 197, 197, 0.18)',
    ...shadows.bottomBar,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.18,
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  logo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    resizeMode: 'cover',
  },
});
