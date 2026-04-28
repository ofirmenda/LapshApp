import React, { useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { ScreenContainer } from '../components/ScreenContainer';
import { EmptyState, ErrorState, LoadingState } from '../components/AsyncStates';
import { useCollection } from '../hooks/useCollection';
import { predictionService } from '../services';
import { Prediction, PredictionAnswer, PredictionGoal, PredictionQuestion } from '../types/models';
import { colors, radii, shadows, spacing, typography } from '../theme';

export function PredictionsScreen() {
  const subscribe = useCallback(
    (cb: (rows: (Prediction & { id: string })[]) => void, onError?: (err: Error) => void) =>
      predictionService.subscribe(cb, onError),
    [],
  );
  const { data, loading, error } = useCollection<Prediction & { id: string }>(subscribe);

  return (
    <ScreenContainer>
      <View style={styles.header}>
        <Text style={styles.sparkleTopRight}>✦</Text>
        <Text style={styles.sparkleTopLeft}>✧</Text>
        <Text style={styles.title}>לוטו תחזיות</Text>
        <Text style={styles.subtitle}>הצביעו וחזו את העתיד יחד.</Text>
      </View>

      <Pressable>
        <LinearGradient
          colors={['#ffe8e8', '#f8ddd0']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.addOuter}
        >
          <View style={styles.addInner}>
            <MaterialIcons name="add-circle" size={28} color={colors.primary} />
            <Text style={styles.addLabel}>הוספת תחזית</Text>
          </View>
        </LinearGradient>
      </Pressable>

      {loading ? <LoadingState /> : null}
      {error ? <ErrorState message={error.message} /> : null}
      {!loading && !error && data && data.length === 0 ? (
        <EmptyState
          title="אין עדיין כרטיס תחזית"
          hint="הרץ את סקריפט ה‎seed או צור אחד דרך הקונסולה."
          icon="auto-awesome"
        />
      ) : null}

      {data?.map((p) => <PredictionCard key={p.id} prediction={p} />)}
    </ScreenContainer>
  );
}

function PredictionCard({ prediction }: { prediction: Prediction & { id: string } }) {
  return (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={{ flex: 1 }}>
          <Text style={styles.questionTitle}>{prediction.title}</Text>
          <Text style={styles.yearLabel}>{prediction.year}</Text>
        </View>
        {prediction.isLocked ? (
          <View style={styles.lockedPill}>
            <MaterialIcons name="lock" size={14} color={colors.tertiary} />
            <Text style={styles.lockedText}>נעול</Text>
          </View>
        ) : null}
      </View>

      {prediction.questions.length > 0 ? (
        <View style={{ gap: spacing.stackMd }}>
          {prediction.questions.map((q, i) => (
            <Question key={`${prediction.id}-${i}`} question={q} />
          ))}
        </View>
      ) : null}

      {prediction.goals.length > 0 ? <GoalsSection goals={prediction.goals} /> : null}
    </View>
  );
}

function Question({ question }: { question: PredictionQuestion }) {
  // Tally answers and compute % per distinct answer string.
  const tally = useMemo(() => {
    const counts = new Map<string, PredictionAnswer[]>();
    for (const a of question.answers) {
      const list = counts.get(a.answer) ?? [];
      list.push(a);
      counts.set(a.answer, list);
    }
    const total = question.answers.length || 1;
    return Array.from(counts.entries())
      .map(([answer, list]) => ({ answer, count: list.length, pct: Math.round((list.length / total) * 100) }))
      .sort((a, b) => b.count - a.count);
  }, [question.answers]);

  return (
    <View style={{ gap: 8 }}>
      <Text style={styles.questionText}>{question.questionText}</Text>
      {tally.map((t, i) => (
        <View key={t.answer} style={styles.optionTrack}>
          <LinearGradient
            colors={i === 0 ? [colors.primaryFixed, colors.primaryContainer] : [colors.tertiaryFixed, colors.tertiaryContainer]}
            start={{ x: 1, y: 0 }}
            end={{ x: 0, y: 0 }}
            style={[styles.optionFill, { width: `${t.pct}%` }]}
          />
          <View style={styles.optionContent}>
            <Text style={styles.optionName}>{t.answer}</Text>
            <View style={styles.pctChip}>
              <Text style={styles.pctText}>{t.pct}%</Text>
            </View>
          </View>
        </View>
      ))}
    </View>
  );
}

function GoalsSection({ goals }: { goals: PredictionGoal[] }) {
  return (
    <View style={styles.goalsBlock}>
      <Text style={styles.goalsTitle}>יעדים אישיים</Text>
      {goals.map((g, i) => (
        <View key={`${g.userId}-${i}`} style={styles.goalRow}>
          <MaterialIcons
            name={g.completed ? 'check-circle' : 'radio-button-unchecked'}
            size={18}
            color={g.completed ? colors.primary : colors.outline}
          />
          <Text style={[styles.goalText, g.completed && styles.goalDone]}>{g.goalText}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { position: 'relative', paddingHorizontal: 8, paddingTop: 8 },
  sparkleTopRight: { position: 'absolute', top: -8, right: 4, fontSize: 28, color: colors.primaryFixedDim, transform: [{ rotate: '12deg' }] },
  sparkleTopLeft: { position: 'absolute', top: 8, left: 8, fontSize: 20, color: colors.tertiaryFixedDim, transform: [{ rotate: '-12deg' }] },
  title: { ...typography.displayAccent, fontSize: 44, lineHeight: 48, color: colors.onPrimaryFixed, fontWeight: '900' },
  subtitle: { ...typography.bodyLg, color: colors.onSurfaceVariant, marginTop: 4, opacity: 0.9 },

  addOuter: { borderRadius: radii['2xl'], padding: 2, ...shadows.card },
  addInner: {
    backgroundColor: 'rgba(255,255,255,0.4)',
    borderRadius: radii['2xl'] - 2,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  addLabel: { ...typography.headlineMd, color: colors.primary, fontWeight: '600' },

  card: {
    backgroundColor: colors.surfaceContainerLowest,
    borderRadius: radii['2xl'],
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(213,194,194,0.2)',
    gap: spacing.stackMd,
    ...shadows.card,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  questionTitle: { ...typography.headlineMd, color: colors.onPrimaryFixed, fontWeight: '900' },
  yearLabel: { ...typography.labelSm, color: colors.tertiary, marginTop: 2 },
  lockedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surfaceContainerLow,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radii.full,
  },
  lockedText: { ...typography.labelSm, color: colors.tertiary },

  questionText: { ...typography.bodyLg, color: colors.onSurface, fontWeight: '700' },

  optionTrack: {
    height: 44,
    borderRadius: radii.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(213,194,194,0.1)',
    overflow: 'hidden',
    position: 'relative',
  },
  optionFill: { position: 'absolute', top: 0, bottom: 0, right: 0 },
  optionContent: {
    ...StyleSheet.absoluteFillObject,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
  },
  optionName: { ...typography.bodyMd, color: colors.onPrimaryFixed, fontWeight: '600' },
  pctChip: {
    backgroundColor: 'rgba(255,255,255,0.5)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radii.md,
  },
  pctText: { ...typography.labelSm, color: colors.onPrimaryFixedVariant },

  goalsBlock: {
    paddingTop: spacing.stackMd,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'rgba(231,225,222,0.6)',
    gap: 8,
  },
  goalsTitle: { ...typography.labelSm, color: colors.onSurfaceVariant, textTransform: 'uppercase', marginBottom: 4 },
  goalRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  goalText: { ...typography.bodyMd, color: colors.onSurface, flex: 1 },
  goalDone: { color: colors.onSurfaceVariant, textDecorationLine: 'line-through' },
});
