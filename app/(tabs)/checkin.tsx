import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, ActivityIndicator, Keyboard, TouchableWithoutFeedback, Modal, TouchableOpacity } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useUserStore } from '@/src/stores/userStore';
import { useMoodStore } from '@/src/stores/moodStore';
import { useStreakStore } from '@/src/stores/streakStore';
import { MoodSelector, StressSelector } from '@/src/components/MoodSelector';
import { TagSelector } from '@/src/components/TagSelector';
import { SleepSelector } from '@/src/components/SleepSelector';
import { StreakBadge } from '@/src/components/StreakBadge';
import { MilestoneModal } from '@/src/components/MilestoneModal';
import { CrisisOverlay } from '@/src/components/CrisisOverlay';
import { Button } from '@/src/components/Button';
import { Colors, Typography, Spacing, BorderRadius } from '@/src/theme';
import * as Haptics from 'expo-haptics';

export default function CheckinScreen() {
  const { user } = useUserStore();
  const { submitMood, loading, getTodayMood, crisisDetected } = useMoodStore();
  const { updateStreak } = useStreakStore();
  const [mood, setMood] = useState(0);
  const [stress, setStress] = useState(0);
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [sleepHours, setSleepHours] = useState(7);
  const [sleepQuality, setSleepQuality] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showCrisis, setShowCrisis] = useState(false);
  const [milestoneStreak, setMilestoneStreak] = useState(0);
  const [showMilestone, setShowMilestone] = useState(false);
  const insets = useSafeAreaInsets();

  const todayMood = getTodayMood();

  const handleSubmit = async () => {
    if (!user || !mood || !stress) return;
    Keyboard.dismiss();
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    if (notes && notes.length > 0) {
      const { detectCrisis } = require('@/src/data/crisisKeywords');
      if (detectCrisis(notes)) {
        setShowCrisis(true);
        return;
      }
    }

    setSaving(true);
    await submitMood(user.id, mood, stress, notes, tags);
    setSaving(false);

    const { newStreak, milestone } = await updateStreak(user.id);
    if (milestone) {
      setMilestoneStreak(newStreak);
      setShowMilestone(true);
    }

    setSubmitted(true);
  };

  useEffect(() => {
    if (crisisDetected && submitted) {
      setShowCrisis(true);
    }
  }, [crisisDetected, submitted]);

  const handleCrisisContinue = () => {
    setShowCrisis(false);
  };

  if (submitted) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.successContainer}>
          {user && user.streak_current > 0 && (
            <StreakBadge streak={user.streak_current} showAnimation />
          )}
          <Ionicons name="checkmark-circle" size={80} color={Colors.success} />
          <Text style={styles.successTitle}>Check-in saved!</Text>
          <Text style={styles.successText}>
            Your AI response is being prepared. You'll get a notification when it's ready.
          </Text>
          <View style={styles.successButtons}>
            <Button title="View Home" onPress={() => router.push('/(tabs)')} fullWidth />
            <Button title="Do an Exercise" variant="outline" onPress={() => router.push('/(tabs)/exercises')} fullWidth />
          </View>
        </View>

        <CrisisOverlay
          visible={showCrisis}
          onContinue={handleCrisisContinue}
          onClose={() => setShowCrisis(false)}
        />

        <MilestoneModal
          visible={showMilestone}
          streak={milestoneStreak}
          onClose={() => setShowMilestone(false)}
        />
      </SafeAreaView>
    );
  }

  if (todayMood) {
    return (
      <SafeAreaView style={styles.safe}>
        <View style={styles.doneContainer}>
          <Ionicons name="checkmark-done-circle" size={80} color={Colors.primary} />
          <Text style={styles.doneTitle}>Already checked in today</Text>
          <Text style={styles.doneText}>
            Great job! Come back tomorrow for your next check-in.
          </Text>
          {user && user.streak_current > 0 && (
            <View style={styles.streakContainer}>
              <StreakBadge streak={user.streak_current} />
            </View>
          )}
          <Button title="Back to Home" onPress={() => router.push('/(tabs)')} fullWidth />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <SafeAreaView style={styles.safe}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ padding: Spacing.lg, paddingBottom: insets.bottom + 20 }}
          keyboardShouldPersistTaps="always"
          showsVerticalScrollIndicator={true}
        >
          <View style={styles.header}>
            <Text style={styles.title}>Daily Check-in</Text>
            <Text style={styles.subtitle}>Takes 60 seconds. Your AI response comes later.</Text>
          </View>

          <MoodSelector selectedMood={mood} onSelect={setMood} />
          <StressSelector selectedStress={stress} onSelect={setStress} />
          <SleepSelector
            hours={sleepHours}
            quality={sleepQuality}
            onChangeHours={setSleepHours}
            onChangeQuality={setSleepQuality}
          />
          <TagSelector selected={tags} onChange={setTags} max={3} />

          <View style={styles.notesGroup}>
            <Text style={styles.notesLabel}>Anything on your mind?</Text>
            <TextInput
              style={styles.notesInput}
              placeholder="I'm feeling anxious about..."
              value={notes}
              onChangeText={setNotes}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              placeholderTextColor={Colors.textLight}
            />
            <Text style={styles.notesHint}>Optional — but helps MindMate understand you better</Text>
          </View>

          {saving ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={Colors.primary} />
              <Text style={styles.loadingText}>Saving your check-in...</Text>
            </View>
          ) : (
            <Button
              title="Submit Check-in"
              onPress={handleSubmit}
              disabled={!mood || !stress}
              fullWidth
            />
          )}
        </ScrollView>

        <CrisisOverlay
          visible={showCrisis}
          onContinue={handleCrisisContinue}
          onClose={() => setShowCrisis(false)}
        />
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, backgroundColor: Colors.background },
  header: { marginBottom: Spacing.sm },
  title: { ...Typography.heading1, color: Colors.text },
  subtitle: { ...Typography.body, color: Colors.textSecondary, marginTop: 4 },
  notesGroup: { gap: Spacing.sm },
  notesLabel: { ...Typography.heading3, color: Colors.text },
  notesInput: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, ...Typography.body, color: Colors.text, minHeight: 100 },
  notesHint: { ...Typography.caption, color: Colors.textLight },
  loadingContainer: { alignItems: 'center', gap: Spacing.sm },
  loadingText: { ...Typography.bodySmall, color: Colors.textSecondary },
  successContainer: { flex: 1, backgroundColor: Colors.background, padding: Spacing.xl, justifyContent: 'center', alignItems: 'center', gap: Spacing.lg },
  successTitle: { ...Typography.heading1, color: Colors.text },
  successText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, maxWidth: 300 },
  successButtons: { width: '100%', gap: Spacing.sm, marginTop: Spacing.md },
  doneContainer: { flex: 1, backgroundColor: Colors.background, padding: Spacing.xl, justifyContent: 'center', alignItems: 'center', gap: Spacing.lg },
  doneTitle: { ...Typography.heading1, color: Colors.text },
  doneText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center' },
  streakContainer: { marginTop: Spacing.md },
});
