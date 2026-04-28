import React, { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TopAppBar } from './TopAppBar';
import { BOTTOM_BAR_HEIGHT, colors, spacing } from '../theme';

type Props = {
  children: ReactNode;
  contentStyle?: object;
};

export function ScreenContainer({ children, contentStyle }: Props) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.root}>
      <TopAppBar />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + 72,
            paddingBottom: BOTTOM_BAR_HEIGHT + insets.bottom + 24,
          },
          contentStyle,
        ]}
        showsVerticalScrollIndicator={false}
      >
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  scroll: { flex: 1 },
  content: {
    paddingHorizontal: spacing.marginPage,
    gap: spacing.stackLg,
  },
});
