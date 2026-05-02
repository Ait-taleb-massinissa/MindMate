import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { Button } from '../Button';
import { theme } from '../../theme';

const CATEGORIES = [
  { id: 'body',          emoji: '💪', label: 'Body' },
  { id: 'mind',          emoji: '🧠', label: 'Mind' },
  { id: 'work',          emoji: '💼', label: 'Work' },
  { id: 'relationships', emoji: '❤️', label: 'Connect' },
  { id: 'home',          emoji: '🏠', label: 'Home' },
  { id: 'joy',           emoji: '😊', label: 'Joy' },
];

const SUGGESTIONS: Record<string, string[]> = {
  body:          ['Drink a full glass of water', 'Do 5 slow neck rolls', 'Stand up and stretch for 1 minute', 'Open a window and breathe outside air'],
  mind:          ['Write 3 lines in a journal', 'Read 2 pages of any book', 'Put your phone down for 5 minutes', 'Doodle something — anything'],
  work:          ['Write one sentence of that task', 'Clear just your email inbox', 'Write your top 3 tasks for tomorrow', 'Organize one corner of your workspace'],
  relationships: ['Send one kind text to someone', 'Think of one person to thank', 'Schedule something small with a friend', 'Write a 2-line appreciation note'],
  home:          ['Wash one dish', 'Make your bed or tidy one surface', 'Light a candle or open a window', 'Water one plant'],
  joy:           ['Play one song you love', 'Look at one photo that makes you smile', 'Watch 3 minutes of something funny', 'Write down one thing you\'re looking forward to'],
};

interface Props { onComplete: () => void; }

export function BehavioralActivation({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState('');
  const [action, setAction] = useState('');
  const [timeLeft, setTimeLeft] = useState(300);
  const [timerActive, setTimerActive] = useState(false);
  const progressAnim = useRef(new Animated.Value(1)).current;

  const suggestions = category ? SUGGESTIONS[category] : [];

  useEffect(() => {
    if (!timerActive) return;
    if (timeLeft <= 0) { setTimerActive(false); setStep(4); return; }
    const t = setTimeout(() => setTimeLeft(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [timerActive, timeLeft]);

  useEffect(() => {
    if (timerActive) {
      Animated.timing(progressAnim, { toValue: 0, duration: 300_000, useNativeDriver: false }).start();
    }
  }, [timerActive]);

  const startTimer = () => { setTimerActive(true); setStep(3); };
  const formatTime = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
  const progressWidth = progressAnim.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] });

  if (step === 0) return (
    <View style={styles.step}>
      <Text style={styles.emoji}>⚡</Text>
      <Text style={styles.title}>Behavioral Activation</Text>
      <Text style={styles.body}>
        From CBT: motivation comes AFTER action, not before.{'\n\n'}
        We wait to feel ready. We never do. The trick is starting so small
        that you can't say no. Even one small action creates momentum.
      </Text>
      <Button title="Pick an action" onPress={() => setStep(1)} />
    </View>
  );

  if (step === 1) return (
    <View style={styles.step}>
      <Text style={styles.stepLabel}>What area of life matters to you right now?</Text>
      <View style={styles.categoryGrid}>
        {CATEGORIES.map(c => (
          <TouchableOpacity
            key={c.id}
            style={[styles.catBtn, category === c.id && styles.catBtnActive]}
            onPress={() => setCategory(c.id)}
          >
            <Text style={styles.catEmoji}>{c.emoji}</Text>
            <Text style={[styles.catLabel, category === c.id && styles.catLabelActive]}>{c.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {category && <Button title="See actions" onPress={() => setStep(2)} />}
    </View>
  );

  if (step === 2) return (
    <View style={styles.step}>
      <Text style={styles.stepLabel}>Pick the smallest action you can do right now</Text>
      <View style={styles.suggestionsList}>
        {suggestions.map(s => (
          <TouchableOpacity
            key={s} style={[styles.suggBtn, action === s && styles.suggBtnActive]}
            onPress={() => setAction(s)}
          >
            <Text style={[styles.suggTxt, action === s && styles.suggTxtActive]}>{s}</Text>
          </TouchableOpacity>
        ))}
      </View>
      {action && (
        <Button title={`Do it now (5 min timer)`} onPress={startTimer} />
      )}
    </View>
  );

  if (step === 3) return (
    <View style={styles.step}>
      <Text style={styles.actionDisplay}>"{action}"</Text>
      <Text style={styles.timerDisplay}>{formatTime(timeLeft)}</Text>
      <View style={styles.progressTrack}>
        <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
      </View>
      <Text style={styles.body}>Go do it. The app will be here when you're back.</Text>
      <Button title="I did it" onPress={() => setStep(4)} />
      <TouchableOpacity onPress={() => setStep(4)} style={{ marginTop: 8 }}>
        <Text style={{ color: theme.colors.textSecondary, fontSize: 14 }}>Not this time</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.step}>
      <Text style={styles.emoji}>🌱</Text>
      <Text style={styles.title}>That's momentum</Text>
      <Text style={styles.body}>
        One small action is how everything starts. Motivation didn't come first —
        it came from doing. That's behavioral activation working.
      </Text>
      <Button title="Finish" onPress={onComplete} />
    </View>
  );
}

const styles = StyleSheet.create({
  step: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 16 },
  stepLabel: { fontSize: 16, fontWeight: '600', color: theme.colors.text, textAlign: 'center' },
  emoji: { fontSize: 56 },
  title: { fontSize: 22, fontWeight: '700', color: theme.colors.text, textAlign: 'center' },
  body: { fontSize: 15, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 23 },
  categoryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' },
  catBtn: {
    width: '30%', aspectRatio: 1, borderRadius: 16, alignItems: 'center', justifyContent: 'center',
    borderWidth: 1.5, borderColor: '#E5E7EB', backgroundColor: theme.colors.surface, gap: 4,
  },
  catBtnActive: { borderColor: theme.colors.primary, backgroundColor: '#EEF2FF' },
  catEmoji: { fontSize: 28 },
  catLabel: { fontSize: 12, color: theme.colors.textSecondary, fontWeight: '500' },
  catLabelActive: { color: theme.colors.primary },
  suggestionsList: { width: '100%', gap: 10 },
  suggBtn: {
    padding: 16, borderRadius: 14, borderWidth: 1.5,
    borderColor: '#E5E7EB', backgroundColor: theme.colors.surface,
  },
  suggBtnActive: { borderColor: theme.colors.primary, backgroundColor: '#EEF2FF' },
  suggTxt: { fontSize: 15, color: theme.colors.text },
  suggTxtActive: { color: theme.colors.primary, fontWeight: '600' },
  actionDisplay: { fontSize: 18, fontWeight: '600', color: theme.colors.primary, textAlign: 'center', fontStyle: 'italic' },
  timerDisplay: { fontSize: 64, fontWeight: '700', color: theme.colors.text },
  progressTrack: { width: '80%', height: 8, backgroundColor: '#E5E7EB', borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: theme.colors.primary, borderRadius: 4 },
});
