import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useUserStore } from '@/src/stores/userStore';
import { Card } from '@/src/components/Card';
import { Button } from '@/src/components/Button';
import { Colors, Typography, Spacing, BorderRadius } from '@/src/theme';
import { router } from 'expo-router';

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

export default function ProfileScreen() {
  const { user, setUser, signOut } = useUserStore();
  const [editing, setEditing] = useState(false);
  const [goal, setGoal] = useState(user?.wellnessGoals || '');
  const [interests, setInterests] = useState<string[]>(user?.interests || []);
  const insets = useSafeAreaInsets();

  if (!user) return null;

  const handleSave = () => {
    setUser({ ...user, wellnessGoals: goal, interests });
    setEditing(false);
  };

  const handleSignOut = async () => {
    await signOut();
    router.replace('/(auth)');
  };

  const toggleInterest = (i: string) => {
    setInterests((prev) =>
      prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]
    );
  };

  const trialEnd = user.trial_end ? new Date(user.trial_end).toLocaleDateString() : null;

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <ScrollView style={styles.container} contentContainerStyle={{ padding: Spacing.lg, paddingBottom: insets.bottom + 20 }}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color="#FFFFFF" />
          </View>
          <Text style={styles.email}>{user.email}</Text>
          <View style={[styles.badge, user.tier === 'premium' ? styles.badgePremium : styles.badgeFree]}>
            <Ionicons
              name={user.tier === 'premium' ? 'diamond' : 'gift'}
              size={14}
              color={user.tier === 'premium' ? Colors.primary : Colors.textSecondary}
            />
            <Text style={[styles.badgeText, user.tier === 'premium' ? styles.badgeTextPremium : styles.badgeTextFree]}>
              {user.tier === 'premium' ? 'Premium Trial' : 'Free Plan'}
            </Text>
          </View>
        </View>

        {trialEnd && (
          <Card style={styles.trialCard}>
            <Ionicons name="calendar" size={20} color={Colors.accent} />
            <View>
              <Text style={styles.trialLabel}>Trial ends</Text>
              <Text style={styles.trialDate}>{trialEnd}</Text>
            </View>
          </Card>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Wellness Profile</Text>
          {!editing ? (
            <TouchableOpacity onPress={() => setEditing(true)}>
              <Ionicons name="create-outline" size={22} color={Colors.primary} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={handleSave}>
              <Ionicons name="checkmark" size={24} color={Colors.success} />
            </TouchableOpacity>
          )}
        </View>

        <Card>
          <Text style={styles.label}>My Main Goal</Text>
          {editing ? (
            <View style={styles.options}>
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
            </View>
          ) : (
            <Text style={styles.value}>{user.wellnessGoals}</Text>
          )}
        </Card>

        <Card>
          <Text style={styles.label}>What Interests Me</Text>
          {editing ? (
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
          ) : (
            <View style={styles.interestTags}>
              {user.interests.map((i) => (
                <View key={i} style={styles.interestTag}>
                  <Text style={styles.interestTagText}>{i}</Text>
                </View>
              ))}
            </View>
          )}
        </Card>

        <Card>
          <Text style={styles.label}>About MindMate</Text>
          <View style={styles.aboutGrid}>
            <View style={styles.aboutItem}>
              <Ionicons name="bulb" size={24} color={Colors.warning} />
              <Text style={styles.aboutValue}>AI Powered</Text>
              <Text style={styles.aboutLabel}>Mistral Large</Text>
            </View>
            <View style={styles.aboutItem}>
              <Ionicons name="shield-checkmark" size={24} color={Colors.success} />
              <Text style={styles.aboutValue}>Private</Text>
              <Text style={styles.aboutLabel}>Your data is yours</Text>
            </View>
            <View style={styles.aboutItem}>
              <Ionicons name="heart" size={24} color={Colors.accent} />
              <Text style={styles.aboutValue}>Wellness</Text>
              <Text style={styles.aboutLabel}>Mind, body & life</Text>
            </View>
          </View>
        </Card>

        <TouchableOpacity
          style={styles.signOutBtn}
          onPress={handleSignOut}
          activeOpacity={0.7}
        >
          <Ionicons name="log-out-outline" size={20} color={Colors.error} />
          <Text style={styles.signOutText}>Sign Out</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.lg },
  header: { alignItems: 'center', marginBottom: Spacing.xl },
  avatar: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center', marginBottom: Spacing.md },
  email: { ...Typography.heading3, color: Colors.text, marginBottom: Spacing.sm },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.md, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full },
  badgePremium: { backgroundColor: Colors.primary + '15' },
  badgeFree: { backgroundColor: Colors.border },
  badgeText: { ...Typography.caption, fontWeight: '600' },
  badgeTextPremium: { color: Colors.primary },
  badgeTextFree: { color: Colors.textSecondary },
  trialCard: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, backgroundColor: Colors.accent + '10', borderColor: Colors.accent + '30', borderWidth: 1 },
  trialLabel: { ...Typography.caption, color: Colors.textSecondary },
  trialDate: { ...Typography.body, color: Colors.accent, fontWeight: '700' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.md, marginTop: Spacing.md },
  sectionTitle: { ...Typography.heading3, color: Colors.text },
  label: { ...Typography.bodySmall, color: Colors.textSecondary, fontWeight: '500', marginBottom: Spacing.sm },
  value: { ...Typography.body, color: Colors.text },
  options: { gap: Spacing.sm },
  option: { padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface },
  optionSelected: { borderColor: Colors.primary, backgroundColor: Colors.primary + '15' },
  optionText: { ...Typography.body, color: Colors.text },
  optionTextSelected: { color: Colors.primary, fontWeight: '600' },
  interestGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  interest: { paddingVertical: Spacing.sm, paddingHorizontal: Spacing.md, borderRadius: BorderRadius.full, borderWidth: 1, borderColor: Colors.border, backgroundColor: Colors.surface },
  interestSelected: { borderColor: Colors.primary, backgroundColor: Colors.primary },
  interestText: { ...Typography.bodySmall, color: Colors.text },
  interestTextSelected: { color: '#FFFFFF' },
  interestTags: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.sm },
  interestTag: { paddingVertical: Spacing.xs, paddingHorizontal: Spacing.sm, borderRadius: BorderRadius.full, backgroundColor: Colors.primary + '15' },
  interestTagText: { ...Typography.bodySmall, color: Colors.primary },
  aboutGrid: { flexDirection: 'row', justifyContent: 'space-around', paddingTop: Spacing.sm },
  aboutItem: { alignItems: 'center', gap: 4 },
  aboutValue: { ...Typography.bodySmall, color: Colors.text, fontWeight: '600' },
  aboutLabel: { ...Typography.caption, color: Colors.textSecondary },
  signOutBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.sm, padding: Spacing.lg, marginTop: Spacing.lg, backgroundColor: Colors.error + '08', borderRadius: BorderRadius.lg },
  signOutText: { ...Typography.body, color: Colors.error, fontWeight: '500' },
});
