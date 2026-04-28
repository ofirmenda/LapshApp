import React, { useCallback } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncStates';
import { useCollection } from '../hooks/useCollection';
import { profileService } from '../services';
import { Profile } from '../types/models';
import { colors, radii, shadows, spacing, typography } from '../theme';

export function MembersScreen() {
  const subscribe = useCallback(
    (cb: (rows: (Profile & { id: string })[]) => void, onError?: (err: Error) => void) =>
      profileService.subscribe(cb, onError),
    [],
  );
  const { data, loading, error } = useCollection<Profile & { id: string }>(subscribe);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>חברות הלפשה</Text>
        <Text style={styles.subtitle}>אנשים שאני אוהב לחלוק איתם רגעים.</Text>
      </View>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error.message} /> : null}
      {!loading && !error && data && data.length === 0 ? (
        <EmptyState
          title="אין עדיין פרופילים"
          hint="הוסף את החברים שלך מ‎Firestore או דרך מסך הניהול."
          icon="group"
        />
      ) : null}

      {data?.map((m) => <MemberCard key={m.id} member={m} />)}
    </ScreenContainer>
  );
}

function MemberCard({ member }: { member: Profile & { id: string } }) {
  return (
    <View style={styles.card}>
      <View style={styles.identity}>
        <View style={styles.avatarWrap}>
          {member.avatarUrl ? (
            <Image source={{ uri: member.avatarUrl }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatar, styles.avatarPlaceholder]}>
              <MaterialIcons name="person" size={36} color={colors.outline} />
            </View>
          )}
          <View style={styles.avatarBadge}>
            <MaterialIcons name="favorite" size={14} color={colors.primary} />
          </View>
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.name}>{member.name}</Text>
          {member.motto ? <Text style={styles.quote}>{`"${member.motto}"`}</Text> : null}
        </View>
      </View>

      <View style={styles.bento}>
        {member.address ? (
          <View style={styles.bentoTile}>
            <MaterialIcons name="lock" size={20} color={colors.tertiary} style={styles.bentoIcon} />
            <View style={{ flex: 1 }}>
              <Text style={styles.tileLabel}>גישה לבניין</Text>
              <Text style={styles.tileValue}>{member.address}</Text>
              {member.buildingCode ? (
                <View style={styles.codeChip}>
                  <MaterialIcons name="vpn-key" size={14} color={colors.tertiary} />
                  <Text style={styles.codeText}>{member.buildingCode}</Text>
                </View>
              ) : null}
            </View>
          </View>
        ) : null}

        {member.birthday ? (
          <View style={styles.bentoTile}>
            <MaterialIcons name="cake" size={20} color={colors.secondary} style={styles.bentoIcon} />
            <View>
              <Text style={styles.tileLabel}>יום הולדת</Text>
              <Text style={styles.tileValue}>{member.birthday}</Text>
            </View>
          </View>
        ) : null}

        {member.favoriteCoffee ? (
          <View style={styles.bentoTile}>
            <MaterialIcons name="local-cafe" size={20} color={colors.tertiary} style={styles.bentoIcon} />
            <View>
              <Text style={styles.tileLabel}>קפה אהוב</Text>
              <Text style={styles.tileValue}>{member.favoriteCoffee}</Text>
            </View>
          </View>
        ) : null}
      </View>

      {member.foodsDisliked.length > 0 ? (
        <View style={styles.hatesSection}>
          <View style={styles.hatesHeader}>
            <MaterialIcons name="sentiment-very-dissatisfied" size={16} color={colors.onSurfaceVariant} />
            <Text style={styles.hatesTitle}>מאכלים שאני שונאת</Text>
          </View>
          <View style={styles.hatesRow}>
            {member.foodsDisliked.map((h, i) => (
              <View
                key={`${h}-${i}`}
                style={[styles.hateChip, { transform: [{ skewX: i % 2 === 0 ? '-2deg' : '1deg' }] }]}
              >
                <Text style={styles.hateText}>{h}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {member.notes ? <Text style={styles.notes}>{member.notes}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 8 },
  title: { ...typography.displayAccent, color: colors.primary },
  subtitle: { ...typography.bodyMd, color: colors.onSurfaceVariant, marginTop: 8 },

  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii['3xl'],
    padding: spacing.marginPage,
    borderWidth: 1,
    borderColor: colors.surfaceContainerHighest,
    ...shadows.ambientPrimary,
    gap: spacing.stackMd,
  },
  identity: { flexDirection: 'row', gap: spacing.stackMd, alignItems: 'center' },
  avatarWrap: { position: 'relative' },
  avatar: { width: 80, height: 80, borderRadius: 40, borderWidth: 4, borderColor: colors.surface },
  avatarPlaceholder: { backgroundColor: colors.surfaceContainer, alignItems: 'center', justifyContent: 'center' },
  avatarBadge: {
    position: 'absolute',
    bottom: -4,
    left: -4,
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: colors.surfaceContainer,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.surfaceContainerLowest,
  },
  name: { ...typography.headlineLg, color: colors.onSurface },
  quote: { ...typography.bodyMd, color: colors.primary, fontStyle: 'italic', marginTop: 4 },

  bento: { gap: spacing.gutterCard },
  bentoTile: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.xl,
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  bentoIcon: { marginTop: 2 },
  tileLabel: { ...typography.labelSm, color: colors.onTertiaryContainer, textTransform: 'uppercase', marginBottom: 4 },
  tileValue: { ...typography.bodyMd, color: colors.onSurface },
  codeChip: {
    marginTop: 6,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(232, 206, 193, 0.4)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.md,
  },
  codeText: { ...typography.bodyMd, color: colors.tertiary, fontWeight: '600' },

  hatesSection: {
    paddingTop: spacing.stackMd,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(231, 225, 222, 0.5)',
  },
  hatesHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  hatesTitle: { ...typography.labelSm, color: colors.onSurfaceVariant, textTransform: 'uppercase' },
  hatesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  hateChip: {
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: 'rgba(213, 194, 194, 0.3)',
  },
  hateText: { ...typography.bodyMd, color: colors.onSurfaceVariant },

  notes: { ...typography.bodyMd, color: colors.onSurfaceVariant, fontStyle: 'italic' },
});
