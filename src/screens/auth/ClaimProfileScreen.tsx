import React, { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Avatar } from '../../components/Avatar';
import { ErrorState, LoadingState } from '../../components/AsyncStates';
import { useCollection } from '../../hooks/useCollection';
import { useAuth } from '../../context/AuthContext';
import { profileService } from '../../services';
import { seedProfiles } from '../../seed/seedData';
import { Profile } from '../../types/models';
import { colors, radii, shadows, spacing, typography } from '../../theme';

export function ClaimProfileScreen() {
  const insets = useSafeAreaInsets();
  const { firebaseUser, logout } = useAuth();
  const subscribe = useCallback(
    (cb: (rows: (Profile & { id: string })[]) => void, onError?: (err: Error) => void) =>
      profileService.subscribe(cb, onError),
    [],
  );
  const { data, loading, error } = useCollection<Profile & { id: string }>(subscribe);

  const available = useMemo(() => (data ?? []).filter((p) => !p.claimedByUid), [data]);

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [claiming, setClaiming] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const onConfirm = async () => {
    if (!selectedId || !firebaseUser) return;
    setClaiming(true);
    try {
      await profileService.claim(selectedId, firebaseUser.uid);
      // The realtime listener in AuthContext will detect the new claim and
      // flip status to 'signedIn'; no manual navigation needed.
    } catch (e: any) {
      Alert.alert('שגיאה', e?.message ?? 'לא הצלחנו לשמור את הבחירה. נסי שוב.');
      setClaiming(false);
    }
  };

  // Temporary admin shortcut: pushes the FRIENDS array from seedData.ts into
  // Firestore. Idempotent — creates new profiles + back-fills missing avatars
  // for partial earlier runs. Remove this button once all friends are seeded.
  const onSeed = async () => {
    if (!firebaseUser) return;
    setSeeding(true);
    try {
      const { created, avatarsRefreshed } = await seedProfiles(firebaseUser.uid);
      const parts: string[] = [];
      if (created > 0) parts.push(`נוספו ${created} חברות`);
      if (avatarsRefreshed > 0) parts.push(`עודכנו ${avatarsRefreshed} תמונות`);
      Alert.alert('הסתיים', parts.length > 0 ? parts.join(' ו') + '.' : 'אין מה לסנכרן.');
    } catch (e: any) {
      Alert.alert('שגיאה בסנכרון', e?.message ?? 'נסי שוב.');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 32, paddingBottom: insets.bottom + 24 }]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>מי את?</Text>
          <Text style={styles.subtitle}>
            בחרי את הפרופיל שלך מתוך חברות הלאפשה — האווטר ושאר הפרטים יסתנכרנו אוטומטית.
          </Text>
        </View>

        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error.message} /> : null}

        {!loading && !error && available.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>אין פרופילים פנויים</Text>
            <Text style={styles.emptyHint}>
              {(data?.length ?? 0) === 0
                ? 'עדיין לא נוספו חברות לאפשה. נסי לסנכרן.'
                : 'כל הפרופילים כבר אומצו. אם זו טעות, פני למנהל.'}
            </Text>
          </View>
        ) : null}

        {available.map((p) => {
          const isSelected = p.id === selectedId;
          return (
            <Pressable
              key={p.id}
              onPress={() => setSelectedId(p.id)}
              style={[styles.profileCard, isSelected && styles.profileCardSelected]}
            >
              <Avatar
                uri={p.avatarUrl}
                name={p.name}
                size={64}
                borderColor={colors.surface}
                borderWidth={3}
              />
              <View style={styles.profileBody}>
                <Text style={styles.profileName}>{p.name}</Text>
                {p.motto ? <Text style={styles.profileMotto}>{`"${p.motto}"`}</Text> : null}
              </View>
              <View style={[styles.radio, isSelected && styles.radioSelected]}>
                {isSelected ? <View style={styles.radioDot} /> : null}
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable
          onPress={onConfirm}
          disabled={!selectedId || claiming}
          style={[styles.cta, (!selectedId || claiming) && styles.ctaDisabled]}
        >
          {claiming ? (
            <ActivityIndicator color={colors.onPrimary} />
          ) : (
            <Text style={styles.ctaText}>זאת אני</Text>
          )}
        </Pressable>
        <Pressable onPress={onSeed} disabled={seeding} style={styles.adminLink}>
          {seeding ? (
            <ActivityIndicator color={colors.onSurfaceVariant} size="small" />
          ) : (
            <Text style={styles.adminText}>סנכרן חברות (אדמין)</Text>
          )}
        </Pressable>
        <Pressable onPress={() => logout()} style={styles.logoutLink}>
          <Text style={styles.logoutText}>התחברתי בטעות — צאי חזרה</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background, paddingHorizontal: spacing.marginPage },
  scroll: { gap: spacing.stackMd, paddingBottom: spacing.stackLg },

  header: { paddingHorizontal: 8, alignItems: 'center', gap: 8, marginBottom: spacing.stackSm },
  title: { ...typography.displayAccent, color: colors.primary },
  subtitle: {
    ...typography.bodyMd,
    color: colors.onSurfaceVariant,
    textAlign: 'center',
    paddingHorizontal: 16,
  },

  emptyCard: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii['2xl'],
    padding: spacing.marginPage,
    gap: 8,
    ...shadows.card,
  },
  emptyTitle: { ...typography.headlineMd, color: colors.onSurface },
  emptyHint: { ...typography.bodyMd, color: colors.onSurfaceVariant },

  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.stackMd,
    padding: spacing.gutterCard,
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii['2xl'],
    borderWidth: 2,
    borderColor: 'transparent',
    ...shadows.card,
  },
  profileCardSelected: {
    borderColor: colors.primary,
    backgroundColor: colors.surfaceContainerLow,
  },
  profileBody: { flex: 1 },
  profileName: { ...typography.headlineMd, color: colors.onSurface },
  profileMotto: {
    ...typography.bodyMd,
    color: colors.primary,
    fontStyle: 'italic',
    marginTop: 2,
  },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: colors.outlineVariant,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: colors.primary },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: colors.primary },

  footer: { gap: 12, paddingTop: spacing.stackSm },
  cta: {
    backgroundColor: colors.primary,
    borderRadius: radii.full,
    paddingVertical: 16,
    alignItems: 'center',
    ...shadows.fab,
  },
  ctaDisabled: { opacity: 0.4 },
  ctaText: { ...typography.bodyLg, color: colors.onPrimary },
  adminLink: { alignItems: 'center', paddingVertical: 8 },
  adminText: { ...typography.labelSm, color: colors.tertiary, letterSpacing: 1.2 },
  logoutLink: { alignItems: 'center', paddingVertical: 8 },
  logoutText: { ...typography.bodyMd, color: colors.onSurfaceVariant },
});
