import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Keyboard, Platform, KeyboardAvoidingView, Dimensions } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useUserStore } from '@/src/stores/userStore';
import { useChatStore } from '@/src/stores/chatStore';
import { useMoodStore } from '@/src/stores/moodStore';
import { PaywallPrompt } from '@/src/components/PaywallPrompt';
import { Colors, Typography, Spacing, BorderRadius } from '@/src/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function ChatScreen() {
  const { user } = useUserStore();
  const { messages, fetchMessages, sendMessage, isTyping } = useChatStore();
  const { getTodayMood } = useMoodStore();
  const [input, setInput] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [paywallTrigger, setPaywallTrigger] = useState<string | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (user) fetchMessages(user.id);
  }, [user]);

  useEffect(() => {
    if (scrollViewRef.current && messages.length > 0) {
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!input.trim() || !user) return;

    if (user?.tier === 'free' && messages.filter(m => m.role === 'user').length >= 5) {
      setPaywallTrigger('chat_limit');
      return;
    }

    const text = input.trim();
    setInput('');
    Keyboard.dismiss();
    const todayMood = getTodayMood();
    const todayContext = todayMood
      ? `User's mood today: ${todayMood.mood}/5, stress: ${todayMood.stress}/5${todayMood.notes ? `, note: "${todayMood.notes}"` : ''}`
      : undefined;
    sendMessage(user.id, text, {
      wellnessGoals: Array.isArray(user.wellnessGoals) ? user.wellnessGoals : [user.wellnessGoals],
      interests: user.interests,
      chat_summary: user.chat_summary,
      chat_msg_count: user.chat_msg_count,
    }, todayContext);
  };

  const speakMessage = (text: string, messageId: string) => {
    if (isSpeaking && speakingId === messageId) {
      Speech.stop();
      setIsSpeaking(false);
      setSpeakingId(null);
      return;
    }

    Speech.stop();
    Speech.speak(text, {
      language: 'en',
      pitch: 0.9,
      rate: 0.8,
      onDone: () => { setIsSpeaking(false); setSpeakingId(null); },
      onStopped: () => { setIsSpeaking(false); setSpeakingId(null); },
      onError: () => { setIsSpeaking(false); setSpeakingId(null); },
    });
    setIsSpeaking(true);
    setSpeakingId(messageId);
    Haptics.selectionAsync();
  };

  const suggestions = [
    { icon: 'sad', text: "I'm feeling overwhelmed today", color: Colors.accent },
    { icon: 'moon', text: "I can't sleep and it's frustrating", color: '#60A5FA' },
    { icon: 'flame', text: "I need some motivation", color: Colors.energy },
    { icon: 'heart-dislike', text: "I feel lonely right now", color: Colors.accent },
  ];

  if (!user) return null;

  const formatTime = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const renderAvatar = (role: string) => (
    <View style={[styles.avatar, role === 'user' ? styles.userAvatar : styles.aiAvatar]}>
      <Ionicons
        name={role === 'user' ? 'person' : 'sparkles'}
        size={16}
        color={role === 'user' ? '#FFFFFF' : Colors.primary}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* Beautiful Gradient Header */}
        <LinearGradient
          colors={[Colors.primary, '#8B5CF6']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.header}
        >
          <View style={styles.headerContent}>
            <View style={styles.headerLeft}>
              <View style={styles.headerIconCircle}>
                <Ionicons name="sparkles" size={22} color="#FFFFFF" />
              </View>
              <View>
                <Text style={styles.headerTitle}>MindMate</Text>
                <Text style={styles.headerStatus}>Always here for you ✨</Text>
              </View>
            </View>
            {isSpeaking && (
              <TouchableOpacity
                style={styles.stopSpeakingBtn}
                onPress={() => { Speech.stop(); setIsSpeaking(false); setSpeakingId(null); }}
                activeOpacity={0.7}
              >
                <Ionicons name="stop-circle" size={24} color="rgba(255,255,255,0.9)" />
              </TouchableOpacity>
            )}
          </View>
        </LinearGradient>

        {messages.length === 0 && !isTyping ? (
          /* Empty State */
          <View style={styles.emptyContainer}>
            <LinearGradient
              colors={[Colors.primary + '15', Colors.accent + '10']}
              style={styles.emptyIconWrap}
            >
              <Ionicons name="chatbubble-ellipses" size={40} color={Colors.primary} />
            </LinearGradient>
            <Text style={styles.emptyTitle}>Talk to MindMate</Text>
            <Text style={styles.emptyText}>
              I'm here to listen, support, and guide you. Share what's on your mind.
            </Text>
            <View style={styles.suggestionsWrap}>
              {suggestions.map((s, i) => (
                <TouchableOpacity
                  key={i}
                  style={[styles.suggestion, { borderLeftColor: s.color }]}
                  onPress={() => setInput(s.text)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={s.icon as any} size={18} color={s.color} />
                  <Text style={styles.suggestionText}>{s.text}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        ) : (
          /* Messages */
          <ScrollView
            ref={scrollViewRef}
            style={{ flex: 1 }}
            contentContainerStyle={[styles.messagesContainer, { paddingBottom: Spacing.lg }]}
            keyboardShouldPersistTaps="always"
            showsVerticalScrollIndicator={false}
            bounces={false}
          >
            {messages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.messageRow,
                  msg.role === 'user' ? styles.userRow : styles.aiRow,
                ]}
              >
                {msg.role !== 'user' && renderAvatar('assistant')}
                <View style={[
                  styles.messageBubble,
                  msg.role === 'user' ? styles.userBubble : styles.aiBubble,
                ]}>
                  <Text style={[
                    styles.messageText,
                    msg.role === 'user' ? styles.userText : styles.aiText,
                  ]}>
                    {msg.content}
                  </Text>
                  <View style={styles.messageFooter}>
                    <Text style={[
                      styles.messageTime,
                      msg.role === 'user' ? styles.userTime : styles.aiTime,
                    ]}>
                      {formatTime(msg.created_at)}
                    </Text>
                    {msg.role === 'assistant' && (
                      <TouchableOpacity
                        onPress={() => speakMessage(msg.content, msg.id)}
                        activeOpacity={0.7}
                        style={styles.speakBtn}
                      >
                        <Ionicons
                          name={isSpeaking && speakingId === msg.id ? 'volume-high' : 'volume-medium-outline'}
                          size={14}
                          color={isSpeaking && speakingId === msg.id ? Colors.primary : Colors.textLight}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
                {msg.role === 'user' && renderAvatar('user')}
              </View>
            ))}

            {isTyping && (
              <View style={[styles.messageRow, styles.aiRow]}>
                {renderAvatar('assistant')}
                <View style={[styles.messageBubble, styles.aiBubble, styles.typingBubble]}>
                  <View style={styles.typingDots}>
                    <View style={[styles.dot, styles.dot1]} />
                    <View style={[styles.dot, styles.dot2]} />
                    <View style={[styles.dot, styles.dot3]} />
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
        )}

        {/* Input Area */}
        <View style={[styles.inputContainer, { paddingBottom: insets.bottom + 8 }]}>
          <View style={styles.inputWrap}>
            <TextInput
              style={styles.input}
              placeholder="Share what's on your mind..."
              placeholderTextColor={Colors.textLight}
              value={input}
              onChangeText={setInput}
              multiline
              maxLength={500}
              onSubmitEditing={handleSend}
              blurOnSubmit={false}
            />
            <TouchableOpacity
              style={[
                styles.sendBtn,
                input.trim() ? styles.sendBtnActive : styles.sendBtnDisabled,
              ]}
              onPress={handleSend}
              activeOpacity={input.trim() ? 0.8 : 0.5}
            >
              <Ionicons
                name="send"
                size={18}
                color={input.trim() ? '#FFFFFF' : 'rgba(255,255,255,0.5)'}
              />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>

      <PaywallPrompt
        visible={!!paywallTrigger}
        trigger={paywallTrigger as any}
        onUpgrade={() => { setPaywallTrigger(null); }}
        onDismiss={() => setPaywallTrigger(null)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },

  /* Header */
  header: {
    paddingTop: Spacing.md,
    paddingBottom: Spacing.lg,
    paddingHorizontal: Spacing.lg,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.md },
  headerIconCircle: {
    width: 40, height: 40, borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerTitle: { ...Typography.heading3, color: '#FFFFFF', marginBottom: 2 },
  headerStatus: { ...Typography.caption, color: 'rgba(255,255,255,0.8)' },
  stopSpeakingBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.15)',
    alignItems: 'center', justifyContent: 'center',
  },

  /* Empty State */
  emptyContainer: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    padding: Spacing.xl, gap: Spacing.lg,
  },
  emptyIconWrap: {
    width: 88, height: 88, borderRadius: 44,
    alignItems: 'center', justifyContent: 'center',
  },
  emptyTitle: { ...Typography.heading1, color: Colors.text, marginBottom: Spacing.xs },
  emptyText: {
    ...Typography.body, color: Colors.textSecondary,
    textAlign: 'center', lineHeight: 24, maxWidth: 300,
  },
  suggestionsWrap: { width: '100%', gap: Spacing.sm, marginTop: Spacing.md },
  suggestion: {
    flexDirection: 'row', alignItems: 'center', gap: Spacing.md,
    backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border,
    borderRadius: BorderRadius.lg, padding: Spacing.md,
    borderLeftWidth: 3,
  },
  suggestionText: { ...Typography.body, color: Colors.text },

  /* Messages */
  messagesContainer: { padding: Spacing.md, gap: Spacing.md },
  messageRow: {
    flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  userRow: { justifyContent: 'flex-end' },
  aiRow: { justifyContent: 'flex-start' },
  avatar: {
    width: 32, height: 32, borderRadius: 16,
    alignItems: 'center', justifyContent: 'center',
  },
  userAvatar: { backgroundColor: Colors.primary },
  aiAvatar: { backgroundColor: Colors.primary + '15' },

  messageBubble: {
    maxWidth: SCREEN_WIDTH * 0.75,
    padding: Spacing.md,
    borderRadius: BorderRadius.xl,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 1,
  },
  userBubble: {
    backgroundColor: Colors.primary,
    borderBottomRightRadius: BorderRadius.sm,
  },
  aiBubble: {
    backgroundColor: Colors.surface,
    borderBottomLeftRadius: BorderRadius.sm,
    borderWidth: 1, borderColor: Colors.border,
  },
  messageText: { ...Typography.body, lineHeight: 22 },
  userText: { color: '#FFFFFF' },
  aiText: { color: Colors.text },
  messageFooter: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', marginTop: Spacing.xs,
  },
  messageTime: { ...Typography.caption },
  userTime: { color: 'rgba(255,255,255,0.6)' },
  aiTime: { color: Colors.textLight },
  speakBtn: { padding: 4 },

  /* Typing Indicator */
  typingBubble: { paddingVertical: Spacing.sm },
  typingDots: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: Spacing.xs },
  dot: { width: 6, height: 6, borderRadius: 3 },
  dot1: { backgroundColor: Colors.primary + '60' },
  dot2: { backgroundColor: Colors.primary + '40' },
  dot3: { backgroundColor: Colors.primary + '20' },

  /* Input */
  inputContainer: {
    backgroundColor: Colors.surface,
    borderTopWidth: 1, borderTopColor: Colors.border,
    padding: Spacing.md,
  },
  inputWrap: {
    flexDirection: 'row', alignItems: 'flex-end', gap: Spacing.sm,
  },
  input: {
    flex: 1, backgroundColor: Colors.background,
    borderRadius: BorderRadius.xl, paddingHorizontal: Spacing.md,
    paddingVertical: 10, ...Typography.body, color: Colors.text,
    maxHeight: 100, borderWidth: 1, borderColor: Colors.border,
  },
  sendBtn: {
    width: 40, height: 40, borderRadius: 20,
    alignItems: 'center', justifyContent: 'center',
  },
  sendBtnActive: { backgroundColor: Colors.primary },
  sendBtnDisabled: { backgroundColor: Colors.textLight + '30' },
});
