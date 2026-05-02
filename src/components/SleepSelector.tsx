import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';
import { Colors } from '../theme';

interface Props {
  hours: number;
  quality: number;
  onChangeHours: (h: number) => void;
  onChangeQuality: (q: number) => void;
}

const QUALITY_LABELS = ['', 'Terrible', 'Poor', 'Okay', 'Good', 'Great'];
const QUALITY_COLORS = ['', '#EF4444', '#F97316', '#FBBF24', '#34D399', '#10B981'];

export function SleepSelector({ hours, quality, onChangeHours, onChangeQuality }: Props) {
  const show = new Date().getHours() < 12;
  if (!show) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🌙 How did you sleep?</Text>
      <Text style={styles.optional}>Optional</Text>

      <Text style={styles.label}>Hours slept</Text>
      <View style={styles.sliderRow}>
        <Text style={styles.sliderMin}>3h</Text>
        <Slider
          style={styles.slider}
          minimumValue={3}
          maximumValue={10}
          step={0.5}
          value={hours}
          onValueChange={onChangeHours}
          minimumTrackTintColor={Colors.primary}
          maximumTrackTintColor={Colors.border}
          thumbTintColor={Colors.primary}
        />
        <Text style={styles.sliderMax}>10h</Text>
      </View>
      <Text style={styles.hoursValue}>{hours.toFixed(1)} hours</Text>

      <Text style={[styles.label, { marginTop: 16 }]}>Sleep quality</Text>
      <View style={styles.qualityRow}>
        {[1,2,3,4,5].map(q => (
          <TouchableOpacity
            key={q}
            style={[styles.qualityBtn, quality === q && { backgroundColor: QUALITY_COLORS[q], borderColor: QUALITY_COLORS[q] }]}
            onPress={() => onChangeQuality(q)}
          >
            <Text style={[styles.qualityLabel, quality === q && { color: '#fff' }]}>{QUALITY_LABELS[q]}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: 24, padding: 16, backgroundColor: '#F0F4FF', borderRadius: 16 },
  title: { fontSize: 16, fontWeight: '600', color: Colors.text },
  optional: { fontSize: 12, color: Colors.textSecondary, marginBottom: 16 },
  label: { fontSize: 14, fontWeight: '500', color: Colors.textSecondary, marginBottom: 8 },
  sliderRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  slider: { flex: 1, height: 40 },
  sliderMin: { fontSize: 12, color: Colors.textSecondary },
  sliderMax: { fontSize: 12, color: Colors.textSecondary },
  hoursValue: { textAlign: 'center', fontSize: 20, fontWeight: '700', color: Colors.primary },
  qualityRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  qualityBtn: {
    flex: 1, paddingVertical: 8, borderRadius: 8,
    borderWidth: 1.5, borderColor: Colors.border,
    alignItems: 'center', backgroundColor: Colors.surface,
  },
  qualityLabel: { fontSize: 11, fontWeight: '500', color: Colors.textSecondary },
});
