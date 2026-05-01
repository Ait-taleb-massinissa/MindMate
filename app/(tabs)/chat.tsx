import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Keyboard, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import Ionicons from '@expo/vector-icons/Ionicons';
import { useUserStore } from '@/src/stores/userStore';
import { useChatStore } from '@/src/stores/chatStore';
import { Colors, Typography, Spacing, BorderRadius } from '@/src/theme';

export default function ChatScreen() {
  const { user } = useUserStore();
  const { messages, fetchMessages, sendMessage, isTyping } = useChatStore();
  const [input, setInput] = useState('');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);
  const insets = useSafeAreaInsets();

  useEffect(() => {
    if (user) fetchMessages(user.id);
  }, [user]);

  useEffect(() => {
    if (scrollViewRef.current) {
      setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages, isTyping]);

  const handleSend = () => {
    if (!input.trim() || !user) return;
    const text = input.trim();
    setInput('');
    Keyboard.dismiss();
    sendMessage(user.id, text, {
      wellnessGoals: user.wellnessGoals,
      interests: user.interests,
    });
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

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={{ flex: 1 }}>
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIcon}>
              <Ionicons name="sparkles" size={20} color={Colors.primary} />
            </View>
            <View>
              <Text style={styles.headerTitle}>MindMate</Text>
              <Text style={styles.headerStatus}>Always here for you</Text>
            </View>
          </View>
          {isSpeaking && (
            <TouchableOpacity
              style={styles.stopSpeakingBtn}
              onPress={() => { Speech.stop(); setIsSpeaking(false); setSpeakingId(null); }}
              activeOpacity={0.7}
            >
              <Ionicons name="stop" size={16} color={Colors.accent} />
              <Text style={styles.stopSpeakingText}>Stop</Text>
            </TouchableOpacity>
          )}
        </View>

        {messages.length === 0 && !isTyping ? (
          <ScrollView style={styles.scrollView} contentContainerStyle={styles.emptyContainer} keyboardShouldPersistTaps="always">
            <View style={styles.emptyIconContainer}>
              <Ionicons name="chatbubble-ellipses" size={48} color={Colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Talk to MindMate</Text>
            <Text style={styles.emptyText}>
              Tell me what's on your mind. Vent, ask for advice, or just chat.
            </Text>
            <View style={styles.suggestions}>
              {suggestions.map((s, i) => (
                <TouchableOpacity
                  key={i}
                  style={styles.suggestion}
                  onPress={() => setInput(s.text)}
                  activeOpacity={0.7}
                >
                  <Ionicons name={s.icon as any} size={20} color={s.color} />
                  <Text style={styles.suggestionText}>{s.text}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        ) : (
          <ScrollView
            ref={scrollViewRef}
            style={styles.scrollView}
            contentContainerStyle={{ padding: Spacing.md, gap: Spacing.sm }}
            keyboardShouldPersistTaps="always"
            showsVerticalScrollIndicator={false}
          >
            {messages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.messageWrapper,
                  msg.role === 'user' ? styles.userMessageWrapper : styles.aiMessageWrapper,
                ]}
              >
                <View style={[styles.messageBubble, msg.role === 'user' ? styles.userBubble : styles.aiBubble]}>
                  <Text style={[styles.messageText, msg.role === 'user' ? styles.userMessageText : styles.aiMessageText]}>
                    {msg.content}
                  </Text>
                  <View style={styles.messageFooter}>
                    <Text style={[styles.messageTime, msg.role === 'user' ? styles.userMessageTime : styles.aiMessageTime]}>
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
                          size={16}
                          color={isSpeaking && speakingId === msg.id ? Colors.primary : Colors.textLight}
                        />
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              </View>
            ))}
            {isTyping && (
              <View style={[styles.messageWrapper, styles.aiMessageWrapper]}>
                <View style={[styles.messageBubble, styles.aiBubble]}>
                  <View style={styles.typingIndicator}>
                    <View style={[styles.typingDot, { backgroundColor: Colors.primary + '60' }]} />
                    <View style={[styles.typingDot, { backgroundColor: Colors.primary + '40' }]} />
                    <View style={[styles.typingDot, { backgroundColor: Colors.primary + '20' }]} />
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
        )}

        <View style={[styles.inputContainer, { paddingBottom: insets.bottom + 8 }]}>
          <TextInput
            style={styles.input}
            placeholder="Type your message..."
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={500}
            placeholderTextColor={Colors.textLight}
            onSubmitEditing={handleSend}
            blurOnSubmit={false}
          />
          {input.trim() ? (
            <TouchableOpacity style={styles.sendButton} onPress={handleSend} activeOpacity={0.7}>
              <Ionicons name="send" size={20} color="#FFFFFF" />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.sendButton} onPress={handleSend} activeOpacity={0.5} disabled>
              <Ionicons name="send" size={20} color="#FFFFFF80" />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  headerIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: Colors.primary + '15', alignItems: 'center', justifyContent: 'center' },
  headerTitle: { ...Typography.heading3, color: Colors.text },
  headerStatus: { ...Typography.caption, color: Colors.success },
  stopSpeakingBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: Spacing.sm, paddingVertical: Spacing.xs, borderRadius: BorderRadius.full, backgroundColor: Colors.accent + '15' },
  stopSpeakingText: { ...Typography.caption, color: Colors.accent, fontWeight: '500' },
  scrollView: { flex: 1 },
  emptyContainer: { flex: 1, padding: Spacing.xl, justifyContent: 'center', alignItems: 'center', gap: Spacing.lg },
  emptyIconContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary + '10', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { ...Typography.heading1, color: Colors.text },
  emptyText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, maxWidth: 280 },
  suggestions: { gap: Spacing.sm, width: '100%', marginTop: Spacing.md },
  suggestion: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border, borderRadius: BorderRadius.lg, padding: Spacing.md },
  suggestionText: { ...Typography.body, color: Colors.textSecondary },
  messagesContent: { padding: Spacing.md, gap: Spacing.sm },
  messageWrapper: { flexDirection: 'row' },
  userMessageWrapper: { justifyContent: 'flex-end' },
  aiMessageWrapper: { justifyContent: 'flex-start' },
  messageBubble: { maxWidth: '82%', padding: Spacing.md, borderRadius: BorderRadius.lg },
  userBubble: { backgroundColor: Colors.primary, borderBottomRightRadius: BorderRadius.sm },
  aiBubble: { backgroundColor: Colors.surface, borderBottomLeftRadius: BorderRadius.sm, borderWidth: 1, borderColor: Colors.border },
  messageText: { ...Typography.body, lineHeight: 22 },
  userMessageText: { color: '#FFFFFF' },
  aiMessageText: { color: Colors.text },
  messageFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  messageTime: { ...Typography.caption },
  userMessageTime: { color: '#FFFFFF80' },
  aiMessageTime: { color: Colors.textLight },
  speakBtn: { padding: 2 },
  typingIndicator: { flexDirection: 'row', alignItems: 'center', gap: 4, padding: Spacing.xs },
  typingDot: { width: 8, height: 8, borderRadius: 4 },
  inputContainer: { flexDirection: 'row', alignItems: 'flex-end', padding: Spacing.md, backgroundColor: Colors.surface, borderTopWidth: 1, borderTopColor: Colors.border, gap: Spacing.sm },
  input: { flex: 1, backgroundColor: Colors.background, borderRadius: BorderRadius.lg, paddingHorizontal: Spacing.md, paddingVertical: 10, ...Typography.body, color: Colors.text, maxHeight: 100, borderWidth: 1, borderColor: Colors.border },
  sendButton: { width: 44, height: 44, borderRadius: BorderRadius.lg, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
});
