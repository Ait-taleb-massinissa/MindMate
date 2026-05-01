import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useUserStore } from '@/src/stores/userStore';
import { Button } from '@/src/components/Button';
import { Colors, Typography, Spacing, BorderRadius } from '@/src/theme';

const wellnessGoals = [
  'Reduce stress & anxiety',
  'Sleep better',
  'Build healthy habits',
  'Improve relationships',
  'Find balance & peace',
  'Boost energy & motivation',
  'Work through tough times',
  'Personal growth',
];

const interestOptions = [
  'Meditation',
  'Breathing exercises',
  'Journaling',
  'Gratitude',
  'Sleep stories',
  'Stress relief',
  'Mood tracking',
  'Positive affirmations',
  'Mindful movement',
  'Self-care routines',
];

export default function SignUpScreen() {
  const [step, setStep] = useState(1);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [goal, setGoal] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const { signUp, loading } = useUserStore();
  const [error, setError] = useState('');

  const toggleInterest = (i: string) => {
    setInterests((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );
  };

  const handleSignUp = async () => {
    setError('');
    if (!email || !password || !goal || interests.length === 0) {
      setError('Please complete all steps');
      return;
    }
    const success = await signUp(email, password, { wellnessGoals: goal, interests });
    if (success) {
      router.replace('/(tabs)');
    } else {
      setError('Failed to create account. Try again.');
    }
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <SafeAreaView style={styles.safe}>
        <ScrollView style={styles.container} contentContainerStyle={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>Step {step} of 3</Text>
            <View style={styles.progressBar}>
              <View style={[styles.progressFill, { width: `${(step / 3) * 100}%` }]} />
            </View>
          </View>

          {step === 1 && (
            <View style={styles.step}>
              <Text style={styles.stepTitle}>Create your account</Text>
              <Text style={styles.stepSubtitle}>7 days free, then $9.99/mo</Text>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Email</Text>
                <TextInput
                  style={styles.input}
                  placeholder="you@example.com"
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  placeholderTextColor={Colors.textLight}
                />
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Password</Text>
                <TextInput
                  style={styles.input}
                  placeholder="••••••••"
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry
                  placeholderTextColor={Colors.textLight}
                />
              </View>

              <Button title="Continue" onPress={() => setStep(2)} fullWidth />
            </View>
          )}

          {step === 2 && (
            <View style={styles.step}>
              <Text style={styles.stepTitle}>What's your main goal?</Text>
              <Text style={styles.stepSubtitle}>We'll personalize your experience</Text>

              {wellnessGoals.map((g) => (
                <TouchableOpacity
                  key={g}
                  style={[styles.option, goal === g && styles.optionSelected]}
                  onPress={() => setGoal(g)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.optionText, goal === g && styles.optionTextSelected]}>
                    {g}
                  </Text>
                </TouchableOpacity>
              ))}

              <View style={styles.stepButtons}>
                <Button title="Back" variant="outline" onPress={() => setStep(1)} />
                <Button title="Continue" onPress={() => setStep(3)} disabled={!goal} />
              </View>
            </View>
          )}

          {step === 3 && (
            <View style={styles.step}>
              <Text style={styles.stepTitle}>What interests you?</Text>
              <Text style={styles.stepSubtitle}>Select all that appeal</Text>

              <View style={styles.interestGrid}>
                {interestOptions.map((i) => (
                  <TouchableOpacity
                    key={i}
                    style={[styles.interest, interests.includes(i) && styles.interestSelected]}
                    onPress={() => toggleInterest(i)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.interestText, interests.includes(i) && styles.interestTextSelected]}>
                      {i}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {error ? <Text style={styles.error}>{error}</Text> : null}

              <View style={styles.stepButtons}>
                <Button title="Back" variant="outline" onPress={() => setStep(2)} />
                <Button
                  title="Start Free Trial"
                  onPress={handleSignUp}
                  loading={loading}
                  disabled={interests.length === 0}
                />
              </View>
            </View>
          )}

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Text style={styles.footerLink} onPress={() => router.push('/(auth)')}>
              Sign In
            </Text>
          </View>
        </ScrollView>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.xl },
  header: { marginBottom: Spacing.xl },
  title: { ...Typography.heading3, color: Colors.text, marginBottom: Spacing.sm },
  progressBar: { height: 4, backgroundColor: Colors.border, borderRadius: BorderRadius.full },
  progressFill: { height: 4, backgroundColor: Colors.primary, borderRadius: BorderRadius.full },
  step: { gap: Spacing.md },
  stepTitle: { ...Typography.heading2, color: Colors.text },
  stepSubtitle: { ...Typography.bodySmall, color: Colors.textSecondary, marginBottom: Spacing.md },
  inputGroup: { gap: Spacing.xs },
  inputLabel: { ...Typography.bodySmall, color: Colors.textSecondary, fontWeight: '500' },
  input: { backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.md, padding: Spacing.md, ...Typography.body, color: Colors.text },
  option: { padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface },
  optionSelected: { borderColor: Colors.primary, backgroundColor: Colors.primary + '15' },
  optionText: { ...Typography.body, color: Colors.text },
  optionTextSelected: { color: Colors.primary, fontWeight: '600' },
  interestGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  interest: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface },
  interestSelected: { borderColor: Colors.primary, backgroundColor: Colors.primary },
  interestText: { ...Typography.bodySmall, color: Colors.text },
  interestTextSelected: { color: '#FFFFFF' },
  stepButtons: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.md },
  error: { ...Typography.bodySmall, color: Colors.error, textAlign: 'center' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.xl },
  footerText: { ...Typography.bodySmall, color: Colors.textSecondary },
  footerLink: { ...Typography.bodySmall, color: Colors.primary, fontWeight: '600' },
});
