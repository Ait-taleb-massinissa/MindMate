import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme';

const MILESTONE_MESSAGES: Record<number, { emoji: string; title: string; msg: string }> = {
  3:   { emoji: '✨', title: '3-Day Streak!',  msg: 'You showed up 3 days in a row. That\'s habit-building.' },
  7:   { emoji: '🌟', title: '1 Week Streak!', msg: 'A full week of checking in. You\'re building something real.' },
  14:  { emoji: '🏆', title: '2 Week Streak!', msg: 'Two weeks of consistency. Most people quit by now. You didn\'t.' },
  30:  { emoji: '💎', title: '30-Day Streak!', msg: '30 days. You have a genuine habit. This is life-changing.' },
  60:  { emoji: '🚀', title: '60-Day Streak!', msg: 'Two months. You are a different person than when you started.' },
  100: { emoji: '👑', title: '100-Day Streak!', msg: '100 days of showing up for yourself. Legendary.' },
};

interface Props {
  visible: boolean;
  streak: number;
  onClose: () => void;
}

export function MilestoneModal({ visible, streak, onClose }: Props) {
  const info = MILESTONE_MESSAGES[streak];
  if (!info) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.emoji}>{info.emoji}</Text>
          <Text style={styles.title}>{info.title}</Text>
          <Text style={styles.msg}>{info.msg}</Text>
          <TouchableOpacity style={styles.btn} onPress={onClose}>
            <Text style={styles.btnText}>Keep Going 🔥</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', alignItems: 'center', padding: 24 },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 32, alignItems: 'center', width: '100%' },
  emoji: { fontSize: 64, marginBottom: 12 },
  title: { fontSize: 24, fontWeight: '700', color: Colors.text, marginBottom: 8, textAlign: 'center' },
  msg: { fontSize: 16, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, marginBottom: 24 },
  btn: { backgroundColor: Colors.primary, borderRadius: 16, paddingVertical: 14, paddingHorizontal: 32 },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
});
