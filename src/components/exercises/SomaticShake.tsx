import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Button } from '../Button';
import { theme } from '../../theme';

const STEPS = [
  { id: 1, emoji: '🤲', title: 'Shake your hands',  instruction: 'Shake both hands vigorously, like you\'re flicking water off them.', duration: 20 },
  { id: 2, emoji: '💪', title: 'Shake your arms',   instruction: 'Let your arms go loose from the shoulders. Shake them freely.', duration: 20 },
  { id: 3, emoji: '🦵', title: 'Bounce gently',     instruction: 'Soft bouncing on your feet, like a boxer warming up. Light and easy.', duration: 30 },
  { id: 4, emoji: '🌊', title: 'Full body shake',   instruction: 'Everything — head, shoulders, hips. Let it all go. Looks silly, feels amazing.', duration: 30 },
  { id: 5, emoji: '🌬️', title: 'Stop and breathe', instruction: 'Stand still. Take 3 slow, deep breaths. Feel the difference.', duration: 15 },
];

interface Props { onComplete: () => void; }

export function SomaticShake({ onComplete }: Props) {
  const [started, setStarted] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [timeLeft, setTimeLeft] = useState(STEPS[0].duration);
  const [done, setDone] = useState(false);
  const hapticRef = useRef<NodeJS.Timeout | null>(null);
  const progressAnim = useRef(new Animated.Value(1)).current;

  const step = STEPS[stepIndex];
  const isShakingStep = stepIndex < 4;

  useEffect(() => {
    if (!started || done) return;

    if (isShakingStep) {
      hapticRef.current = setInterval(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }, 400);
    }

    Animated.timing(progressAnim, {
      toValue: 0, duration: step.duration * 1000, useNativeDriver: false,
    }).start();

    const countdown = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(countdown);
          if (hapticRef.current) clearInterval(hapticRef.current);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

          if (stepIndex < STEPS.length - 1) {
            const next = stepIndex + 1;
            setStepIndex(next);
            setTimeLeft(STEPS[next].duration);
            progressAnim.setValue(1);
          } else {
            setDone(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(countdown);
      if (hapticRef.current) clearInterval(hapticRef.current);
    };
  }, [started, stepIndex]);

  if (done) {
    return (
      <View style={styles.center}>
        <Text style={styles.doneEmoji}>✨</Text>
        <Text style={styles.doneTitle}>Notice how you feel</Text>
        <Text style={styles.doneBody}>
          Your body just released stored tension using its natural mechanism.
          Animals do this after stress. You just did too.
        </Text>
        <Button title="I'm done" onPress={onComplete} />
      </View>
    );
  }

  if (!started) {
    return (
      <View style={styles.center}>
        <Text style={styles.intro}>
          Your body stores stress as physical tension. Shaking is your nervous
          system's natural release valve — lions do it after escaping danger.
          {'\n\n'}
          This exercise takes 2 minutes. Find a little space and get ready to
          look a bit silly (it's worth it).
        </Text>
        <Button title="Let's shake it off" onPress={() => setStarted(true)} />
      </View>
    );
  }

  const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  return (
    <View style={styles.container}>
      <Text style={styles.stepCounter}>Step {stepIndex + 1} of {STEPS.length}</Text>
      <Text style={styles.stepEmoji}>{step.emoji}</Text>
      <Text style={styles.stepTitle}>{step.title}</Text>
      <Text style={styles.stepInstruction}>{step.instruction}</Text>
      <Text style={styles.timer}>{timeLeft}s</Text>
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32, gap: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 20 },
  stepCounter: { fontSize: 13, color: theme.colors.textSecondary },
  stepEmoji: { fontSize: 72 },
  stepTitle: { fontSize: 26, fontWeight: '700', color: theme.colors.text },
  stepInstruction: { fontSize: 16, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  timer: { fontSize: 48, fontWeight: '700', color: theme.colors.primary },
  progressTrack: { width: '100%', height: 6, backgroundColor: '#E5E7EB', borderRadius: 3, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: theme.colors.primary, borderRadius: 3 },
  intro: { fontSize: 16, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  doneEmoji: { fontSize: 64, marginBottom: 12 },
  doneTitle: { fontSize: 24, fontWeight: '700', color: theme.colors.text, marginBottom: 8 },
  doneBody: { fontSize: 16, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 24, marginBottom: 24 },
});
