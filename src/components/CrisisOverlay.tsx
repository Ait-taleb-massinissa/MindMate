import React from 'react';
import { Modal, View, Text, TouchableOpacity, Linking, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '../theme';

const RESOURCES = [
  { name: 'Crisis Text Line (US)',        action: 'text',  value: '741741',          label: 'Text HOME to 741741' },
  { name: 'International (IASP)',         action: 'url',   value: 'https://www.iasp.info/resources/Crisis_Centres/', label: 'Find a crisis center' },
  { name: 'Samaritans (UK)',              action: 'phone', value: '116123',           label: 'Call 116 123 (free, 24/7)' },
  { name: 'Lifeline (AU)',                action: 'phone', value: '131114',           label: 'Call 13 11 14' },
];

interface Props {
  visible: boolean;
  onContinue: () => void;
  onClose: () => void;
}

export function CrisisOverlay({ visible, onContinue, onClose }: Props) {
  const handleResource = (r: typeof RESOURCES[0]) => {
    if (r.action === 'phone') Linking.openURL(`tel:${r.value}`);
    else if (r.action === 'text') Linking.openURL(`sms:${r.value}`);
    else Linking.openURL(r.value);
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={styles.overlay}>
        <View style={styles.card}>
          <TouchableOpacity style={styles.close} onPress={onClose}>
            <Ionicons name="close" size={24} color="#6B7280" />
          </TouchableOpacity>

          <Text style={styles.emoji}>💙</Text>
          <Text style={styles.title}>It sounds like today has been really hard.</Text>
          <Text style={styles.body}>
            You don't have to face this alone. Here are people who are ready to
            listen right now — for free, anonymously, any time.
          </Text>

          <View style={styles.resources}>
            {RESOURCES.map(r => (
              <TouchableOpacity key={r.name} style={styles.resourceBtn} onPress={() => handleResource(r)}>
                <Text style={styles.resourceName}>{r.name}</Text>
                <Text style={styles.resourceLabel}>{r.label}</Text>
                <Ionicons name="chevron-forward" size={16} color="#9CA3AF" />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.continueBtn} onPress={onContinue}>
            <Text style={styles.continueTxt}>I'm okay — continue to app</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  card: { backgroundColor: '#fff', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, paddingBottom: 48 },
  close: { alignSelf: 'flex-end', marginBottom: 8 },
  emoji: { fontSize: 40, textAlign: 'center', marginBottom: 12 },
  title: { fontSize: 20, fontWeight: '700', textAlign: 'center', color: '#1A1A2E', marginBottom: 8 },
  body: { fontSize: 15, color: '#6B7280', textAlign: 'center', lineHeight: 22, marginBottom: 24 },
  resources: { gap: 10, marginBottom: 24 },
  resourceBtn: {
    flexDirection: 'row', alignItems: 'center', padding: 14,
    backgroundColor: '#F3F4F6', borderRadius: 12, gap: 8,
  },
  resourceName: { flex: 1, fontSize: 14, fontWeight: '600', color: '#1A1A2E' },
  resourceLabel: { fontSize: 12, color: '#6B7280', flex: 1 },
  continueBtn: { alignItems: 'center', paddingVertical: 12 },
  continueTxt: { fontSize: 14, color: '#9CA3AF' },
});
