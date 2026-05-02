import React, { useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LineChart } from 'react-native-chart-kit';
import { router } from 'expo-router';
import { useUserStore } from '@/src/stores/userStore';
import { useMoodStore } from '@/src/stores/moodStore';
import { Card } from '@/src/components/Card';
import { Button } from '@/src/components/Button';
import { Colors, Typography, Spacing } from '@/src/theme';

const screenWidth = Dimensions.get('window').width;

export default function HomeScreen() {
  const { user, signOut } = useUserStore();
  const { entries, fetchMoods, getTodayMood, getAverageMood, getMoodTrend, weeklyInsight } = useMoodStore();
  const todayMood = getTodayMood();
  const avgMood = getAverageMood();
  const trend = getMoodTrend();
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (user) fetchMoods(user.id);
  }, [user]);

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)');
  };

  const moodEmojiIcon = (mood: number): string => {
    const icons = ['', 'sad', 'warning', 'remove-circle', 'happy', 'star'];
    return icons[mood] || 'help-circle';
  };

  const moodEmojiColor = (mood: number): string => {
    const colors = ['', Colors.error, '#F97316', Colors.warning, '#34D399', Colors.success];
    return colors[mood] || Colors.textLight;
  };

  const trendIcon = trend === 'up' ? 'trending-up' : trend === 'down' ? 'trending-down' : 'swap-horizontal';
  const trendColor = trend === 'up' ? Colors.success : trend === 'down' ? Colors.error : Colors.warning;
  const trendLabel = trend === 'up' ? 'Improving' : trend === 'down' ? 'Needs attention' : 'Stable';

  const getGreeting = (): string => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getLast7Days = () => {
    const days: { day: string; mood: number }[] = [];
    const now = new Date();
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dayStr = d.toDateString();
      const entry = entries.find((e) => new Date(e.created_at).toDateString() === dayStr);
      days.push({
        day: d.toLocaleDateString('en', { weekday: 'short' }),
        mood: entry ? entry.mood : 0,
      });
    }
    return days;
  };

  const weekData = getLast7Days();
  const chartData = {
    labels: weekData.map((d) => d.day),
    datasets: [{
      data: weekData.map((d) => d.mood),
      color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
      strokeWidth: 2,
    }],
  };

  const chartConfig = {
    backgroundGradientFrom: Colors.surface,
    backgroundGradientTo: Colors.surface,
    color: (opacity = 1) => `rgba(108, 99, 255, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
    propsForDots: { r: '4', strokeWidth: '2', stroke: Colors.primary },
    propsForBackgroundLines: { strokeDasharray: '', stroke: Colors.border, strokeOpacity: 0.3 },
    propsForLabels: { fontSize: 10, fill: Colors.textLight },
  };

  if (!user) return null;

  const streakCount = user.streak_current || 0;
  const bottomPadding = (insets.bottom || 0) + 120;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomPadding }]}
        keyboardShouldPersistTaps="always"
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>{getGreeting()}</Text>
            <Text style={styles.subtitle}>Let's check in on your wellbeing</Text>
          </View>
          <View style={styles.headerRight}>
            {streakCount > 0 && (
              <View style={styles.streakBadge}>
                <Ionicons name="flame" size={16} color={Colors.energy} />
                <Text style={styles.streakText}>{streakCount}</Text>
              </View>
            )}
            <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut} activeOpacity={0.7}>
              <Ionicons name="log-out-outline" size={20} color={Colors.error} />
            </TouchableOpacity>
          </View>
        </View>

        {!todayMood && (
          <Card style={styles.checkinCard}>
            <View style={styles.checkinHeader}>
              <View style={styles.checkinIcon}>
                <Ionicons name="heart" size={24} color={Colors.accent} />
              </View>
              <View style={styles.checkinText}>
                <Text style={styles.checkinTitle}>Daily Check-in</Text>
                <Text style={styles.checkinDesc}>How are you feeling today? Takes 60 seconds.</Text>
              </View>
            </View>
            <Button title="Start Check-in" onPress={() => router.push('/(tabs)/checkin')} fullWidth />
          </Card>
        )}

        {todayMood && (
          <Card>
            <View style={styles.todayRow}>
              <View style={[styles.todayIconCircle, { backgroundColor: moodEmojiColor(todayMood.mood) + '20' }]}>
                <Ionicons name={moodEmojiIcon(todayMood.mood)} size={32} color={moodEmojiColor(todayMood.mood)} />
              </View>
              <View style={styles.todayInfo}>
                <Text style={styles.todayLabel}>Today's Mood</Text>
                <Text style={styles.todayValue}>Mood {todayMood.mood}/5 · Stress {todayMood.stress}/5</Text>
              </View>
            </View>
            {todayMood.ai_response && (
              <View style={styles.aiResponse}>
                <Ionicons name="sparkles" size={16} color={Colors.primary} />
                <Text style={styles.aiResponseText}>{todayMood.ai_response}</Text>
              </View>
            )}
          </Card>
        )}

        <Card style={styles.chartCard}>
          <Text style={styles.chartTitle}>Weekly Overview</Text>
          <View style={styles.chartRow}>
            <View style={styles.chartStat}>
              <Text style={[styles.chartStatValue, { color: Colors.primary }]}>{entries.length}</Text>
              <Text style={styles.chartStatLabel}>Check-ins</Text>
            </View>
            <View style={styles.chartStat}>
              <Text style={[styles.chartStatValue, { color: Colors.success }]}>{avgMood || '—'}</Text>
              <Text style={styles.chartStatLabel}>Avg mood</Text>
            </View>
            <View style={styles.chartStat}>
              <Ionicons name={trendIcon} size={24} color={trendColor} />
              <Text style={styles.chartStatLabel}>{trendLabel}</Text>
            </View>
          </View>
          {weekData.some((d) => d.mood > 0) ? (
            <View style={styles.chartWrapper}>
              <LineChart
                data={chartData}
                width={screenWidth - 80}
                height={180}
                chartConfig={chartConfig}
                bezier
                withInnerLines
                withOuterLines={false}
                withVerticalLines={false}
                withHorizontalLines
                withShadow={false}
                fromZero
              />
            </View>
          ) : (
            <View style={styles.emptyChart}>
              <Ionicons name="bar-chart-outline" size={40} color={Colors.textLight} />
              <Text style={styles.emptyChartText}>Check in this week to see your mood chart</Text>
            </View>
          )}
        </Card>

        {weeklyInsight ? (
          <Card style={styles.insightCard}>
            <View style={styles.insightHeader}>
              <Ionicons name="bulb" size={20} color={Colors.warning} />
              <Text style={styles.insightTitle}>Weekly Insight</Text>
            </View>
            <Text style={styles.insightText}>{weeklyInsight}</Text>
          </Card>
        ) : null}

        <View style={styles.quickActions}>
          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: Colors.primary + '10' }]}
            onPress={() => router.push('/(tabs)/chat')}
            activeOpacity={0.7}
          >
            <Ionicons name="chatbubble-ellipses" size={28} color={Colors.primary} />
            <Text style={[styles.quickActionText, { color: Colors.primary }]}>Talk to MindMate</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.quickAction, { backgroundColor: Colors.accent + '10' }]}
            onPress={() => router.push('/(tabs)/exercises')}
            activeOpacity={0.7}
          >
            <Ionicons name="leaf" size={28} color={Colors.accent} />
            <Text style={[styles.quickActionText, { color: Colors.accent }]}>Do Exercise</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  scrollContent: {
    padding: Spacing.lg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.energy + '15',
    paddingHorizontal: Spacing.sm,
    paddingVertical: Spacing.xs,
    borderRadius: 24,
  },
  streakText: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.energy,
  },
  greeting: {
    ...Typography.heading2,
    color: Colors.text,
  },
  subtitle: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  signOutBtn: {
    padding: Spacing.sm,
    borderRadius: 9999,
    backgroundColor: Colors.error + '10',
  },
  checkinCard: {
    borderColor: Colors.accent,
    borderWidth: 2,
  },
  checkinHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  checkinIcon: {
    width: 48,
    height: 48,
    borderRadius: 9999,
    backgroundColor: Colors.accent + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkinText: {
    flex: 1,
  },
  checkinTitle: {
    ...Typography.heading3,
    color: Colors.text,
  },
  checkinDesc: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
  },
  todayRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
  },
  todayIconCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayInfo: {
    flex: 1,
  },
  todayLabel: {
    ...Typography.heading3,
    color: Colors.text,
  },
  todayValue: {
    ...Typography.bodySmall,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  aiResponse: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.primary + '08',
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
    gap: Spacing.sm,
  },
  aiResponseText: {
    ...Typography.bodySmall,
    color: Colors.text,
    lineHeight: 22,
    marginLeft: Spacing.sm,
  },
  chartCard: {},
  chartWrapper: { height: 200, overflow: 'hidden' },
  chartTitle: {
    ...Typography.heading3,
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  chartRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: Spacing.md,
  },
  chartStat: {
    alignItems: 'center',
    gap: 2,
  },
  chartStatValue: {
    fontSize: 20,
    fontWeight: '700',
  },
  chartStatLabel: {
    ...Typography.caption,
    color: Colors.textSecondary,
  },
  emptyChart: {
    padding: Spacing.xl,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  emptyChartText: {
    ...Typography.bodySmall,
    color: Colors.textLight,
    textAlign: 'center',
  },
  insightCard: {
    backgroundColor: Colors.warning + '08',
    borderColor: Colors.warning + '20',
    borderWidth: 1,
  },
  insightHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  insightTitle: {
    ...Typography.heading3,
    color: Colors.text,
  },
  insightText: {
    ...Typography.body,
    color: Colors.text,
    lineHeight: 24,
  },
  quickActions: {
    flexDirection: 'row',
    gap: Spacing.md,
  },
  quickAction: {
    flex: 1,
    borderRadius: 16,
    padding: Spacing.lg,
    alignItems: 'center',
    gap: Spacing.sm,
  },
  quickActionText: {
    ...Typography.button,
  },
});
