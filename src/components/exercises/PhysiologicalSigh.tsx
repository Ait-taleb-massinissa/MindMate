import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import * as Haptics from 'expo-haptics';
import { Button } from '../Button';
import { theme } from '../../theme';

type Phase = 'inhale1' | 'inhale2' | 'exhale' | 'pause';

interface PhaseConfig {
  label: string;
  instruction: string;
  duration: number;
  color: string;
  scale: number;
}

const PHASES: Record<Phase, PhaseConfig> = {
  inhale1:  { label: 'Inhale',        instruction: 'Breathe in deeply through your nose',        duration: 3000, color: '#6C63FF', scale: 1.5 },
  inhale2:  { label: 'Sniff',         instruction: 'Take one more short sniff — fill your lungs', duration: 1000, color: '#8B5CF6', scale: 1.65 },
  exhale:   { label: 'Exhale slowly', instruction: 'Release slowly through your mouth…',          duration: 7000, color: '#34D399', scale: 0.7 },
  pause:    { label: 'Rest',          instruction: 'Natural pause before next breath',             duration: 1000, color: '#F3F4F6', scale: 0.7 },
};

const SEQUENCE: Phase[] = ['inhale1', 'inhale2', 'exhale', 'pause'];
const TOTAL_CYCLES = 5;

interface Props {
  onComplete: () => void;
}

export function PhysiologicalSigh({ onComplete }: Props) {
  const [phase, setPhase] = useState<Phase>('inhale1');
  const [cycle, setCycle] = useState(1);
  const [running, setRunning] = useState(false);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const phaseIndexRef = useRef(0);
  const cycleRef = useRef(1);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const runPhase = (phaseIndex: number) => {
    const phaseKey = SEQUENCE[phaseIndex];
    const config = PHASES[phaseKey];
    setPhase(phaseKey);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    Animated.timing(scaleAnim, {
      toValue: config.scale,
      duration: config.duration,
      easing: phaseKey === 'exhale' ? Easing.out(Easing.cubic) : Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();

    timerRef.current = setTimeout(() => {
      const nextPhaseIndex = (phaseIndex + 1) % SEQUENCE.length;
      const completedCycle = nextPhaseIndex === 0;

      if (completedCycle) {
        const nextCycle = cycleRef.current + 1;
        if (nextCycle > TOTAL_CYCLES) {
          setRunning(false);
          return;
        }
        cycleRef.current = nextCycle;
        setCycle(nextCycle);
      }

      phaseIndexRef.current = nextPhaseIndex;
      runPhase(nextPhaseIndex);
    }, config.duration);
  };

  const start = () => {
    setRunning(true);
    setCycle(1);
    cycleRef.current = 1;
    phaseIndexRef.current = 0;
    runPhase(0);
  };

  useEffect(() => {
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, []);

  const config = PHASES[phase];

  if (!running && cycle > TOTAL_CYCLES) {
    return (
      <View style={styles.center}>
        <Text style={styles.completeEmoji}>🌿</Text>
        <Text style={styles.completeTitle}>That's {TOTAL_CYCLES} sighs</Text>
        <Text style={styles.completeBody}>
          Your nervous system just shifted. This is one of the fastest
          evidence-based methods for reducing anxiety.
        </Text>
        <Button title="Done" onPress={onComplete} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {!running ? (
        <View style={styles.center}>
          <Text style={styles.intro}>
            The Physiological Sigh is clinically proven to reduce anxiety faster
            than any other breathing technique (Stanford, 2023).{'\n\n'}
            You will take 5 double-inhale sighs. Each one takes about 12 seconds.
          </Text>
          <Button title="Begin" onPress={start} />
        </View>
      ) : (
        <>
          <Text style={styles.cycleText}>Breath {cycle} of {TOTAL_CYCLES}</Text>
          <View style={styles.circleWrapper}>
            <Animated.View
              style={[
                styles.circle,
                { backgroundColor: config.color, transform: [{ scale: scaleAnim }] },
              ]}
            />
          </View>
          <Text style={styles.phaseLabel}>{config.label}</Text>
          <Text style={styles.instruction}>{config.instruction}</Text>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  center: { alignItems: 'center', padding: 24, gap: 20 },
  intro: { fontSize: 16, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  cycleText: { fontSize: 14, color: theme.colors.textSecondary, marginBottom: 48 },
  circleWrapper: { width: 220, height: 220, alignItems: 'center', justifyContent: 'center', marginBottom: 48 },
  circle: { width: 120, height: 120, borderRadius: 60, opacity: 0.85 },
  phaseLabel: { fontSize: 28, fontWeight: '700', color: theme.colors.text, marginBottom: 8 },
  instruction: { fontSize: 16, color: theme.colors.textSecondary, textAlign: 'center' },
  completeEmoji: { fontSize: 64, marginBottom: 16 },
  completeTitle: { fontSize: 24, fontWeight: '700', color: theme.colors.text, marginBottom: 8 },
  completeBody: { fontSize: 16, color: theme.colors.textSecondary, textAlign: 'center', lineHeight: 24, marginBottom: 24 },
});
