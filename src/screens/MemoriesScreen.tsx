import React, { useCallback } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { ScreenContainer } from '../components/ScreenContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncStates';
import { useCollection } from '../hooks/useCollection';
import { memoryService } from '../services';
import { Memory } from '../types/models';
import { colors, radii, shadows, spacing, typography } from '../theme';

export function MemoriesScreen() {
  const subscribe = useCallback(
    (cb: (rows: (Memory & { id: string })[]) => void, onError?: (err: Error) => void) =>
      memoryService.subscribe(cb, onError),
    [],
  );
  const { data, loading, error } = useCollection<Memory & { id: string }>(subscribe);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.title}>האלבום שלנו</Text>
        <Text style={styles.subtitle}>רגעים קטנים, שמורים לנצח.</Text>
      </View>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error.message} /> : null}
      {!loading && !error && data && data.length === 0 ? (
        <EmptyState
          title="אין עדיין זכרונות"
          hint="הוסף את הראשון מהטופס בקרוב."
          icon="auto-stories"
        />
      ) : null}

      {data && data.length > 0 ? (
        <View style={styles.timeline}>
          <View style={styles.timelineRail} />
          {data.map((m) => (
            <View key={m.id} style={styles.timelineRow}>
              <View style={styles.dot}>
                <MaterialIcons name="favorite" size={18} color={colors.primary} />
              </View>
              <View style={{ flex: 1 }}>
                <MemoryCard memory={m} />
              </View>
            </View>
          ))}
        </View>
      ) : null}
    </ScreenContainer>
  );
}

function MemoryCard({ memory }: { memory: Memory & { id: string } }) {
  return (
    <View style={styles.cardLight}>
      <View style={styles.dateBadge}>
        <MaterialIcons name="calendar-today" size={14} color={colors.onSecondaryContainer} />
        <Text style={styles.dateBadgeText}>{memory.date}</Text>
      </View>
      <Text style={styles.cardTitle}>{memory.title}</Text>
      {memory.description ? <Text style={styles.cardBody}>{memory.description}</Text> : null}
      <Collage urls={memory.imageUrls} />
      {memory.attendees.length > 0 ? (
        <View style={styles.attendeeRow}>
          <MaterialIcons name="group" size={16} color={colors.onSurfaceVariant} />
          <Text style={styles.attendeeText}>{memory.attendees.length} משתתפים</Text>
        </View>
      ) : null}
    </View>
  );
}

function Collage({ urls }: { urls: string[] }) {
  if (!urls || urls.length === 0) return null;
  if (urls.length === 1) {
    return <Image source={{ uri: urls[0] }} style={styles.singlePhoto} />;
  }
  const [hero, ...rest] = urls;
  const top = rest[0];
  const bottom = rest[1] ?? rest[0];
  return (
    <View style={styles.collage}>
      <Image source={{ uri: hero }} style={styles.collageHero} />
      <View style={styles.collageColumn}>
        <Image source={{ uri: top }} style={styles.collageThumb} />
        <Image source={{ uri: bottom }} style={styles.collageThumb} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { alignItems: 'center' },
  title: { ...typography.headlineLg, color: colors.primary, fontWeight: '700' },
  subtitle: { ...typography.bodyMd, color: colors.tertiary, marginTop: 4 },

  timeline: { position: 'relative', gap: 32 },
  timelineRail: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 19,
    width: 2,
    backgroundColor: 'rgba(127,83,83,0.18)',
  },
  timelineRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  dot: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surfaceContainerLowest,
    borderWidth: 1,
    borderColor: 'rgba(127,83,83,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.card,
    shadowOpacity: 0.08,
  },

  cardLight: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii['2xl'],
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(231,225,222,0.4)',
    gap: spacing.stackSm,
    ...shadows.ambientPrimary,
  },
  dateBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(232,223,245,0.5)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  dateBadgeText: { ...typography.labelSm, color: colors.onSecondaryContainer, textTransform: 'uppercase' },
  cardTitle: { ...typography.headlineMd, color: colors.onSurface },
  cardBody: { ...typography.bodyMd, color: colors.onSurfaceVariant },

  collage: { flexDirection: 'row', gap: 8, height: 192 },
  collageHero: { flex: 1, borderRadius: radii.lg },
  collageColumn: { flex: 1, gap: 8 },
  collageThumb: { flex: 1, borderRadius: radii.lg },
  singlePhoto: { width: '100%', height: 220, borderRadius: radii.lg },

  attendeeRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 4 },
  attendeeText: { ...typography.labelSm, color: colors.onSurfaceVariant, textTransform: 'uppercase' },
});
