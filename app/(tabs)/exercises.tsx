import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput,
  Dimensions, Animated, Easing, Keyboard, Alert, Modal
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import * as Speech from 'expo-speech';
import { exercises, categories, getExercisesByCategory } from '@/src/data/exercises';
import { Button } from '@/src/components/Button';
import { Colors, Typography, Spacing, BorderRadius } from '@/src/theme';

const { width } = Dimensions.get('window');
const CARD_WIDTH = (width - 48 - 12) / 2;

function ExerciseStartScreen({ exercise, onStart, onBack }: { exercise: any; onStart: () => void; onBack: () => void }) {
  const getExerciseDetails = () => {
    switch (exercise.type) {
      case 'breathing':
        return {
          subtitle: 'A calming breathing technique used by athletes and Navy SEALs',
          benefits: ['Reduces anxiety instantly', 'Lowers heart rate', 'Improves focus'],
          tips: 'Sit comfortably. Follow the expanding circle. Breathe in for 4s, hold 4s, out 4s, hold 4s.',
        };
      case 'physiological_sigh':
        return {
          subtitle: 'Stanford-discovered: the fastest way to reduce real-time anxiety',
          benefits: ['Activates calm in seconds', 'No practice needed', 'Backed by neuroscience'],
          tips: 'Double inhale through your nose, then a long slow exhale. The long exhale triggers the calm response.',
        };
      case 'gratitude':
        return {
          subtitle: 'Studies show gratitude practice increases happiness by 25%',
          benefits: ['Boosts mood', 'Improves sleep', 'Builds resilience'],
          tips: 'Think of 3 specific things — not just "family" but "the laugh my friend made me have today."',
        };
      case 'journal':
        return {
          subtitle: 'Writing about your feelings reduces their emotional intensity',
          benefits: ['Processes emotions', 'Creates clarity', 'Tracks patterns'],
          tips: 'No rules. No grammar checks. Just pour it out. You can delete it after — this is for YOU.',
        };
      case 'somatic':
        return {
          subtitle: 'Based on TRE — your body\'s natural way to release adrenaline and cortisol',
          benefits: ['Releases physical tension', 'Resets the nervous system', 'Deeply satisfying'],
          tips: 'It might feel silly. That is normal. Lions shake after escaping danger. You can too.',
        };
      case 'letter':
        return {
          subtitle: 'Developed by Dr. Kristin Neff — proven to reduce self-criticism and depression',
          benefits: ['Reduces self-criticism', 'Builds emotional resilience', 'Works for low self-esteem'],
          tips: 'Write to yourself as you would to a close friend you love. Be gentle and honest.',
        };
      case 'defusion':
        return {
          subtitle: 'Core technique from ACT therapy — endorsed by APA and NHS',
          benefits: ['Creates distance from thoughts', 'Reduces anxiety and rumination', 'Changes how you relate to thoughts'],
          tips: 'The thought doesn\'t go away. But it loses its grip on you. That is the shift.',
        };
      case 'activation':
        return {
          subtitle: 'CBT technique: action comes before motivation, not after',
          benefits: ['Breaks the waiting cycle', 'Builds momentum', 'Smallest possible step'],
          tips: 'Pick the tiniest action. Even 30 seconds counts. The goal is to start, not to finish.',
        };
      case 'interactive':
        if (exercise.id === '8') {
          return {
            subtitle: 'Writing worries externalizes them — they lose power on paper',
            benefits: ['Clears mental clutter', 'Reduces rumination', 'Creates distance from fears'],
            tips: 'Write everything that is bothering you. Then tap the arrow to "release" each one.',
          };
        }
        return {
          subtitle: 'An interactive exercise to reset your mind',
          benefits: ['Quick mental reset', 'Builds awareness', 'Takes under 3 minutes'],
          tips: 'Find a quiet spot. Give yourself permission to pause.',
        };
      default:
        return {
          subtitle: 'A guided session to help you find calm',
          benefits: ['Step-by-step guidance', 'No experience needed', 'Takes just a few minutes'],
          tips: 'Follow along at your own pace. There is no wrong way to do this.',
        };
    }
  };

  const details = getExerciseDetails();

  return (
    <ScrollView style={startStyles.container} contentContainerStyle={startStyles.content}>
      <TouchableOpacity onPress={onBack} style={startStyles.backBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color={Colors.text} />
      </TouchableOpacity>

      <View style={[startStyles.iconContainer, { backgroundColor: exercise.color + '20' }]}>
        <Ionicons
          name={
            exercise.id === '1' ? 'leaf' :
            exercise.id === '11' ? 'water' :
            exercise.id === '2' ? 'flower' :
            exercise.id === '3' ? 'create' :
            exercise.id === '4' ? 'body' :
            exercise.id === '5' ? 'globe' :
            exercise.id === '6' ? 'body' :
            exercise.id === '7' ? 'mail' :
            exercise.id === '8' ? 'cloud' :
            exercise.id === '9' ? 'fitness' :
            exercise.id === '10' ? 'walk' :
            exercise.id === '12' ? 'lock-open' :
            'rocket'
          }
          size={48}
          color={exercise.color}
        />
      </View>

      <Text style={startStyles.title}>{exercise.title}</Text>
      <Text style={startStyles.subtitle}>{details.subtitle}</Text>

      <View style={startStyles.metaRow}>
        <View style={startStyles.metaItem}>
          <Ionicons name="time" size={18} color={Colors.textSecondary} />
          <Text style={startStyles.metaText}>{exercise.duration} minutes</Text>
        </View>
        <View style={startStyles.metaItem}>
          <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
          <Text style={startStyles.metaText}>Beginner friendly</Text>
        </View>
      </View>

      <View style={startStyles.section}>
        <Text style={startStyles.sectionTitle}>Benefits</Text>
        {details.benefits.map((b, i) => (
          <View key={i} style={startStyles.benefitItem}>
            <View style={[startStyles.benefitDot, { backgroundColor: exercise.color }]} />
            <Text style={startStyles.benefitText}>{b}</Text>
          </View>
        ))}
      </View>

      <View style={startStyles.tipBox}>
        <Ionicons name="information-circle" size={20} color={Colors.primary} />
        <Text style={startStyles.tipText}>{details.tips}</Text>
      </View>

      <Button title="Start Now" onPress={onStart} fullWidth />
    </ScrollView>
  );
}

const startStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.lg },
  backBtn: { position: 'absolute', top: 16, left: 16, padding: Spacing.sm, zIndex: 10 },
  iconContainer: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 20 },
  title: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  subtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  metaRow: { flexDirection: 'row', justifyContent: 'center', gap: Spacing.lg },
  metaItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.xs },
  metaText: { ...Typography.bodySmall, color: Colors.textSecondary },
  section: { gap: Spacing.sm },
  sectionTitle: { ...Typography.heading3, color: Colors.text, marginBottom: Spacing.xs },
  benefitItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  benefitDot: { width: 8, height: 8, borderRadius: 4 },
  benefitText: { ...Typography.body, color: Colors.text },
  tipBox: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, backgroundColor: Colors.primary + '08', padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.primary + '20' },
  tipText: { ...Typography.bodySmall, color: Colors.text, flex: 1, lineHeight: 22 },
});

function BreathingExercise({ exercise, onBack }: { exercise: any; onBack: () => void }) {
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [seconds, setSeconds] = useState(4);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const phases = [
    { label: 'Breathe In', targetScale: 1.6 },
    { label: 'Hold', targetScale: 1.6 },
    { label: 'Breathe Out', targetScale: 1 },
    { label: 'Hold', targetScale: 1 },
  ];

  useEffect(() => {
    if (!started || completed) return;
    const currentPhase = phases[phase];
    setSeconds(4);

    Animated.timing(scaleAnim, {
      toValue: currentPhase.targetScale,
      duration: 4000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();

    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          const nextPhase = (phase + 1) % 4;
          if (nextPhase === 0) {
            const newCycle = cycle + 1;
            if (newCycle >= 3) {
              setCompleted(true);
              return 0;
            }
            setCycle(newCycle);
          }
          setPhase(nextPhase);
          return 4;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, started, completed]);

  if (!started) {
    return <ExerciseStartScreen exercise={exercise} onStart={() => setStarted(true)} onBack={onBack} />;
  }

  if (completed) {
    return (
      <View style={breatheStyles.completedContainer}>
        <Ionicons name="checkmark-circle" size={80} color={Colors.success} />
        <Text style={breatheStyles.completedTitle}>Well done!</Text>
        <Text style={breatheStyles.completedText}>You completed 3 breathing cycles. Notice how your body feels different now.</Text>
        <Button title="Done" onPress={onBack} fullWidth />
      </View>
    );
  }

  const currentPhase = phases[phase];

  return (
    <View style={breatheStyles.container}>
      <TouchableOpacity onPress={onBack} style={breatheStyles.backBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color={Colors.text} />
      </TouchableOpacity>

      <Text style={breatheStyles.title}>{exercise.title}</Text>
      <Text style={breatheStyles.cycleLabel}>Cycle {cycle + 1} of 3</Text>

      <View style={breatheStyles.circleArea}>
        <Animated.View style={[breatheStyles.outerCircle, { transform: [{ scale: scaleAnim }], backgroundColor: exercise.color + '40' }]}>
          <View style={[breatheStyles.innerCircle, { backgroundColor: exercise.color }]}>
            <Text style={breatheStyles.phaseLabel}>{currentPhase.label}</Text>
            <Text style={breatheStyles.countdown}>{seconds}</Text>
          </View>
        </Animated.View>
      </View>

      <View style={breatheStyles.phaseDots}>
        {phases.map((p, i) => (
          <View key={i} style={[breatheStyles.phaseDot, i === phase && breatheStyles.phaseDotActive, { backgroundColor: i === phase ? exercise.color : Colors.border }]} />
        ))}
      </View>

      <Text style={breatheStyles.hint}>Follow the circle. Breathe slowly and deeply.</Text>

      <Button title="End Early" variant="outline" onPress={onBack} />
    </View>
  );
}

const breatheStyles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.lg, alignItems: 'center', justifyContent: 'center', gap: Spacing.xl },
  completedContainer: { flex: 1, padding: Spacing.xl, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  backBtn: { position: 'absolute', top: 16, left: 16, padding: Spacing.sm, zIndex: 10 },
  title: { ...Typography.heading1, color: Colors.text, textAlign: 'center', marginTop: 30 },
  cycleLabel: { ...Typography.bodySmall, color: Colors.textSecondary },
  circleArea: { width: 240, height: 240, alignItems: 'center', justifyContent: 'center' },
  outerCircle: { width: 200, height: 200, borderRadius: 100, alignItems: 'center', justifyContent: 'center' },
  innerCircle: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', gap: 4 },
  phaseLabel: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  countdown: { fontSize: 28, fontWeight: '800', color: '#FFFFFF' },
  phaseDots: { flexDirection: 'row', gap: Spacing.sm },
  phaseDot: { width: 12, height: 12, borderRadius: 6 },
  phaseDotActive: { width: 36, borderRadius: 6 },
  hint: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center' },
  completedTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  completedText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 300, lineHeight: 24 },
});

function GratitudeExercise({ exercise, onBack }: { exercise: any; onBack: () => void }) {
  const [started, setStarted] = useState(false);
  const [gratitudes, setGratitudes] = useState(['', '', '']);
  const [completed, setCompleted] = useState(false);

  if (!started) return <ExerciseStartScreen exercise={exercise} onStart={() => setStarted(true)} onBack={onBack} />;

  if (completed) {
    return (
      <View style={gratStyles.completedContainer}>
        <Ionicons name="flower" size={80} color={Colors.accent} />
        <Text style={gratStyles.completedTitle}>Garden Planted!</Text>
        <Text style={gratStyles.completedText}>These 3 things are real. Come back tomorrow and plant more.</Text>
        <Button title="Done" onPress={onBack} fullWidth />
      </View>
    );
  }

  const handleComplete = () => {
    if (gratitudes.every((g) => g.trim().length > 0)) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      setCompleted(true);
    } else {
      Alert.alert('Complete all 3', 'Write something specific in each box.');
    }
  };

  return (
    <ScrollView style={gratStyles.container} contentContainerStyle={[gratStyles.content, { flexGrow: 1 }]}>
      <TouchableOpacity onPress={onBack} style={gratStyles.backBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color={Colors.text} />
      </TouchableOpacity>

      <Text style={gratStyles.title}>Plant Your Gratitude</Text>
      <Text style={gratStyles.subtitle}>Think of 3 specific things you are grateful for right now</Text>

      {gratitudes.map((g, i) => (
        <View key={i} style={gratStyles.flowerBox}>
          <View style={gratStyles.flowerHeader}>
            <View style={[gratStyles.flowerIcon, { backgroundColor: exercise.color + '20' }]}>
              <Ionicons name={i === 0 ? 'rose' : i === 1 ? 'sunny' : i === 2 ? 'star' : 'leaf'} size={20} color={exercise.color} />
            </View>
            <Text style={gratStyles.flowerLabel}>#{i + 1}</Text>
            {g.trim().length > 0 && <Ionicons name="checkmark-circle" size={18} color={Colors.success} />}
          </View>
          <TextInput
            style={gratStyles.input}
            placeholder="I am grateful for..."
            value={g}
            onChangeText={(text) => { const ng = [...gratitudes]; ng[i] = text; setGratitudes(ng); }}
            multiline
            numberOfLines={2}
            textAlignVertical="top"
            placeholderTextColor={Colors.textLight}
          />
        </View>
      ))}

      <Button title="Plant My Garden" onPress={handleComplete} fullWidth />
    </ScrollView>
  );
}

const gratStyles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.lg },
  backBtn: { position: 'absolute', top: 16, left: 16, padding: Spacing.sm, zIndex: 10 },
  title: { ...Typography.heading1, color: Colors.text, textAlign: 'center', marginTop: 30 },
  subtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center' },
  completedContainer: { flex: 1, padding: Spacing.xl, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  completedTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  completedText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 300 },
  flowerBox: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, gap: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  flowerHeader: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  flowerIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  flowerLabel: { ...Typography.bodySmall, color: Colors.textSecondary, fontWeight: '500', flex: 1 },
  input: { backgroundColor: Colors.background, borderRadius: BorderRadius.md, padding: Spacing.md, ...Typography.body, color: Colors.text, minHeight: 60 },
});

function JournalExercise({ exercise, onBack }: { exercise: any; onBack: () => void }) {
  const [started, setStarted] = useState(false);
  const [journal, setJournal] = useState('');
  const [completed, setCompleted] = useState(false);
  const wordCount = journal.trim().split(/\s+/).filter((w) => w.length > 0).length;

  if (!started) return <ExerciseStartScreen exercise={exercise} onStart={() => setStarted(true)} onBack={onBack} />;

  if (completed) {
    return (
      <View style={journalStyles.completedContainer}>
        <Ionicons name="checkmark-circle" size={80} color={Colors.primary} />
        <Text style={journalStyles.completedTitle}>Entry Saved</Text>
        <Text style={journalStyles.completedText}>You wrote {wordCount} words. Getting it out of your head matters.</Text>
        <Button title="Done" onPress={onBack} fullWidth />
      </View>
    );
  }

  return (
    <ScrollView style={journalStyles.container} contentContainerStyle={[journalStyles.content, { flexGrow: 1 }]}>
      <TouchableOpacity onPress={onBack} style={journalStyles.backBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color={Colors.text} />
      </TouchableOpacity>

      <Text style={journalStyles.title}>Free Write</Text>
      <Text style={journalStyles.subtitle}>No rules. No grammar checks. No one will read this.</Text>

      <View style={journalStyles.area}>
        <TextInput
          style={journalStyles.input}
          placeholder="What's going through your mind right now..."
          value={journal}
          onChangeText={setJournal}
          multiline
          numberOfLines={15}
          textAlignVertical="top"
          placeholderTextColor={Colors.textLight}
          autoFocus
        />
      </View>

      <View style={journalStyles.footer}>
        <Text style={journalStyles.wordCount}>{wordCount} words</Text>
        {journal.length > 20 && <Button title="Save & Close" onPress={() => setCompleted(true)} />}
      </View>
    </ScrollView>
  );
}

const journalStyles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.lg },
  backBtn: { position: 'absolute', top: 16, left: 16, padding: Spacing.sm, zIndex: 10 },
  title: { ...Typography.heading1, color: Colors.text, textAlign: 'center', marginTop: 30 },
  subtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center' },
  completedContainer: { flex: 1, padding: Spacing.xl, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  completedTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  completedText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 300 },
  area: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border },
  input: { padding: Spacing.md, ...Typography.body, color: Colors.text, minHeight: 350 },
  footer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  wordCount: { ...Typography.caption, color: Colors.textLight },
});

function SomaticShakeExercise({ exercise, onBack }: { exercise: any; onBack: () => void }) {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [completed, setCompleted] = useState(false);
  const hapticInterval = useRef<number | null>(null);

  const steps = [
    { label: 'Shake your hands', duration: 20, instruction: 'Shake both hands vigorously. Let the energy flow out through your fingertips.' },
    { label: 'Shake your arms', duration: 20, instruction: 'Shake both arms from the shoulder. Let them flop around freely.' },
    { label: 'Bounce on your feet', duration: 30, instruction: 'Bounce gently like a boxer warming up. Light and rhythmic.' },
    { label: 'Shake everything', duration: 30, instruction: 'Shake your whole body — head, shoulders, everything. Let go completely.' },
    { label: 'Stand still and breathe', duration: 15, instruction: 'Stop. Stand still. Take 3 slow breaths and feel the difference.' },
  ];

  useEffect(() => {
    if (!started || completed) return;
    const currentStep = steps[step];
    setSeconds(currentStep.duration);

    if (step < 4) {
      hapticInterval.current = setInterval(() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }, 500);
    }

    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          if (hapticInterval.current) {
            clearInterval(hapticInterval.current);
            hapticInterval.current = null;
          }
          if (step < steps.length - 1) {
            setStep(step + 1);
          } else {
            setCompleted(true);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      clearInterval(timer);
      if (hapticInterval.current) clearInterval(hapticInterval.current);
    };
  }, [step, started, completed]);

  if (!started) {
    return (
      <ScrollView style={somaticStyles.container} contentContainerStyle={somaticStyles.content}>
        <TouchableOpacity onPress={onBack} style={somaticStyles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <View style={[somaticStyles.iconContainer, { backgroundColor: exercise.color + '20' }]}>
          <Ionicons name="body" size={48} color={exercise.color} />
        </View>
        <Text style={somaticStyles.title}>{exercise.title}</Text>
        <Text style={somaticStyles.subtitle}>Your body stores stress as physical tension. Shaking is your nervous system's natural way to release it. Animals do this instinctively after danger.</Text>
        <View style={somaticStyles.tipBox}>
          <Ionicons name="information-circle" size={20} color={Colors.primary} />
          <Text style={somaticStyles.tipText}>It might feel silly. That is normal. Lions shake after escaping a predator. You can shake after a hard meeting.</Text>
        </View>
        <Button title="Start Shaking" onPress={() => setStarted(true)} fullWidth />
      </ScrollView>
    );
  }

  if (completed) {
    return (
      <View style={somaticStyles.completedContainer}>
        <Ionicons name="checkmark-circle" size={80} color={Colors.success} />
        <Text style={somaticStyles.completedTitle}>Tension Released!</Text>
        <Text style={somaticStyles.completedText}>Notice how your body feels now compared to before. That difference is real — your nervous system just reset itself.</Text>
        <Button title="Done" onPress={onBack} fullWidth />
      </View>
    );
  }

  const currentStep = steps[step];
  const progress = ((currentStep.duration - seconds) / currentStep.duration) * 100;

  return (
    <View style={somaticStyles.activeContainer}>
      <TouchableOpacity onPress={onBack} style={somaticStyles.backBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color={Colors.text} />
      </TouchableOpacity>

      <Text style={somaticStyles.activeTitle}>{currentStep.label}</Text>
      <Text style={somaticStyles.stepLabel}>Step {step + 1} of {steps.length}</Text>

      <View style={somaticStyles.timerCircle}>
        <Text style={somaticStyles.timerText}>{seconds}</Text>
      </View>

      <View style={somaticStyles.progressBg}>
        <View style={[somaticStyles.progressFill, { width: `${progress}%`, backgroundColor: exercise.color }]} />
      </View>

      <Text style={somaticStyles.instruction}>{currentStep.instruction}</Text>

      <Button title="End Early" variant="outline" onPress={onBack} />
    </View>
  );
}

const somaticStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.lg },
  backBtn: { position: 'absolute', top: 16, left: 16, padding: Spacing.sm, zIndex: 10 },
  iconContainer: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 20 },
  title: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  subtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  tipBox: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, backgroundColor: Colors.primary + '08', padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.primary + '20' },
  tipText: { ...Typography.bodySmall, color: Colors.text, flex: 1, lineHeight: 22 },
  activeContainer: { flex: 1, padding: Spacing.lg, alignItems: 'center', justifyContent: 'center', gap: Spacing.xl },
  activeTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center', marginTop: 30 },
  stepLabel: { ...Typography.bodySmall, color: Colors.textSecondary },
  timerCircle: { width: 120, height: 120, borderRadius: 60, backgroundColor: Colors.primary + '15', alignItems: 'center', justifyContent: 'center' },
  timerText: { fontSize: 40, fontWeight: '800', color: Colors.primary },
  progressBg: { width: '80%', height: 8, backgroundColor: Colors.border, borderRadius: BorderRadius.full, overflow: 'hidden' },
  progressFill: { height: 8, borderRadius: BorderRadius.full },
  instruction: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 300, lineHeight: 24 },
  completedContainer: { flex: 1, padding: Spacing.xl, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  completedTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  completedText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 300, lineHeight: 24 },
});

function WorryDumpExercise({ exercise, onBack }: { exercise: any; onBack: () => void }) {
  const [started, setStarted] = useState(false);
  const [worries, setWorries] = useState<string[]>(['']);
  const [released, setReleased] = useState<number[]>([]);
  const [completed, setCompleted] = useState(false);

  if (!started) return <ExerciseStartScreen exercise={exercise} onStart={() => setStarted(true)} onBack={onBack} />;

  const addWorry = (text: string, index: number) => {
    const nw = [...worries];
    nw[index] = text;
    setWorries(nw);
    if (text.length > 0 && index === worries.length - 1) setWorries([...nw, '']);
  };

  const releaseWorry = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setReleased((prev) => [...prev, index]);
  };

  const validCount = worries.filter((w) => w.trim().length > 0).length;

  if (completed) {
    return (
      <View style={worryStyles.completedContainer}>
        <Ionicons name="cloud-outline" size={80} color={Colors.calm} />
        <Text style={worryStyles.completedTitle}>Released {released.length} Worries</Text>
        <Text style={worryStyles.completedText}>They're gone. You don't need to carry them anymore.</Text>
        <Button title="Done" onPress={onBack} fullWidth />
      </View>
    );
  }

  return (
    <ScrollView style={worryStyles.container} contentContainerStyle={[worryStyles.content, { flexGrow: 1 }]}>
      <TouchableOpacity onPress={onBack} style={worryStyles.backBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color={Colors.text} />
      </TouchableOpacity>

      <Text style={worryStyles.title}>Worry Dump</Text>
      <Text style={worryStyles.subtitle}>Write it out. Then release it.</Text>

      {worries.map((w, i) => (
        <View key={i} style={[worryStyles.bubble, released.includes(i) && worryStyles.bubbleReleased]}>
          <View style={worryStyles.bubbleLeft}>
            <Ionicons name={released.includes(i) ? 'cloud' : 'cloud-outline'} size={20} color={released.includes(i) ? Colors.calm : Colors.textLight} />
            <TextInput
              style={[worryStyles.input, released.includes(i) && worryStyles.inputReleased]}
              placeholder={`Worry ${i + 1}...`}
              value={w}
              onChangeText={(text) => addWorry(text, i)}
              editable={!released.includes(i)}
              placeholderTextColor={Colors.textLight}
            />
          </View>
          {w.trim().length > 0 && !released.includes(i) && (
            <TouchableOpacity onPress={() => releaseWorry(i)} activeOpacity={0.7} style={worryStyles.releaseBtn}>
              <Ionicons name="arrow-up-circle" size={32} color={Colors.calm} />
            </TouchableOpacity>
          )}
        </View>
      ))}

      {validCount > 0 && <Button title="Let It All Go" onPress={() => setCompleted(true)} fullWidth />}
    </ScrollView>
  );
}

const worryStyles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.md },
  backBtn: { position: 'absolute', top: 16, left: 16, padding: Spacing.sm, zIndex: 10 },
  title: { ...Typography.heading1, color: Colors.text, textAlign: 'center', marginTop: 30 },
  subtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', marginBottom: Spacing.md },
  completedContainer: { flex: 1, padding: Spacing.xl, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  completedTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  completedText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 300 },
  bubble: { flexDirection: 'row', alignItems: 'center', backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.sm, gap: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  bubbleReleased: { opacity: 0.4, borderColor: Colors.calm },
  bubbleLeft: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  input: { flex: 1, ...Typography.body, color: Colors.text, padding: Spacing.sm, minHeight: 44 },
  inputReleased: { textDecorationLine: 'line-through', color: Colors.textLight },
  releaseBtn: { padding: 4 },
});

function GuidedExercise({ exercise, onBack }: { exercise: any; onBack: () => void }) {
  const [started, setStarted] = useState(false);
  const [step, setStep] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [narration, setNarration] = useState(false);

  const contentMap: Record<string, string[]> = {
    '5': [
      'Look around right now. Name 5 things you can SEE. Really notice them — their colors, shapes, textures.',
      'Now, name 4 things you can TOUCH. Feel your clothes, the surface beneath you, the air on your skin.',
      'Listen carefully. Name 3 things you can HEAR. Even the quietest sounds count.',
      'Name 2 things you can SMELL. Take a deep breath and notice the air.',
      'Name 1 thing you can TASTE. Coffee, toothpaste, or just the taste in your mouth.',
      'Done. You just anchored yourself in the present moment. Notice how you feel.',
    ],
    '6': [
      'Close your eyes or soften your gaze. Take 3 deep breaths. In... hold... out.',
      'Start at your head. Notice any tension in your forehead, jaw, temples. Let it soften.',
      'Move to your shoulders and neck. Drop them down. Let gravity do the work.',
      'Arms and hands. Unclench your fists. Let them rest heavy.',
      'Chest and stomach. Feel your breath moving naturally. Do not control it.',
      'Legs and feet. Feel them connected to the ground. Notice the support beneath you.',
      'One more deep breath. Notice how your body feels different than when you started.',
    ],
    '9': [
      'Get comfortable. We will tense and release each muscle group. Ready?',
      'FEET: Curl your toes tight. Hold 5 seconds... RELEASE. Feel the difference.',
      'LEGS: Flex your calves and thighs. Tight... tighter... RELEASE.',
      'STOMACH: Pull your stomach in. Hold... and let go completely.',
      'HANDS: Make tight fists. Squeeze hard... and open wide.',
      'ARMS: Flex your biceps. Hold... and drop them.',
      'FACE: Scrunch everything — eyes, nose, mouth. Tight... and smooth.',
      'Deep breath. Scan your body. Notice the calm that remains.',
    ],
    '10': [
      'Start walking. Feel your phone in your pocket and just walk.',
      'Notice your feet. Heel... sole... toe. Step by step.',
      'Look around. Notice things you usually miss — colors, details, light.',
      'Listen. Let sounds come and go without judging them.',
      'Feel the air on your skin. Temperature? Breeze? Sun?',
      'Notice your breath. Fast or slow? Deep or shallow?',
      'Mind wandered? Good. That is normal. Bring it back to your feet.',
      'End with 3 deep breaths. Thank yourself for showing up.',
    ],
  };

  const steps = contentMap[exercise.id] || ['Take a few deep breaths. Notice how your body feels.'];

  useEffect(() => {
    if (narration && started && !completed) {
      Speech.speak(steps[step], { rate: 0.7, pitch: 0.9, language: 'en' });
      return () => { Speech.stop(); };
    }
  }, [step, narration, started, completed]);

  const handleNext = () => {
    if (narration) Speech.stop();
    if (step < steps.length - 1) {
      setStep(step + 1);
    } else {
      setCompleted(true);
    }
  };

  if (!started) {
    const isBodyScan = exercise.id === '6';
    return (
      <ScrollView style={guidedStyles.container} contentContainerStyle={guidedStyles.startContent}>
        <TouchableOpacity onPress={onBack} style={guidedStyles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <View style={[guidedStyles.iconContainer, { backgroundColor: exercise.color + '20' }]}>
          <Ionicons name={exercise.id === '5' ? 'eye' : exercise.id === '6' ? 'body' : exercise.id === '9' ? 'fitness' : 'walk'} size={48} color={exercise.color} />
        </View>
        <Text style={guidedStyles.startTitle}>{exercise.title}</Text>
        <Text style={guidedStyles.startSubtitle}>Follow along step by step at your own pace.</Text>
        {isBodyScan && (
          <View style={guidedStyles.narrationSection}>
            <Text style={guidedStyles.narrationLabel}>How would you like to follow along?</Text>
            <TouchableOpacity
              style={[guidedStyles.narrationOption, narration && guidedStyles.narrationOptionSelected]}
              onPress={() => setNarration(true)}
              activeOpacity={0.7}
            >
              <Ionicons name="volume-high" size={24} color={narration ? '#FFFFFF' : Colors.primary} />
              <Text style={[guidedStyles.narrationOptionText, narration && guidedStyles.narrationOptionTextSelected]}>Listen (narrated)</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[guidedStyles.narrationOption, !narration && guidedStyles.narrationOptionSelected]}
              onPress={() => setNarration(false)}
              activeOpacity={0.7}
            >
              <Ionicons name="reader" size={24} color={!narration ? '#FFFFFF' : Colors.primary} />
              <Text style={[guidedStyles.narrationOptionText, !narration && guidedStyles.narrationOptionTextSelected]}>Read</Text>
            </TouchableOpacity>
          </View>
        )}
        <Button title="Start" onPress={() => setStarted(true)} fullWidth />
      </ScrollView>
    );
  }

  if (completed) {
    Speech.stop();
    return (
      <View style={guidedStyles.completedContainer}>
        <Ionicons name="checkmark-circle" size={80} color={Colors.success} />
        <Text style={guidedStyles.completedTitle}>Session Complete</Text>
        <Text style={guidedStyles.completedText}>You gave yourself {exercise.duration} minutes of peace. That matters more than you think.</Text>
        <Button title="Done" onPress={onBack} fullWidth />
      </View>
    );
  }

  return (
    <View style={guidedStyles.container}>
      <TouchableOpacity onPress={onBack} style={guidedStyles.backBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color={Colors.text} />
      </TouchableOpacity>

      <View style={guidedStyles.progressArea}>
        <Text style={guidedStyles.progressLabel}>Step {step + 1} of {steps.length}</Text>
        <View style={guidedStyles.progressBarBg}>
          <View style={[guidedStyles.progressBarFill, { width: `${((step + 1) / steps.length) * 100}%` }]} />
        </View>
      </View>

      <View style={guidedStyles.stepContent}>
        <Text style={guidedStyles.stepText}>{steps[step]}</Text>
      </View>

      <View style={guidedStyles.buttons}>
        {step > 0 && <Button title="Back" variant="outline" onPress={() => { if (narration) Speech.stop(); setStep(step - 1); }} />}
        {step < steps.length - 1 ? (
          <Button title="Next" onPress={handleNext} />
        ) : (
          <Button title="Complete" onPress={handleNext} />
        )}
      </View>
    </View>
  );
}

const guidedStyles = StyleSheet.create({
  container: { flex: 1, padding: Spacing.lg, gap: Spacing.xl },
  startContent: { padding: Spacing.lg, gap: Spacing.lg },
  backBtn: { position: 'absolute', top: 16, left: 16, padding: Spacing.sm, zIndex: 10 },
  iconContainer: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 20 },
  startTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  startSubtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  narrationSection: { gap: Spacing.sm },
  narrationLabel: { ...Typography.heading3, color: Colors.text, textAlign: 'center' },
  narrationOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface },
  narrationOptionSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  narrationOptionText: { ...Typography.button, color: Colors.primary },
  narrationOptionTextSelected: { color: '#FFFFFF' },
  progressArea: { marginTop: 30, gap: Spacing.sm },
  progressLabel: { ...Typography.bodySmall, color: Colors.textSecondary, fontWeight: '500' },
  progressBarBg: { height: 6, backgroundColor: Colors.border, borderRadius: BorderRadius.full, overflow: 'hidden' },
  progressBarFill: { height: 6, backgroundColor: Colors.primary, borderRadius: BorderRadius.full },
  stepContent: { flex: 1, backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, padding: Spacing.xl, justifyContent: 'center', borderWidth: 1, borderColor: Colors.border },
  stepText: { ...Typography.heading3, color: Colors.text, lineHeight: 32, textAlign: 'center' },
  buttons: { flexDirection: 'row', gap: Spacing.sm },
  completedContainer: { flex: 1, padding: Spacing.xl, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  completedTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  completedText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 300, lineHeight: 24 },
});

function PhysiologicalSighExercise({ exercise, onBack }: { exercise: any; onBack: () => void }) {
  const [started, setStarted] = useState(false);
  const [phase, setPhase] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const phases = [
    { label: 'Inhale deeply', duration: 3, targetScale: 1.5 },
    { label: 'Quick sniff', duration: 1, targetScale: 1.7 },
    { label: 'Long exhale', duration: 7, targetScale: 0.8 },
  ];

  useEffect(() => {
    if (!started || completed) return;
    const currentPhase = phases[phase];
    setSeconds(currentPhase.duration);

    Animated.timing(scaleAnim, {
      toValue: currentPhase.targetScale,
      duration: currentPhase.duration * 1000,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: true,
    }).start();

    const timer = setInterval(() => {
      setSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          const nextPhase = (phase + 1) % 3;
          if (nextPhase === 0) {
            const newCycle = cycle + 1;
            if (newCycle >= 5) {
              setCompleted(true);
              return 0;
            }
            setCycle(newCycle);
          }
          setPhase(nextPhase);
          return phases[nextPhase].duration;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [phase, started, completed]);

  if (!started) {
    return (
      <ScrollView style={sighStyles.container} contentContainerStyle={sighStyles.content}>
        <TouchableOpacity onPress={onBack} style={sighStyles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <View style={[sighStyles.iconContainer, { backgroundColor: exercise.color + '20' }]}>
          <Ionicons name="water" size={48} color={exercise.color} />
        </View>
        <Text style={sighStyles.title}>{exercise.title}</Text>
        <Text style={sighStyles.subtitle}>The fastest way to calm your nervous system. Discovered by Stanford researchers, this double-inhale technique activates your parasympathetic response instantly.</Text>
        <View style={sighStyles.tipBox}>
          <Ionicons name="information-circle" size={20} color={Colors.primary} />
          <Text style={sighStyles.tipText}>Double inhale through your nose, then a long slow exhale through your mouth. The long exhale is what triggers calm.</Text>
        </View>
        <Button title="Start" onPress={() => setStarted(true)} fullWidth />
      </ScrollView>
    );
  }

  if (completed) {
    return (
      <View style={sighStyles.completedContainer}>
        <Ionicons name="checkmark-circle" size={80} color={Colors.success} />
        <Text style={sighStyles.completedTitle}>Calm Achieved</Text>
        <Text style={sighStyles.completedText}>You completed 5 physiological sighs. Your nervous system has shifted into rest mode. Notice the difference.</Text>
        <Button title="Done" onPress={onBack} fullWidth />
      </View>
    );
  }

  const currentPhase = phases[phase];

  return (
    <View style={sighStyles.activeContainer}>
      <TouchableOpacity onPress={onBack} style={sighStyles.backBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color={Colors.text} />
      </TouchableOpacity>
      <Text style={sighStyles.activeTitle}>{exercise.title}</Text>
      <Text style={sighStyles.cycleLabel}>Cycle {cycle + 1} of 5</Text>
      <View style={sighStyles.circleArea}>
        <Animated.View style={[sighStyles.outerCircle, { transform: [{ scale: scaleAnim }], backgroundColor: exercise.color + '40' }]}>
          <View style={[sighStyles.innerCircle, { backgroundColor: exercise.color }]}>
            <Text style={sighStyles.phaseLabel}>{currentPhase.label}</Text>
            <Text style={sighStyles.countdown}>{seconds}</Text>
          </View>
        </Animated.View>
      </View>
      <View style={sighStyles.phaseDots}>
        {phases.map((p, i) => (
          <View key={i} style={[sighStyles.phaseDot, i === phase && sighStyles.phaseDotActive, { backgroundColor: i === phase ? exercise.color : Colors.border }]} />
        ))}
      </View>
      <Text style={sighStyles.hint}>Follow the circle. Double inhale, long exhale.</Text>
      <Button title="End Early" variant="outline" onPress={onBack} />
    </View>
  );
}

const sighStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.lg },
  backBtn: { position: 'absolute', top: 16, left: 16, padding: Spacing.sm, zIndex: 10 },
  iconContainer: { width: 96, height: 96, borderRadius: 48, alignItems: 'center', justifyContent: 'center', alignSelf: 'center', marginTop: 20 },
  title: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  subtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  tipBox: { flexDirection: 'row', alignItems: 'flex-start', gap: Spacing.sm, backgroundColor: Colors.primary + '08', padding: Spacing.md, borderRadius: BorderRadius.lg, borderWidth: 1, borderColor: Colors.primary + '20' },
  tipText: { ...Typography.bodySmall, color: Colors.text, flex: 1, lineHeight: 22 },
  activeContainer: { flex: 1, padding: Spacing.lg, alignItems: 'center', justifyContent: 'center', gap: Spacing.xl },
  activeTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center', marginTop: 30 },
  cycleLabel: { ...Typography.bodySmall, color: Colors.textSecondary },
  circleArea: { width: 240, height: 240, alignItems: 'center', justifyContent: 'center' },
  outerCircle: { width: 200, height: 200, borderRadius: 100, alignItems: 'center', justifyContent: 'center' },
  innerCircle: { width: 100, height: 100, borderRadius: 50, alignItems: 'center', justifyContent: 'center', gap: 4 },
  phaseLabel: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
  countdown: { fontSize: 28, fontWeight: '800', color: '#FFFFFF' },
  phaseDots: { flexDirection: 'row', gap: Spacing.sm },
  phaseDot: { width: 12, height: 12, borderRadius: 6 },
  phaseDotActive: { width: 36, borderRadius: 6 },
  hint: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center' },
  completedContainer: { flex: 1, padding: Spacing.xl, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  completedTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  completedText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 300, lineHeight: 24 },
});

function SelfCompassionLetterExercise({ exercise, onBack }: { exercise: any; onBack: () => void }) {
  const [step, setStep] = useState(0);
  const [struggle, setStruggle] = useState('');
  const [letter, setLetter] = useState('');
  const [completed, setCompleted] = useState(false);

  if (completed) {
    return (
      <View style={letterStyles.completedContainer}>
        <Ionicons name="mail" size={80} color={Colors.accent} />
        <Text style={letterStyles.completedTitle}>Letter Written</Text>
        <Text style={letterStyles.completedText}>You just gave yourself the compassion you deserve. Come back and re-read this whenever you need it.</Text>
        <Button title="Done" onPress={onBack} fullWidth />
      </View>
    );
  }

  if (step === 0) {
    return (
      <ScrollView style={letterStyles.container} contentContainerStyle={[letterStyles.content, { flexGrow: 1 }]}>
        <TouchableOpacity onPress={onBack} style={letterStyles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={letterStyles.title}>{exercise.title}</Text>
        <Text style={letterStyles.subtitle}>Think about something you are being hard on yourself about right now.</Text>
        <Text style={letterStyles.stepLabel}>Step 1: What are you struggling with?</Text>
        <TextInput
          style={letterStyles.input}
          placeholder="I'm being hard on myself because..."
          value={struggle}
          onChangeText={setStruggle}
          multiline
          numberOfLines={3}
          textAlignVertical="top"
          placeholderTextColor={Colors.textLight}
        />
        <Text style={letterStyles.charCount}>{struggle.length}/200</Text>
        <Button title="Continue" onPress={() => struggle.trim() && setStep(1)} disabled={!struggle.trim()} fullWidth />
      </ScrollView>
    );
  }

  if (step === 1) {
    return (
      <ScrollView style={letterStyles.container} contentContainerStyle={[letterStyles.content, { flexGrow: 1 }]}>
        <TouchableOpacity onPress={onBack} style={letterStyles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={letterStyles.title}>Write with Compassion</Text>
        <Text style={letterStyles.subtitle}>Imagine your closest, most compassionate friend knows about this. They love you completely. Write what they would say to you.</Text>
        <Text style={letterStyles.stepLabel}>Step 2: Your compassionate letter</Text>
        <TextInput
          style={letterStyles.inputLarge}
          placeholder="Dear you, I want you to know..."
          value={letter}
          onChangeText={setLetter}
          multiline
          numberOfLines={8}
          textAlignVertical="top"
          placeholderTextColor={Colors.textLight}
        />
        <Text style={letterStyles.charCount}>{letter.length}/500</Text>
        <Button title="Read My Letter" onPress={() => letter.trim() && setStep(2)} disabled={!letter.trim()} fullWidth />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={letterStyles.container} contentContainerStyle={[letterStyles.content, { flexGrow: 1 }]}>
      <TouchableOpacity onPress={onBack} style={letterStyles.backBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color={Colors.text} />
      </TouchableOpacity>
      <Text style={letterStyles.readTitle}>Your Letter</Text>
      <View style={letterStyles.letterCard}>
        <Text style={letterStyles.letterText}>{letter}</Text>
      </View>
      <Text style={letterStyles.readHint}>Read it again. This is the voice you deserve to hear from yourself.</Text>
      <Button title="I'm Done" onPress={() => setCompleted(true)} fullWidth />
    </ScrollView>
  );
}

const letterStyles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.lg },
  backBtn: { position: 'absolute', top: 16, left: 16, padding: Spacing.sm, zIndex: 10 },
  title: { ...Typography.heading1, color: Colors.text, textAlign: 'center', marginTop: 30 },
  subtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  stepLabel: { ...Typography.heading3, color: Colors.text },
  input: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, ...Typography.body, color: Colors.text, minHeight: 80, borderWidth: 1, borderColor: Colors.border },
  inputLarge: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, ...Typography.body, color: Colors.text, minHeight: 200, borderWidth: 1, borderColor: Colors.border },
  charCount: { ...Typography.caption, color: Colors.textLight, textAlign: 'right' },
  readTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center', marginTop: 30 },
  letterCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, padding: Spacing.xl, borderWidth: 1, borderColor: Colors.accent + '30' },
  letterText: { ...Typography.body, color: Colors.text, lineHeight: 26, fontStyle: 'italic' },
  readHint: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  completedContainer: { flex: 1, padding: Spacing.xl, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  completedTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  completedText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 300, lineHeight: 24 },
});

function CognitiveDefusionExercise({ exercise, onBack }: { exercise: any; onBack: () => void }) {
  const [step, setStep] = useState(0);
  const [thought, setThought] = useState('');
  const [completed, setCompleted] = useState(false);

  if (completed) {
    return (
      <View style={defusionStyles.completedContainer}>
        <Ionicons name="checkmark-circle" size={80} color={Colors.success} />
        <Text style={defusionStyles.completedTitle}>Distance Created</Text>
        <Text style={defusionStyles.completedText}>The thought is the same. But you are not inside it anymore. You are watching it. That is the shift.</Text>
        <Button title="Done" onPress={onBack} fullWidth />
      </View>
    );
  }

  if (step === 0) {
    return (
      <ScrollView style={defusionStyles.container} contentContainerStyle={[defusionStyles.content, { flexGrow: 1 }]}>
        <TouchableOpacity onPress={onBack} style={defusionStyles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={defusionStyles.title}>{exercise.title}</Text>
        <Text style={defusionStyles.subtitle}>Create distance from a distressing thought using ACT (Acceptance and Commitment Therapy).</Text>
        <Text style={defusionStyles.stepLabel}>Step 1: What thought has been bothering you?</Text>
        <TextInput
          style={defusionStyles.input}
          placeholder="I'm not good enough..."
          value={thought}
          onChangeText={setThought}
          multiline
          numberOfLines={2}
          textAlignVertical="top"
          placeholderTextColor={Colors.textLight}
        />
        <Button title="Continue" onPress={() => thought.trim() && setStep(1)} disabled={!thought.trim()} fullWidth />
      </ScrollView>
    );
  }

  if (step === 1) {
    return (
      <View style={defusionStyles.container}>
        <TouchableOpacity onPress={onBack} style={defusionStyles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={defusionStyles.stepLabel}>Step 2: Notice how it feels</Text>
        <View style={defusionStyles.rawThoughtCard}>
          <Text style={defusionStyles.rawThought}>{thought}</Text>
        </View>
        <Text style={defusionStyles.hint}>Read it back. Notice the weight of it.</Text>
        <Button title="Continue" onPress={() => setStep(2)} fullWidth />
      </View>
    );
  }

  if (step === 2) {
    return (
      <ScrollView style={defusionStyles.container} contentContainerStyle={[defusionStyles.content, { flexGrow: 1 }]}>
        <TouchableOpacity onPress={onBack} style={defusionStyles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={defusionStyles.stepLabel}>Step 3: Reframe it</Text>
        <Text style={defusionStyles.instruction}>Type: "I notice I am having the thought that..."</Text>
        <View style={defusionStyles.reframeCard}>
          <Text style={defusionStyles.reframePrefix}>I notice I am having the thought that </Text>
          <TextInput
            style={defusionStyles.reframeInput}
            value={thought}
            onChangeText={setThought}
            multiline
            placeholderTextColor={Colors.textLight}
          />
        </View>
        <Button title="Continue" onPress={() => setStep(3)} fullWidth />
      </ScrollView>
    );
  }

  return (
    <View style={defusionStyles.container}>
      <TouchableOpacity onPress={onBack} style={defusionStyles.backBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color={Colors.text} />
      </TouchableOpacity>
      <Text style={defusionStyles.stepLabel}>Step 4: Add acceptance</Text>
      <View style={defusionStyles.defusedCard}>
        <Text style={defusionStyles.defusedText}>
          I notice I am having the thought that {thought}
        </Text>
        <Text style={defusionStyles.defusedSuffix}>...and that's okay. Thoughts are not facts.</Text>
      </View>
      <Text style={defusionStyles.hint}>Notice the difference. The thought is the same. But you are not inside it anymore.</Text>
      <Button title="Complete" onPress={() => setCompleted(true)} fullWidth />
    </View>
  );
}

const defusionStyles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.lg },
  backBtn: { position: 'absolute', top: 16, left: 16, padding: Spacing.sm, zIndex: 10 },
  title: { ...Typography.heading1, color: Colors.text, textAlign: 'center', marginTop: 30 },
  subtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  stepLabel: { ...Typography.heading3, color: Colors.text, textAlign: 'center', marginTop: 40, marginBottom: Spacing.lg },
  input: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, ...Typography.body, color: Colors.text, minHeight: 60, borderWidth: 1, borderColor: Colors.border },
  rawThoughtCard: { padding: Spacing.xl, alignItems: 'center' },
  rawThought: { fontSize: 24, fontWeight: '800', color: Colors.error, textAlign: 'center', lineHeight: 36 },
  hint: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, paddingHorizontal: Spacing.lg },
  instruction: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center' },
  reframeCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.lg, flexDirection: 'row', flexWrap: 'wrap', gap: 4, borderWidth: 1, borderColor: Colors.border },
  reframePrefix: { ...Typography.body, color: Colors.textSecondary },
  reframeInput: { ...Typography.body, color: Colors.text, flex: 1, minWidth: 100 },
  defusedCard: { padding: Spacing.xl, alignItems: 'center', backgroundColor: Colors.calm + '10', borderRadius: BorderRadius.xl, marginHorizontal: Spacing.lg },
  defusedText: { ...Typography.heading3, color: Colors.text, textAlign: 'center', lineHeight: 30, marginBottom: Spacing.sm },
  defusedSuffix: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', fontStyle: 'italic' },
  completedContainer: { flex: 1, padding: Spacing.xl, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  completedTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  completedText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 300, lineHeight: 24 },
});

function BehavioralActivationExercise({ exercise, onBack }: { exercise: any; onBack: () => void }) {
  const [step, setStep] = useState(0);
  const [category, setCategory] = useState('');
  const [action, setAction] = useState('');
  const [timerSeconds, setTimerSeconds] = useState(300);
  const [timerRunning, setTimerRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [didIt, setDidIt] = useState<boolean | null>(null);

  const categories = [
    { id: 'body', label: 'Body', icon: 'barbell' },
    { id: 'mind', label: 'Mind', icon: 'puzzle' },
    { id: 'work', label: 'Work', icon: 'briefcase' },
    { id: 'relationships', label: 'Relationships', icon: 'people' },
    { id: 'home', label: 'Home', icon: 'home' },
    { id: 'joy', label: 'Joy', icon: 'happy' },
  ];

  const suggestions: Record<string, string[]> = {
    body: ['Drink a glass of water', 'Do 5 stretches', 'Open a window for fresh air'],
    mind: ['Write 3 lines in a journal', 'Read 2 pages of a book', 'Listen to one song mindfully'],
    work: ['Clear your email inbox', 'Write one sentence of that task', 'Organize your desk'],
    relationships: ['Text someone you care about', 'Send a thank-you message', 'Call a friend for 2 minutes'],
    home: ['Tidy one surface', 'Make your bed', 'Water one plant'],
    joy: ['Step outside for 1 minute', 'Look at something beautiful', 'Do something you loved as a kid'],
  };

  useEffect(() => {
    if (!timerRunning || timerSeconds <= 0) return;
    const timer = setInterval(() => {
      setTimerSeconds((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setTimerRunning(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timerRunning, timerSeconds]);

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return `${m}:${sec.toString().padStart(2, '0')}`;
  };

  if (completed) {
    return (
      <View style={activationStyles.completedContainer}>
        {didIt ? (
          <>
            <Ionicons name="checkmark-circle" size={80} color={Colors.success} />
            <Text style={activationStyles.completedTitle}>That's momentum</Text>
            <Text style={activationStyles.completedText}>One step is how everything starts. You showed up for yourself today.</Text>
          </>
        ) : (
          <>
            <Ionicons name="hourglass" size={80} color={Colors.warning} />
            <Text style={activationStyles.completedTitle}>That's okay</Text>
            <Text style={activationStyles.completedText}>The fact that you considered it is still something. Try a smaller version — even 30 seconds counts.</Text>
          </>
        )}
        <Button title="Done" onPress={onBack} fullWidth />
      </View>
    );
  }

  if (step === 3 && timerRunning === false && timerSeconds < 300) {
    return (
      <View style={activationStyles.container}>
        <TouchableOpacity onPress={onBack} style={activationStyles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={activationStyles.stepLabel}>Did you do it?</Text>
        <Text style={activationStyles.actionReminder}>{action}</Text>
        <View style={activationStyles.buttonRow}>
          <Button title="Yes, I did it" onPress={() => { setDidIt(true); setCompleted(true); }} fullWidth />
          <Button title="Not yet" variant="outline" onPress={() => { setDidIt(false); setCompleted(true); }} fullWidth />
        </View>
      </View>
    );
  }

  if (step === 3) {
    return (
      <View style={activationStyles.container}>
        <TouchableOpacity onPress={onBack} style={activationStyles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={activationStyles.stepLabel}>Commit to it</Text>
        <Text style={activationStyles.timerText}>{formatTime(timerSeconds)}</Text>
        <Text style={activationStyles.timerLabel}>5-minute timer</Text>
        <Button title={timerRunning ? 'Timer Running...' : 'Start Timer'} onPress={() => setTimerRunning(true)} disabled={timerRunning} fullWidth />
        <Button title="I already did it" variant="outline" onPress={() => { setTimerRunning(false); setTimerSeconds(0); }} fullWidth />
      </View>
    );
  }

  if (step === 1) {
    return (
      <ScrollView style={activationStyles.container} contentContainerStyle={[activationStyles.content, { flexGrow: 1 }]}>
        <TouchableOpacity onPress={onBack} style={activationStyles.backBtn} activeOpacity={0.7}>
          <Ionicons name="arrow-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <Text style={activationStyles.stepLabel}>Smallest action in the next 5 minutes?</Text>
        <Text style={activationStyles.suggestionsLabel}>Suggestions:</Text>
        {suggestions[category]?.map((s, i) => (
          <TouchableOpacity
            key={i}
            style={activationStyles.suggestionBtn}
            onPress={() => { setAction(s); setStep(2); }}
            activeOpacity={0.7}
          >
            <Ionicons name="checkmark-circle" size={18} color={Colors.success} />
            <Text style={activationStyles.suggestionText}>{s}</Text>
          </TouchableOpacity>
        ))}
        <Text style={activationStyles.orLabel}>Or type your own:</Text>
        <TextInput
          style={activationStyles.input}
          placeholder="I will..."
          value={action}
          onChangeText={setAction}
          multiline
          placeholderTextColor={Colors.textLight}
        />
        <Button title="Continue" onPress={() => action.trim() && setStep(2)} disabled={!action.trim()} fullWidth />
      </ScrollView>
    );
  }

  return (
    <ScrollView style={activationStyles.container} contentContainerStyle={[activationStyles.content, { flexGrow: 1 }]}>
      <TouchableOpacity onPress={onBack} style={activationStyles.backBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={24} color={Colors.text} />
      </TouchableOpacity>
      <Text style={activationStyles.title}>{exercise.title}</Text>
      <Text style={activationStyles.subtitle}>Action comes before motivation. Pick one area that matters to you right now.</Text>
      <Text style={activationStyles.stepLabel}>Pick one area:</Text>
      <View style={activationStyles.catGrid}>
        {categories.map((cat) => (
          <TouchableOpacity
            key={cat.id}
            style={[activationStyles.catTile, category === cat.id && activationStyles.catTileSelected]}
            onPress={() => { setCategory(cat.id); setStep(1); }}
            activeOpacity={0.7}
          >
            <Ionicons name={cat.icon as any} size={24} color={category === cat.id ? '#FFFFFF' : Colors.primary} />
            <Text style={[activationStyles.catLabel, category === cat.id && activationStyles.catLabelSelected]}>{cat.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const activationStyles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: Spacing.lg, gap: Spacing.lg },
  backBtn: { position: 'absolute', top: 16, left: 16, padding: Spacing.sm, zIndex: 10 },
  title: { ...Typography.heading1, color: Colors.text, textAlign: 'center', marginTop: 30 },
  subtitle: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  stepLabel: { ...Typography.heading3, color: Colors.text, textAlign: 'center', marginTop: 40, marginBottom: Spacing.lg },
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm, justifyContent: 'center' },
  catTile: { width: 100, height: 100, borderRadius: BorderRadius.lg, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', gap: Spacing.xs },
  catTileSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  catLabel: { ...Typography.bodySmall, color: Colors.text },
  catLabelSelected: { color: '#FFFFFF', fontWeight: '600' },
  suggestionsLabel: { ...Typography.heading3, color: Colors.text },
  suggestionBtn: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, borderWidth: 1, borderColor: Colors.border },
  suggestionText: { ...Typography.body, color: Colors.text, flex: 1 },
  orLabel: { ...Typography.caption, color: Colors.textLight, textAlign: 'center' },
  input: { backgroundColor: Colors.surface, borderRadius: BorderRadius.md, padding: Spacing.md, ...Typography.body, color: Colors.text, minHeight: 60, borderWidth: 1, borderColor: Colors.border },
  timerText: { fontSize: 56, fontWeight: '800', color: Colors.primary, textAlign: 'center', marginTop: 60 },
  timerLabel: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center' },
  actionReminder: { ...Typography.heading3, color: Colors.text, textAlign: 'center', marginBottom: Spacing.xl, paddingHorizontal: Spacing.lg },
  buttonRow: { gap: Spacing.sm, paddingHorizontal: Spacing.lg },
  completedContainer: { flex: 1, padding: Spacing.xl, alignItems: 'center', justifyContent: 'center', gap: Spacing.lg },
  completedTitle: { ...Typography.heading1, color: Colors.text, textAlign: 'center' },
  completedText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', maxWidth: 300, lineHeight: 24 },
});

export default function ExercisesScreen() {
  const [selectedExercise, setSelectedExercise] = useState<any>(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const insets = useSafeAreaInsets();

  const filtered = getExercisesByCategory(activeCategory);

  const renderExercise = (ex: any) => {
    switch (ex.type) {
      case 'breathing': return <BreathingExercise exercise={ex} onBack={() => setSelectedExercise(null)} />;
      case 'physiological_sigh': return <PhysiologicalSighExercise exercise={ex} onBack={() => setSelectedExercise(null)} />;
      case 'gratitude': return <GratitudeExercise exercise={ex} onBack={() => setSelectedExercise(null)} />;
      case 'journal': return <JournalExercise exercise={ex} onBack={() => setSelectedExercise(null)} />;
      case 'somatic': return <SomaticShakeExercise exercise={ex} onBack={() => setSelectedExercise(null)} />;
      case 'letter': return <SelfCompassionLetterExercise exercise={ex} onBack={() => setSelectedExercise(null)} />;
      case 'defusion': return <CognitiveDefusionExercise exercise={ex} onBack={() => setSelectedExercise(null)} />;
      case 'activation': return <BehavioralActivationExercise exercise={ex} onBack={() => setSelectedExercise(null)} />;
      case 'interactive':
        if (ex.id === '8') return <WorryDumpExercise exercise={ex} onBack={() => setSelectedExercise(null)} />;
        return <GuidedExercise exercise={ex} onBack={() => setSelectedExercise(null)} />;
      default: return <GuidedExercise exercise={ex} onBack={() => setSelectedExercise(null)} />;
    }
  };

  const getCategoryIcon = (id: string) => {
    const map: Record<string, any> = { all: 'apps', calm: 'leaf', joy: 'happy', energy: 'flash', relaxation: 'water', reflection: 'eye' };
    return map[id] || 'apps';
  };

  const getExerciseIcon = (id: string) => {
    const map: Record<string, any> = { '1': 'leaf', '11': 'water', '2': 'flower', '3': 'create', '4': 'body', '5': 'globe', '6': 'body', '7': 'mail', '8': 'cloud', '9': 'fitness', '10': 'walk', '12': 'lock-open', '13': 'rocket' };
    return map[id] || 'leaf';
  };

  if (selectedExercise) {
    return <SafeAreaView style={styles.safe}>{renderExercise(selectedExercise)}</SafeAreaView>;
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView style={styles.container} contentContainerStyle={{ padding: Spacing.lg, paddingBottom: insets.bottom + 20, gap: Spacing.md }} keyboardShouldPersistTaps="always">
        <View style={styles.header}>
          <Text style={styles.title}>Exercises</Text>
          <Text style={styles.subtitle}>Interactive tools for your wellbeing</Text>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll}>
          <View style={styles.categoryRow}>
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat.id}
                style={[styles.category, activeCategory === cat.id && styles.categoryActive]}
                onPress={() => setActiveCategory(cat.id)}
                activeOpacity={0.7}
              >
                <Ionicons name={getCategoryIcon(cat.id) as any} size={16} color={activeCategory === cat.id ? Colors.primary : Colors.textSecondary} />
                <Text style={[styles.categoryLabel, activeCategory === cat.id && styles.categoryLabelActive]}>
                  {cat.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>

        <View style={styles.grid}>
          {filtered.map((exercise) => (
            <TouchableOpacity
              key={exercise.id}
              style={[styles.gridCard, { width: CARD_WIDTH }]}
              onPress={() => setSelectedExercise(exercise)}
              activeOpacity={0.8}
            >
              <View style={[styles.gridIcon, { backgroundColor: exercise.color + '20' }]}>
                <Ionicons name={getExerciseIcon(exercise.id) as any} size={24} color={exercise.color} />
              </View>
              <Text style={styles.gridTitle} numberOfLines={2}>{exercise.title}</Text>
              <Text style={styles.gridDesc} numberOfLines={2}>{exercise.description}</Text>
              <View style={styles.gridMeta}>
                <Text style={styles.gridDuration}>{exercise.duration} min</Text>
                <Ionicons name="arrow-forward" size={16} color={Colors.textSecondary} />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg, gap: Spacing.md },
  header: {},
  title: { ...Typography.heading1, color: Colors.text },
  subtitle: { ...Typography.body, color: Colors.textSecondary },
  categoryScroll: { marginHorizontal: -Spacing.lg, paddingHorizontal: Spacing.lg },
  categoryRow: { flexDirection: 'row', gap: Spacing.sm },
  category: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  categoryActive: { borderColor: Colors.primary, backgroundColor: Colors.primary + '15' },
  categoryLabel: { ...Typography.caption, color: Colors.textSecondary },
  categoryLabelActive: { color: Colors.primary, fontWeight: '600' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  gridCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.lg, padding: Spacing.md, gap: Spacing.sm, borderWidth: 1, borderColor: Colors.border },
  gridIcon: { width: 44, height: 44, borderRadius: BorderRadius.md, alignItems: 'center', justifyContent: 'center' },
  gridTitle: { ...Typography.heading3, color: Colors.text },
  gridDesc: { ...Typography.caption, color: Colors.textSecondary },
  gridMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  gridDuration: { ...Typography.caption, color: Colors.primary, fontWeight: '600' },
});
