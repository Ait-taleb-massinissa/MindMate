import React, { useState } from 'react';
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Animated } from 'react-native';
import { supabase } from '../../services/supabase';
import { useUserStore } from '../../stores/userStore';
import { Button } from '../Button';
import { theme } from '../../theme';

interface Props { onComplete: () => void; }

export function SelfCompassionLetter({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [struggle, setStruggle] = useState('');
  const [letter, setLetter] = useState('');
  const [saving, setSaving] = useState(false);
  const { user } = useUserStore();
  const fadeAnim = React.useRef(new Animated.Value(1)).current;

  const transition = (nextStep: number) => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setStep(nextStep);
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    });
  };

  const saveLetter = async () => {
    setSaving(true);
    if (user?.id) {
      await supabase.from('compassion_letters').insert({
        user_id: user.id, struggle, letter,
      });
    }
    setSaving(false);
    transition(4);
  };

  const STEP_CONTENT = [
    <View style={styles.stepContainer} key="intro">
      <Text style={styles.emoji}>💌</Text>
      <Text style={styles.title}>A Letter to Yourself</Text>
      <Text style={styles.body}>
        Based on Dr. Kristin Neff's research on self-compassion — one of the most
        effective tools for reducing self-criticism and building resilience.{'\n\n'}
        You'll write a short letter to yourself as if you were a kind, caring friend
        who knows everything about you and wants you to feel okay.
      </Text>
      <Button title="Start" onPress={() => transition(1)} />
    </View>,

    <View style={styles.stepContainer} key="struggle">
      <Text style={styles.stepLabel}>Step 1 of 2</Text>
      <Text style={styles.title}>What are you being hard on yourself about?</Text>
      <Text style={styles.body}>A mistake, a failure, something you dislike about yourself. Just name it honestly.</Text>
      <TextInput
        style={styles.input}
        placeholder="I've been struggling with..."
        multiline
        maxLength={200}
        value={struggle}
        onChangeText={setStruggle}
        placeholderTextColor={theme.colors.textSecondary}
      />
      <Text style={styles.charCount}>{struggle.length}/200</Text>
      <Button title="Continue" onPress={() => transition(2)} disabled={struggle.trim().length < 10} />
    </View>,

    <View style={styles.stepContainer} key="letter">
      <Text style={styles.stepLabel}>Step 2 of 2</Text>
      <Text style={styles.title}>What would a loving friend say to you?</Text>
      <Text style={styles.body}>
        Imagine your most compassionate friend knows what you're going through.
        They love you completely. They want you to feel okay. Write what they'd say.
      </Text>
      <TextInput
        style={[styles.input, { minHeight: 140 }]}
        placeholder="Dear [your name],\n\nI know you've been going through..."
        multiline
        maxLength={600}
        value={letter}
        onChangeText={setLetter}
        placeholderTextColor={theme.colors.textSecondary}
      />
      <Text style={styles.charCount}>{letter.length}/600</Text>
      <Button title="Read My Letter" onPress={() => transition(3)} disabled={letter.trim().length < 20} />
    </View>,

    <ScrollView key="read" contentContainerStyle={styles.stepContainer}>
      <Text style={styles.readHeader}>For {user?.email?.split('@')[0] ?? 'you'},</Text>
      <View style={styles.letterCard}>
        <Text style={styles.letterText}>{letter}</Text>
      </View>
      <Text style={styles.readPrompt}>
        Read it again. Slowly.{'\n'}This is the voice you deserve to hear from yourself.
      </Text>
      <View style={styles.actionRow}>
        <Button title="Save this letter" onPress={saveLetter} loading={saving} />
        <TouchableOpacity onPress={() => transition(4)} style={styles.skipBtn}>
          <Text style={styles.skipTxt}>Don't save</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>,

    <View style={styles.stepContainer} key="done">
      <Text style={styles.emoji}>🌱</Text>
      <Text style={styles.title}>That took courage</Text>
      <Text style={styles.body}>
        Treating yourself with the same kindness you'd give a friend is a practice,
        not a one-time event. The more you do this, the more natural it becomes.
      </Text>
      <Button title="Finish" onPress={onComplete} />
    </View>,
  ];

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {STEP_CONTENT[step]}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  stepContainer: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 16 },
  stepLabel: { fontSize: 13, color: theme.colors.textSecondary },
  emoji: { fontSize: 56 },
  title: { fontSize: 22, fontWeight: '700', color: theme.colors.text, textAlign: 'center' },
  body: { fontSize: 15, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 23 },
  input: {
    width: '100%', borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: 16, padding: 16, fontSize: 15, color: theme.colors.text,
    backgroundColor: theme.colors.surface, minHeight: 80, textAlignVertical: 'top',
  },
  charCount: { alignSelf: 'flex-end', fontSize: 12, color: theme.colors.textSecondary },
  readHeader: { fontSize: 18, fontWeight: '600', color: theme.colors.textSecondary, alignSelf: 'flex-start' },
  letterCard: {
    width: '100%', backgroundColor: '#F8F9FE', borderRadius: 20,
    padding: 20, borderLeftWidth: 4, borderLeftColor: theme.colors.primary,
  },
  letterText: { fontSize: 16, color: theme.colors.text, lineHeight: 26, fontStyle: 'italic' },
  readPrompt: { fontSize: 15, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 22, marginTop: 8 },
  actionRow: { width: '100%', gap: 12, alignItems: 'center' },
  skipBtn: { paddingVertical: 8 },
  skipTxt: { color: theme.colors.textSecondary, fontSize: 14 },
});
