import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { colors, radii, spacing, typography } from '../theme';

export function LoadingState({ label = 'טוען...' }: { label?: string }) {
  return (
    <View style={styles.center}>
      <ActivityIndicator color={colors.primary} />
      <Text style={styles.loadingText}>{label}</Text>
    </View>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <View style={styles.center}>
      <MaterialIcons name="error-outline" size={32} color={colors.error} />
      <Text style={styles.errorText}>{message}</Text>
      {onRetry ? (
        <Pressable onPress={onRetry} style={styles.retryBtn}>
          <Text style={styles.retryText}>נסה שוב</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function EmptyState({
  title,
  hint,
  icon = 'inbox',
}: {
  title: string;
  hint?: string;
  icon?: keyof typeof MaterialIcons.glyphMap;
}) {
  return (
    <View style={styles.center}>
      <MaterialIcons name={icon} size={36} color={colors.outline} />
      <Text style={styles.emptyTitle}>{title}</Text>
      {hint ? <Text style={styles.emptyHint}>{hint}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  center: {
    paddingVertical: spacing.stackLg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.stackSm,
  },
  loadingText: { ...typography.bodyMd, color: colors.onSurfaceVariant },
  errorText: { ...typography.bodyMd, color: colors.error, textAlign: 'center' },
  retryBtn: {
    marginTop: 8,
    backgroundColor: colors.surfaceContainerLow,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.full,
  },
  retryText: { ...typography.bodyMd, color: colors.primary, fontWeight: '700' },
  emptyTitle: { ...typography.headlineMd, color: colors.onSurface, textAlign: 'center' },
  emptyHint: { ...typography.bodyMd, color: colors.onSurfaceVariant, textAlign: 'center' },
});
