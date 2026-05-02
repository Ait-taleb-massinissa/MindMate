import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { MOOD_TAGS } from '../data/moodTags';
import { Colors } from '../theme';

interface Props {
  selected: string[];
  onChange: (tags: string[]) => void;
  max?: number;
}

export function TagSelector({ selected, onChange, max = 3 }: Props) {
  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter(t => t !== id));
    } else if (selected.length < max) {
      onChange([...selected, id]);
    }
  };

  return (
    <View>
      <Text style={styles.label}>What influenced your mood? (pick up to {max})</Text>
      <Text style={styles.optional}>Optional — skip to submit</Text>
      <View style={styles.grid}>
        {MOOD_TAGS.map(tag => {
          const active = selected.includes(tag.id);
          return (
            <TouchableOpacity
              key={tag.id}
              style={[styles.tag, active && styles.tagActive]}
              onPress={() => toggle(tag.id)}
              activeOpacity={0.7}
            >
              <Text style={styles.emoji}>{tag.emoji}</Text>
              <Text style={[styles.tagLabel, active && styles.tagLabelActive]}>
                {tag.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 16, fontWeight: '600', color: Colors.text, marginBottom: 4 },
  optional: { fontSize: 13, color: Colors.textSecondary, marginBottom: 16 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  tag: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 1.5, borderColor: Colors.border,
    borderRadius: 100, paddingVertical: 8, paddingHorizontal: 14,
    backgroundColor: Colors.surface,
  },
  tagActive: { borderColor: Colors.primary, backgroundColor: '#EEF2FF' },
  emoji: { fontSize: 16 },
  tagLabel: { fontSize: 14, color: Colors.textSecondary },
  tagLabelActive: { color: Colors.primary, fontWeight: '600' },
});
