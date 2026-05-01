import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Colors, Typography, Spacing, BorderRadius } from '@/src/theme';

interface MoodSelectorProps {
  selectedMood: number;
  onSelect: (mood: number) => void;
  label?: string;
}

const moodOptions = [
  { label: 'Terrible', color: '#EF4444', icon: 'sad' },
  { label: 'Rough', color: '#F97316', icon: 'warning' },
  { label: 'Okay', color: '#FBBF24', icon: 'remove-circle' },
  { label: 'Good', color: '#34D399', icon: 'happy' },
  { label: 'Great', color: '#10B981', icon: 'star' },
];

export const MoodSelector: React.FC<MoodSelectorProps> = ({
  selectedMood,
  onSelect,
  label = "How are you feeling?",
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.row}>
        {moodOptions.map((mood, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.moodButton,
              selectedMood === index + 1 && [styles.selected, { borderColor: mood.color }],
            ]}
            onPress={() => onSelect(index + 1)}
            activeOpacity={0.7}
          >
            <View style={[styles.iconBg, selectedMood === index + 1 && { backgroundColor: mood.color + '20' }]}>
              <Ionicons name={mood.icon as any} size={28} color={selectedMood === index + 1 ? mood.color : Colors.textLight} />
            </View>
            <Text style={[styles.moodLabel, selectedMood === index + 1 && { color: mood.color, fontWeight: '600' }]}>
              {mood.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

interface StressSelectorProps {
  selectedStress: number;
  onSelect: (stress: number) => void;
}

const stressOptions = [
  { label: 'None', color: Colors.success },
  { label: 'Low', color: '#34D399' },
  { label: 'Moderate', color: Colors.warning },
  { label: 'High', color: '#F97316' },
  { label: 'Critical', color: Colors.error },
];

export const StressSelector: React.FC<StressSelectorProps> = ({
  selectedStress,
  onSelect,
}) => {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Stress Level</Text>
      <View style={styles.row}>
        {stressOptions.map((stress, index) => (
          <TouchableOpacity
            key={index}
            style={[
              styles.stressButton,
              selectedStress === index + 1 && styles.stressSelected,
              { borderColor: stress.color },
            ]}
            onPress={() => onSelect(index + 1)}
            activeOpacity={0.7}
          >
            <Text
              style={[
                styles.stressText,
                selectedStress === index + 1 && { color: '#FFFFFF' },
                { color: stress.color },
              ]}
            >
              {stress.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: Spacing.lg },
  label: { ...Typography.heading3, color: Colors.text, marginBottom: Spacing.md },
  row: { flexDirection: 'row', justifyContent: 'space-between', gap: 4 },
  moodButton: { flex: 1, alignItems: 'center', padding: Spacing.sm, borderRadius: BorderRadius.md, borderWidth: 2, borderColor: 'transparent' },
  selected: { backgroundColor: Colors.primary + '08' },
  iconBg: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center', marginBottom: 4 },
  moodLabel: { ...Typography.caption, color: Colors.textSecondary },
  stressButton: { flex: 1, paddingVertical: Spacing.sm, borderRadius: BorderRadius.full, borderWidth: 2, alignItems: 'center' },
  stressSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  stressText: { ...Typography.caption, fontWeight: '500' },
});
