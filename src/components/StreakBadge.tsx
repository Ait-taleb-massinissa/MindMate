import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet } from 'react-native';
import { Colors } from '../theme';

interface Props {
  streak: number;
  showAnimation?: boolean;
}

export function StreakBadge({ streak, showAnimation = false }: Props) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (showAnimation && streak > 0) {
      Animated.sequence([
        Animated.timing(scaleAnim, { toValue: 1.4, duration: 200, useNativeDriver: true }),
        Animated.spring(scaleAnim, { toValue: 1, useNativeDriver: true }),
      ]).start();
    }
  }, [streak, showAnimation]);

  if (streak === 0) return null;

  return (
    <Animated.View style={[styles.badge, { transform: [{ scale: scaleAnim }] }]}>
      <Text style={styles.fire}>🔥</Text>
      <Text style={styles.count}>{streak}</Text>
      <Text style={styles.label}>{streak === 1 ? 'day' : 'days'}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF3E0',
    borderRadius: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 4,
    borderWidth: 1,
    borderColor: '#FFB74D',
  },
  fire: { fontSize: 16 },
  count: { fontSize: 16, fontWeight: '700', color: '#E65100' },
  label: { fontSize: 12, color: '#BF360C' },
});
