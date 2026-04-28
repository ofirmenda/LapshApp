import React, { useCallback } from 'react';
import { Image, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScreenContainer } from '../components/ScreenContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncStates';
import { useCollection } from '../hooks/useCollection';
import { placeService } from '../services';
import { Place } from '../types/models';
import { BOTTOM_BAR_HEIGHT, colors, radii, shadows, spacing, typography } from '../theme';

export function PlacesScreen() {
  const insets = useSafeAreaInsets();
  const subscribe = useCallback(
    (cb: (rows: (Place & { id: string })[]) => void, onError?: (err: Error) => void) =>
      placeService.subscribe(cb, onError),
    [],
  );
  const { data, loading, error } = useCollection<Place & { id: string }>(subscribe);

  return (
    <View style={{ flex: 1 }}>
      <ScreenContainer>
        <View style={styles.header}>
          <Text style={styles.title}>מקומות שהיינו בהם</Text>
          <Text style={styles.subtitle}>
            ספר הזכרונות הקטן והנעים שלנו של מקומות בילוי אהובים, פנינים נסתרות וזכרונות משותפים.
          </Text>
        </View>

        {loading ? <LoadingState /> : null}
        {error ? <ErrorState message={error.message} /> : null}
        {!loading && !error && data && data.length === 0 ? (
          <EmptyState
            title="אין עדיין מקומות"
            hint="לחץ על + כדי להוסיף את הראשון."
            icon="place"
          />
        ) : null}

        {data?.map((p) => <PlaceCard key={p.id} place={p} />)}
      </ScreenContainer>

      <Pressable
        style={[styles.fab, { bottom: BOTTOM_BAR_HEIGHT + insets.bottom + 16 }]}
        onPress={() => {
          // Hook this up to a "create place" form when ready.
        }}
      >
        <LinearGradient
          colors={[colors.primaryFixedDim, colors.tertiaryFixed]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.fabGradient}
        >
          <MaterialIcons name="add" size={32} color={colors.onPrimaryFixed} />
        </LinearGradient>
      </Pressable>
    </View>
  );
}

function StarRow({ value }: { value: number }) {
  return (
    <View style={{ flexDirection: 'row', gap: 2 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <MaterialIcons
          key={i}
          name="star"
          size={18}
          color={i < value ? colors.inversePrimary : colors.outlineVariant}
        />
      ))}
    </View>
  );
}

function tagLabel(tag: string): { label: string; love: boolean } {
  switch (tag) {
    case 'would_go_again':
      return { label: 'הייתי חוזרת', love: true };
    case 'never_again':
      return { label: 'אף פעם לא שוב', love: false };
    case 'favorite':
      return { label: 'מועדף', love: true };
    default:
      return { label: tag, love: false };
  }
}

function PlaceCard({ place }: { place: Place & { id: string } }) {
  const primaryTag = place.tags[0];
  const tag = primaryTag ? tagLabel(primaryTag) : null;

  return (
    <View style={styles.card}>
      {place.imageUrl ? (
        <View style={styles.imageWrap}>
          <Image source={{ uri: place.imageUrl }} style={styles.image} />
          {tag ? (
            <View
              style={[
                styles.badge,
                { backgroundColor: tag.love ? 'rgba(232,206,193,0.9)' : 'rgba(231,225,222,0.9)' },
              ]}
            >
              <MaterialIcons
                name={tag.love ? 'favorite' : 'check-circle'}
                size={14}
                color={tag.love ? colors.onTertiaryContainer : colors.onSurfaceVariant}
              />
              <Text
                style={[
                  styles.badgeText,
                  { color: tag.love ? colors.onTertiaryContainer : colors.onSurfaceVariant },
                ]}
              >
                {tag.label}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      <View style={styles.headerRow}>
        <Text style={styles.placeName}>{place.name}</Text>
        <StarRow value={place.rating} />
      </View>

      <Pressable
        onPress={() => {
          if (place.googleMapsUrl) Linking.openURL(place.googleMapsUrl);
        }}
        style={styles.locationRow}
      >
        <MaterialIcons name="place" size={16} color={colors.tertiary} />
        <Text style={[styles.locationText, place.googleMapsUrl && styles.locationLink]}>
          {place.locationName}
        </Text>
      </Pressable>

      {place.comment ? <Text style={styles.description}>{place.comment}</Text> : null}

      {place.tags.length > 1 ? (
        <View style={styles.tagRow}>
          {place.tags.slice(1).map((t) => (
            <View key={t} style={styles.tagChip}>
              <Text style={styles.tagText}>{tagLabel(t).label}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {place.visitedBy.length > 0 ? (
        <View style={styles.footer}>
          <MaterialIcons name="group" size={16} color={colors.onSurfaceVariant} />
          <Text style={styles.visitedOn}>
            {place.visitedBy.length === 1
              ? 'ביקר אחד מאיתנו'
              : `ביקרו ${place.visitedBy.length} מאיתנו`}
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 8 },
  title: { ...typography.displayAccent, color: colors.onSurface },
  subtitle: { ...typography.bodyMd, color: colors.onSurfaceVariant, marginTop: spacing.stackSm },

  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii['2xl'],
    padding: spacing.gutterCard,
    gap: spacing.stackMd,
    ...shadows.ambientPrimary,
  },
  imageWrap: { borderRadius: radii.xl, overflow: 'hidden', height: 220, position: 'relative' },
  image: { width: '100%', height: '100%' },
  badge: {
    position: 'absolute',
    top: 12,
    right: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: radii.full,
  },
  badgeText: { ...typography.labelSm, textTransform: 'uppercase' },

  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12 },
  placeName: { ...typography.headlineMd, color: colors.onSurface, fontWeight: '700', flex: 1 },

  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationText: { ...typography.bodyMd, color: colors.onSurfaceVariant },
  locationLink: { color: colors.primary, textDecorationLine: 'underline' },

  description: { ...typography.bodyMd, color: colors.onSurfaceVariant },

  tagRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tagChip: {
    backgroundColor: colors.surfaceContainerLow,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  tagText: { ...typography.labelSm, color: colors.onSurfaceVariant },

  footer: {
    paddingTop: 12,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(231,225,222,0.5)',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  visitedOn: { ...typography.labelSm, color: colors.onSurfaceVariant, textTransform: 'uppercase' },

  fab: {
    position: 'absolute',
    left: spacing.marginPage,
    width: 64,
    height: 64,
    borderRadius: 32,
    overflow: 'hidden',
    ...shadows.fab,
  },
  fabGradient: { flex: 1, alignItems: 'center', justifyContent: 'center' },
});
