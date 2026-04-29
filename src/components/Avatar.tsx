import React from 'react';
import { Image, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { colors, fonts } from '../theme';

type Props = {
  uri?: string | null;
  name: string;
  size?: number;
  borderColor?: string;
  borderWidth?: number;
  style?: ViewStyle;
};

// Cycle through the soft palette so adjacent placeholder avatars feel distinct.
// Hashed by the name so a given person always gets the same colour.
const PALETTE = [
  { bg: colors.primaryFixed, fg: colors.onPrimaryFixed },
  { bg: colors.tertiaryFixed, fg: colors.onTertiaryFixed },
  { bg: colors.secondaryFixed, fg: colors.onSecondaryFixed },
  { bg: colors.primaryContainer, fg: colors.onPrimaryFixedVariant },
  { bg: colors.tertiaryContainer, fg: colors.onTertiaryContainer },
];

function colorFor(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

function initialsOf(name: string): string {
  const trimmed = name.trim();
  if (!trimmed) return '?';
  // Use the first character of the first "word". Hebrew names usually have a
  // single visible letter that reads well at small sizes.
  return Array.from(trimmed)[0]!;
}

export function Avatar({ uri, name, size = 48, borderColor, borderWidth = 0, style }: Props) {
  const containerStyle = {
    width: size,
    height: size,
    borderRadius: size / 2,
    borderColor,
    borderWidth: borderColor ? borderWidth : 0,
    overflow: 'hidden' as const,
  };

  if (uri) {
    return (
      <View style={[containerStyle, style]}>
        <Image source={{ uri }} style={styles.image} />
      </View>
    );
  }

  const palette = colorFor(name);
  return (
    <View style={[containerStyle, { backgroundColor: palette.bg, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Text
        style={{
          color: palette.fg,
          fontFamily: fonts.displayBold,
          fontSize: size * 0.5,
          lineHeight: size * 0.6,
        }}
      >
        {initialsOf(name)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: '100%' },
});
