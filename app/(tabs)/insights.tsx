import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useMoodStore } from '../../src/stores/moodStore';
import { useStreakStore } from '../../src/stores/streakStore';
import { useUserStore } from '../../src/stores/userStore';
import { StreakBadge } from '../../src/components/StreakBadge';
import { Colors, Typography, Spacing, BorderRadius } from '../../src/theme';

const theme = { colors: Colors, typography: Typography, spacing: Spacing, borderRadius: BorderRadius };

function getMoodEmoji(score: number): string {
  if (score >= 4.5) return '😄';
  if (score >= 3.5) return '🙂';
  if (score >= 2.5) return '😐';
  if (score >= 1.5) return '😔';
  return '😢';
}

function getTagFrequency(entries: any[]): { tag: string; count: number }[] {
  const map: Record<string, number> = {};
  entries.flatMap(e => e.tags ?? []).forEach(t => { map[t] = (map[t] ?? 0) + 1; });
  return Object.entries(map).sort((a, b) => b[1] - a[1]).map(([tag, count]) => ({ tag, count }));
}

function getBestDay(entries: any[]): string {
  const dayMap: Record<string, number[]> = {};
  entries.forEach(e => {
    const day = new Date(e.created_at).toLocaleDateString('en-US', { weekday: 'long' });
    dayMap[day] = [...(dayMap[day] ?? []), e.mood];
  });
  let best = '', bestAvg = 0;
  Object.entries(dayMap).forEach(([day, moods]) => {
    const avg = moods.reduce((a, b) => a + b,0) / moods.length;
    if (avg > bestAvg) { bestAvg = avg; best = day; }
  });
  return best;
}

export default function InsightsScreen() {
  const { entries, weeklyInsight, getAverageMood, getMoodTrend } = useMoodStore();
  const { current: streak, longest } = useStreakStore();
  const { user } = useUserStore();

  const last7 = entries.slice(0, 7);
  const avgMood = getAverageMood();
  const trend = getMoodTrend();
  const tagFreq = getTagFrequency(last7);
  const bestDay = getBestDay(last7);

  const trendText = trend === 'up' ? '↑ Trending up' : trend === 'down' ? '↓ Trending down' : '→ Stable';
  const trendColor = trend === 'up' ? '#10B981' : trend === 'down' ? '#EF4444' : '#FBBF24';

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Your Insights</Text>

      {/* Stats Row */}
      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>{getMoodEmoji(avgMood)}</Text>
          <Text style={styles.statValue}>{avgMood.toFixed(1)}</Text>
          <Text style={styles.statLabel}>Avg mood</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>🔥</Text>
          <Text style={styles.statValue}>{streak}</Text>
          <Text style={styles.statLabel}>Day streak</Text>
        </View>
        <View style={styles.statCard}>
          <Text style={styles.statEmoji}>📊</Text>
          <Text style={[styles.statValue, { color: trendColor }]}>{trendText.split(' ')[0]}</Text>
          <Text style={styles.statLabel}>{trendText.split(' ').slice(1).join(' ')}</Text>
        </View>
      </View>

      {/* 7-day bar chart */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Last 7 days</Text>
        <View style={styles.barChart}>
          {[...Array(7)].map((_, i) => {
            const entry = last7[6 - i];
            const mood = entry?.mood ?? 0;
            const day = entry ? new Date(entry.created_at).toLocaleDateString('en-US', { weekday: 'short' }) : '—';
            const COLOR = ['', '#EF4444', '#F97316', '#FBBF24', '#34D399', '#10B981'];
            return (
              <View key={i} style={styles.barCol}>
                <View style={styles.barWrapper}>
                  <View style={[styles.bar, { height: `${mood * 20}%`, backgroundColor: COLOR[mood] ?? '#E5E7EB' }]} />
                </View>
                <Text style={styles.barDay}>{day}</Text>
                <Text style={styles.barMood}>{mood > 0 ? mood : '–'}</Text>
              </View>
            );
          })}
        </View>
      </View>

      {/* Top mood influencers */}
      {tagFreq.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Top mood influencers</Text>
          {tagFreq.slice(0, 4).map(({ tag, count }) => (
            <View key={tag} style={styles.tagRow}>
              <Text style={styles.tagName}>{tag}</Text>
              <View style={styles.tagBarTrack}>
                <View style={[styles.tagBarFill, { width: `${(count / 7) * 100}%` }]} />
              </View>
              <Text style={styles.tagCount}>{count}×</Text>
            </View>
          ))}
        </View>
      )}

      {/* Best day */}
      {bestDay && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Patterns</Text>
          <View style={styles.patternCard}>
            <Text style={styles.patternEmoji}>📅</Text>
            <View>
              <Text style={styles.patternTitle}>Best day: {bestDay}</Text>
              <Text style={styles.patternSub}>Your mood averages highest on {bestDay}s</Text>
            </View>
          </View>
        </View>
      )}

      {/* AI Insight */}
      {weeklyInsight && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>AI Analysis</Text>
          <View style={styles.insightCard}>
            <Text style={styles.insightText}>{weeklyInsight}</Text>
          </View>
        </View>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerTxt}>
          Based on {last7.length} check-in{last7.length !== 1 ? 's' : ''} this week.
          {last7.length < 4 ? ' Check in daily for more accurate patterns.' : ''}
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.colors.background },
  content: { padding: 20, paddingBottom: 40 },
  header: { fontSize: 26, fontWeight: '700', color: theme.colors.text, marginBottom: 20 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 24 },
  statCard: { flex: 1, backgroundColor: theme.colors.surface, borderRadius: 16, padding: 16, alignItems: 'center', gap: 4 },
  statEmoji: { fontSize: 24 },
  statValue: { fontSize: 22, fontWeight: '700', color: theme.colors.text },
  statLabel: { fontSize: 12, color: theme.colors.textSecondary },
  section: { marginBottom: 24 },
  sectionTitle: { fontSize: 16, fontWeight: '600', color: theme.colors.text, marginBottom: 12 },
  barChart: { flexDirection: 'row', gap: 8, height: 140, alignItems: 'flex-end' },
  barCol: { flex: 1, alignItems: 'center', gap: 4 },
  barWrapper: { flex: 1, width: '100%', justifyContent: 'flex-end' },
  bar: { width: '100%', borderRadius: 6, minHeight: 4 },
  barDay: { fontSize: 10, color: theme.colors.textSecondary },
  barMood: { fontSize: 11, fontWeight: '600', color: theme.colors.text },
  tagRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 8 },
  tagName: { width: 100, fontSize: 14, color: theme.colors.text, textTransform: 'capitalize' },
  tagBarTrack: { flex: 1, height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, overflow: 'hidden' },
  tagBarFill: { height: '100%', backgroundColor: theme.colors.primary, borderRadius: 4 },
  tagCount: { width: 24, fontSize: 13, color: theme.colors.textSecondary },
  patternCard: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: theme.colors.surface, padding: 16, borderRadius: 16 },
  patternEmoji: { fontSize: 28 },
  patternTitle: { fontSize: 15, fontWeight: '600', color: theme.colors.text },
  patternSub: { fontSize: 13, color: theme.colors.textSecondary },
  insightCard: { backgroundColor: '#EEF2FF', borderRadius: 16, padding: 16, borderLeftWidth: 4, borderLeftColor: theme.colors.primary },
  insightText: { fontSize: 15, color: '#1A1A2E', lineHeight: 23 },
  footer: { paddingTop: 8 },
  footerTxt: { fontSize: 13, color: theme.colors.textSecondary, textAlign: 'center' },
});
