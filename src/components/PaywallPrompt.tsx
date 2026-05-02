import React from 'react';
import { Modal, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors } from '../theme';

interface PaywallConfig {
  title: string;
  body: string;
  cta: string;
}

const TRIGGERS: Record<string, PaywallConfig> = {
  premium_exercise: {
    title: 'Premium Exercise',
    body: 'This exercise is part of MindMate Premium. Start your free 14-day trial — no credit card required.',
    cta: 'Start Free Trial',
  },
  chat_limit: {
    title: 'You\'re on a roll',
    body: 'You\'ve sent 5 messages. Unlock unlimited conversations with a Premium membership.',
    cta: 'Unlock Unlimited Chat',
  },
  streak_freeze: {
    title: 'Protect Your Streak',
    body: 'Streak Freeze lets you skip one day per week without losing your streak. A Premium feature.',
    cta: 'Get Streak Freeze',
  },
  insight_ready: {
    title: 'Your AI Insight Is Ready',
    body: 'Upgrade to Premium to read your personalized weekly mood pattern analysis.',
    cta: 'Read My Insight',
  },
  check_in_limit: {
    title: 'Check In Again',
    body: 'Premium members can check in multiple times per day for a complete picture of their mood.',
    cta: 'Upgrade to Premium',
  },
};

interface Props {
  visible: boolean;
  trigger: keyof typeof TRIGGERS;
  onUpgrade: () => void;
  onDismiss: () => void;
}

export function PaywallPrompt({ visible, trigger, onUpgrade, onDismiss }: Props) {
  const config = TRIGGERS[trigger];
  if (!config) return null;

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <LinearGradient colors={['#6C63FF', '#FF6584']} style={styles.badge}>
            <Text style={styles.badgeTxt}>✦ PREMIUM</Text>
          </LinearGradient>
          <Text style={styles.title}>{config.title}</Text>
          <Text style={styles.body}>{config.body}</Text>
          <TouchableOpacity style={styles.ctaBtn} onPress={onUpgrade}>
            <LinearGradient colors={['#6C63FF', '#8B5CF6']} style={styles.ctaGrad}>
              <Text style={styles.ctaTxt}>{config.cta}</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity onPress={onDismiss} style={styles.dismissBtn}>
            <Text style={styles.dismissTxt}>Maybe later</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'center', padding: 24 },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 28, alignItems: 'center' },
  badge: { borderRadius: 100, paddingHorizontal: 16, paddingVertical: 6, marginBottom: 16 },
  badgeTxt: { color: '#fff', fontSize: 11, fontWeight: '700', letterSpacing: 1.5 },
  title: { fontSize: 22, fontWeight: '700', color: '#1A1A2E', textAlign: 'center', marginBottom: 8 },
  body: { fontSize: 15, color: '#6B7280', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  ctaBtn: { width: '100%', borderRadius: 16, overflow: 'hidden', marginBottom: 12 },
  ctaGrad: { paddingVertical: 16, alignItems: 'center' },
  ctaTxt: { color: '#fff', fontSize: 16, fontWeight: '700' },
  dismissBtn: { paddingVertical: 8 },
  dismissTxt: { color: '#9CA3AF', fontSize: 14 },
});
