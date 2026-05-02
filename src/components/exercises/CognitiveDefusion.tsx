import React, { useState, useRef } from 'react';
import { View, Text, TextInput, StyleSheet, Animated } from 'react-native';
import { Button } from '../Button';
import { theme } from '../../theme';

interface Props { onComplete: () => void; }

export function CognitiveDefusion({ onComplete }: Props) {
  const [step, setStep] = useState(0);
  const [thought, setThought] = useState('');
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const EXAMPLE_THOUGHTS = [
    'I\'m not good enough', 'I made a huge mistake', 'Nobody likes me',
    'I\'ll never get better', 'I\'m a failure',
  ];

  const transition = (next: number) => {
    Animated.timing(fadeAnim, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => {
      setStep(next);
      Animated.timing(fadeAnim, { toValue: 1, duration: 300, useNativeDriver: true }).start();
    });
  };

  const defusedThought = `I notice I'm having the thought that ${thought.toLowerCase().replace(/^i /i, '').replace(/^i'm /i, 'I am ')}`;
  const fullDefusion = `${defusedThought} — and that's okay. Thoughts are not facts.`;

  const STEPS = [
    <View key="intro" style={styles.step}>
      <Text style={styles.emoji}>🔬</Text>
      <Text style={styles.title}>Cognitive Defusion</Text>
      <Text style={styles.body}>
        From ACT Therapy (Acceptance & Commitment Therapy).{'\n\n'}
        When we fuse with a thought — "I AM worthless" — it controls us.
        Defusion creates distance: "I notice I'm having the thought that I am worthless."{'\n\n'}
        The thought doesn't vanish. But you stop being inside it.
      </Text>
      <Button title="Try it" onPress={() => transition(1)} />
    </View>,

    <View key="write" style={styles.step}>
      <Text style={styles.stepLabel}>Step 1 — Name the thought</Text>
      <Text style={styles.title}>What thought has been bothering you?</Text>
      <View style={styles.examplesRow}>
        {EXAMPLE_THOUGHTS.map(t => (
          <Text key={t} style={styles.exampleTag} onPress={() => setThought(t)}>{t}</Text>
        ))}
      </View>
      <TextInput
        style={styles.input}
        placeholder="Type your thought..."
        value={thought}
        onChangeText={setThought}
        placeholderTextColor={theme.colors.textSecondary}
      />
      <Button title="See it clearly" onPress={() => transition(2)} disabled={thought.trim().length < 5} />
    </View>,

    <View key="fused" style={styles.step}>
      <Text style={styles.stepLabel}>Step 2 — This is how it feels right now</Text>
      <View style={styles.fusedCard}>
        <Text style={styles.fusedText}>{thought}</Text>
      </View>
      <Text style={styles.body}>
        Feel the weight of it stated like that — as if it's a fact about you.{'\n'}
        Now let's change your relationship to it.
      </Text>
      <Button title="Defuse it" onPress={() => transition(3)} />
    </View>,

    <View key="defused" style={styles.step}>
      <Text style={styles.stepLabel}>Step 3 — Now step back from it</Text>
      <View style={styles.defusedCard}>
        <Text style={styles.defusedText}>{fullDefusion}</Text>
      </View>
      <Text style={styles.body}>
        Same thought. Different relationship to it.{'\n\n'}
        You are not the thought. You are the one watching the thought.
        That gap between you and the thought? That's your freedom.
      </Text>
      <Button title="I feel it" onPress={() => transition(4)} />
    </View>,

    <View key="done" style={styles.step}>
      <Text style={styles.emoji}>🌊</Text>
      <Text style={styles.title}>The thought is still there</Text>
      <Text style={styles.body}>
        And that's fine. ACT teaches us not to fight thoughts — but to stop
        letting them drive. You just practiced that. The more you do it, the more
        automatic it becomes.
      </Text>
      <Button title="Finish" onPress={onComplete} />
    </View>,
  ];

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {STEPS[step]}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  step: { flex: 1, padding: 24, alignItems: 'center', justifyContent: 'center', gap: 20 },
  stepLabel: { fontSize: 13, color: theme.colors.textSecondary },
  emoji: { fontSize: 56 },
  title: { fontSize: 22, fontWeight: '700', color: theme.colors.text, textAlign: 'center' },
  body: { fontSize: 15, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 23 },
  examplesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' },
  exampleTag: {
    fontSize: 13, color: theme.colors.primary, borderWidth: 1,
    borderColor: theme.colors.primary, borderRadius: 100,
    paddingHorizontal: 12, paddingVertical: 6, overflow: 'hidden',
  },
  input: {
    width: '100%', borderWidth: 1.5, borderColor: '#E5E7EB',
    borderRadius: 16, padding: 16, fontSize: 16, color: theme.colors.text,
    backgroundColor: theme.colors.surface,
  },
  fusedCard: {
    width: '100%', backgroundColor: '#FEE2E2', borderRadius: 16,
    padding: 24, alignItems: 'center',
  },
  fusedText: { fontSize: 24, fontWeight: '700', color: '#991B1B', textAlign: 'center' },
  defusedCard: {
    width: '100%', backgroundColor: '#EEF2FF', borderRadius: 16,
    padding: 24, borderLeftWidth: 4, borderLeftColor: theme.colors.primary,
  },
  defusedText: { fontSize: 17, color: '#3730A3', lineHeight: 26, fontStyle: 'italic' },
});
