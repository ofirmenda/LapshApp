import React, { useCallback, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { Avatar } from '../components/Avatar';
import { ScreenContainer } from '../components/ScreenContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncStates';
import { useCollection } from '../hooks/useCollection';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services';
import { seedProfiles } from '../seed/seedData';
import { Profile, ProfileAddress } from '../types/models';
import { colors, radii, shadows, spacing, typography } from '../theme';

export function MembersScreen() {
  const { firebaseUser } = useAuth();
  const subscribe = useCallback(
    (cb: (rows: (Profile & { id: string })[]) => void, onError?: (err: Error) => void) =>
      profileService.subscribe(cb, onError),
    [],
  );
  const { data, loading, error } = useCollection<Profile & { id: string }>(subscribe);
  const [seeding, setSeeding] = useState(false);

  // Mirror of ClaimProfileScreen's admin sync. Lives here too so a friend who
  // already claimed (and therefore can't see ClaimProfileScreen) can still
  // back-fill missing avatars after a partial earlier seed.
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
    <ScreenContainer>
      <View style={styles.headerArea}>
        <Text style={styles.headerTitle}>חברות הלפשה</Text>
        <Text style={styles.headerSubtitle}>אנשים שאני אוהב לחלוק איתם רגעים.</Text>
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

      {data?.map((m, i) => <MemberCard key={m.id} member={m} doodleSeed={i} />)}

      <Pressable onPress={onSeed} disabled={seeding} style={styles.adminLink}>
        {seeding ? (
          <ActivityIndicator color={colors.onSurfaceVariant} size="small" />
        ) : (
          <Text style={styles.adminText}>סנכרן חברות (אדמין)</Text>
        )}
      </Pressable>
    </ScreenContainer>
  );
}

function MemberCard({ member, doodleSeed }: { member: Profile & { id: string }; doodleSeed: number }) {
  // Alternate decorative glyph + tilt per card so cards feel scrapbook-y rather than identical.
  const doodle = doodleSeed % 2 === 0 ? '✦' : '✧';
  const doodleColor = doodleSeed % 2 === 0 ? colors.tertiaryFixedDim : colors.secondaryFixedDim;

  return (
    <View style={styles.card}>
      <Text style={[styles.cardDoodle, { color: doodleColor }]}>{doodle}</Text>

      <View style={styles.identityRow}>
        <View style={styles.avatarWrap}>
          <Avatar
            uri={member.avatarUrl}
            name={member.name}
            size={80}
            borderColor={colors.surface}
            borderWidth={4}
          />
          <View style={styles.heartBadge}>
            <MaterialIcons name="favorite" size={14} color={colors.primary} />
          </View>
        </View>
        <View style={styles.identityText}>
          <Text style={styles.name}>{member.name}</Text>
          {member.motto ? <Text style={styles.motto}>{`"${member.motto}"`}</Text> : null}
        </View>
      </View>

      <View style={styles.bento}>
        {member.addresses.map((addr, idx) => (
          <AddressTile key={idx} addr={addr} accentGlow={idx === 0} />
        ))}

        {member.birthday ? (
          <View style={styles.bentoTile}>
            <MaterialIcons name="cake" size={20} color={colors.secondary} style={styles.bentoIcon} />
            <View style={styles.bentoBody}>
              <Text style={styles.tileLabel}>יום הולדת</Text>
              <Text style={styles.tileValue}>{member.birthday}</Text>
            </View>
          </View>
        ) : null}

        {member.favoriteCoffee ? (
          <View style={styles.bentoTile}>
            <MaterialIcons name="local-cafe" size={20} color={colors.tertiary} style={styles.bentoIcon} />
            <View style={styles.bentoBody}>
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
                style={[styles.hateChip, { transform: [{ skewX: tiltFor(i) }] }]}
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

// Cycles through subtle tilts so chips look hand-placed, mirroring the
// `skew-x-[-2deg|1deg|-1deg|2deg|-1.5deg]` rotation set in ui/members.html.
function tiltFor(i: number): `${number}deg` {
  const tilts = ['-2deg', '1deg', '-1deg', '2deg', '-1.5deg'] as const;
  return tilts[i % tilts.length];
}

// One building-access tile. The pink corner-glow flourish is reserved for the
// first address so additional addresses (e.g. אבא's place for friends with
// separated parents) read as siblings rather than a competing accent.
function AddressTile({ addr, accentGlow }: { addr: ProfileAddress; accentGlow: boolean }) {
  return (
    <View style={styles.bentoTile}>
      {accentGlow ? <View style={styles.bentoCornerGlow} /> : null}
      <MaterialIcons name="lock" size={20} color={colors.tertiary} style={styles.bentoIcon} />
      <View style={styles.bentoBody}>
        <Text style={styles.tileLabel}>{addr.label ?? 'גישה לבניין'}</Text>
        <Text style={styles.tileValue}>{addr.street}</Text>
        {addr.buildingCode ? (
          <View style={styles.codeChip}>
            <MaterialIcons name="vpn-key" size={14} color={colors.tertiary} />
            <Text style={styles.codeText}>{addr.buildingCode}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  headerArea: { paddingHorizontal: 8 },
  headerTitle: { ...typography.displayAccent, color: colors.primary },
  headerSubtitle: { ...typography.bodyMd, color: colors.onSurfaceVariant, marginTop: 8 },

  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii['2xl'], // HTML rounded-3xl = 24px
    padding: spacing.marginPage,
    borderWidth: 1,
    borderColor: colors.surfaceContainerHighest,
    gap: spacing.stackMd,
    position: 'relative',
    overflow: 'hidden',
    ...shadows.ambientPrimary,
  },
  cardDoodle: {
    position: 'absolute',
    top: 18,
    left: 18,
    fontSize: 18,
    opacity: 0.6,
    zIndex: 1,
  },

  identityRow: { flexDirection: 'row', gap: spacing.stackMd, alignItems: 'center' },
  avatarWrap: { position: 'relative' },
  heartBadge: {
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
  identityText: { flex: 1 },
  name: { ...typography.headlineLg, color: colors.onSurface },
  motto: {
    ...typography.bodyMd,
    color: colors.primary,
    fontStyle: 'italic',
    marginTop: 4,
    lineHeight: 22,
  },

  bento: { gap: spacing.gutterCard },
  bentoTile: {
    backgroundColor: colors.surfaceContainerLow,
    borderRadius: radii.xl, // HTML rounded-2xl = 16px
    padding: 16,
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
    position: 'relative',
    overflow: 'hidden',
  },
  // Soft pink corner-glow flourish (HTML uses a quarter-circle gradient overlay).
  bentoCornerGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 64,
    height: 64,
    backgroundColor: colors.primaryContainer,
    opacity: 0.18,
    borderBottomRightRadius: 64,
  },
  bentoIcon: { marginTop: 2 },
  bentoBody: { flex: 1 },
  tileLabel: {
    ...typography.labelSm,
    color: colors.onTertiaryContainer,
    textTransform: 'uppercase',
    marginBottom: 4,
    letterSpacing: 1.4,
  },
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
  codeText: { ...typography.bodyMd, color: colors.tertiary },

  hatesSection: {
    paddingTop: spacing.stackMd,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(231, 225, 222, 0.5)',
  },
  hatesHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12 },
  hatesTitle: {
    ...typography.labelSm,
    color: colors.onSurfaceVariant,
    textTransform: 'uppercase',
    letterSpacing: 1.4,
  },
  hatesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  hateChip: {
    backgroundColor: colors.surfaceContainer,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: radii.lg, // HTML rounded-xl = 12px
    borderWidth: 1,
    borderColor: 'rgba(213, 194, 194, 0.3)',
  },
  hateText: { ...typography.bodyMd, color: colors.onSurfaceVariant },

  notes: { ...typography.bodyMd, color: colors.onSurfaceVariant, fontStyle: 'italic' },

  adminLink: { alignItems: 'center', paddingVertical: 12 },
  adminText: { ...typography.labelSm, color: colors.tertiary, letterSpacing: 1.2 },
});
