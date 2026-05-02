import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Keyboard, TouchableWithoutFeedback, Modal, Alert } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Card } from '@/src/components/Card';
import { Button } from '@/src/components/Button';
import { Colors, Typography, Spacing, BorderRadius } from '@/src/theme';

interface Post {
  id: string;
  display_name: string;
  content: string;
  created_at: string;
  likes: number;
}

const crisisKeywords = [
  'suicide', 'suicidal', 'kill myself', 'end my life', 'end it all',
  'want to die', 'dont want to live', "don't want to live", 'no reason to live',
  'better off dead', 'harm myself', 'hurt myself', 'self harm', 'self-harm',
  'cutting myself', 'overdose', 'pills to die',
];

const isCrisisContent = (text: string) => {
  const lower = text.toLowerCase();
  return crisisKeywords.some((keyword) => lower.includes(keyword));
};

export default function CommunityScreen() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [newPost, setNewPost] = useState('');
  const [showComposer, setShowComposer] = useState(false);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const [showCrisisModal, setShowCrisisModal] = useState(false);
  const [pendingPost, setPendingPost] = useState('');
  const [reportingPostId, setReportingPostId] = useState<string | null>(null);
  const insets = useSafeAreaInsets();

  const handlePostAttempt = () => {
    if (!newPost.trim()) return;
    Keyboard.dismiss();
    if (isCrisisContent(newPost.trim())) {
      setPendingPost(newPost.trim());
      setShowCrisisModal(true);
      return;
    }
    submitPost(newPost.trim());
  };

  const submitPost = (content: string) => {
    setPosts([
      {
        id: Date.now().toString(),
        display_name: 'Anonymous',
        content,
        created_at: 'Just now',
        likes: 0,
      },
      ...posts,
    ]);
    setNewPost('');
    setShowComposer(false);
    setPendingPost('');
  };

  const toggleLike = (id: string) => {
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, likes: liked[id] ? p.likes - 1 : p.likes + 1 } : p))
    );
  };

  const handleReport = (postId: string) => {
    setReportingPostId(postId);
    Alert.alert(
      'Report Post',
      'This post will be flagged for review. Thank you for helping keep this community safe.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Report',
          style: 'destructive',
          onPress: () => {
            setPosts((prev) => prev.filter((p) => p.id !== postId));
            setReportingPostId(null);
          },
        },
      ]
    );
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Community</Text>
            <Text style={styles.subtitle}>A safe, anonymous space</Text>
          </View>
          <TouchableOpacity
            style={styles.composeBtn}
            onPress={() => setShowComposer(!showComposer)}
            activeOpacity={0.7}
          >
            <Ionicons name="add" size={24} color="#FFFFFF" />
          </TouchableOpacity>
        </View>

        {showComposer && (
          <View style={styles.composerWrapper}>
            <Card style={styles.composerCard}>
              <Text style={styles.composerLabel}>Share your thoughts</Text>
              <TextInput
                style={styles.composerInput}
                placeholder="What's on your mind? This is a safe space."
                value={newPost}
                onChangeText={setNewPost}
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                placeholderTextColor={Colors.textLight}
              />
              <View style={styles.composerActions}>
                <View style={styles.anonymousLabel}>
                  <Ionicons name="shield-checkmark" size={14} color={Colors.textLight} />
                  <Text style={styles.anonymousText}>Anonymous</Text>
                </View>
                <View style={styles.composerButtons}>
                  <Button title="Cancel" variant="outline" onPress={() => setShowComposer(false)} />
                  <Button title="Post" onPress={handlePostAttempt} disabled={!newPost.trim()} />
                </View>
              </View>
            </Card>
          </View>
        )}

        {posts.length === 0 ? (
          <View style={styles.emptyContainer}>
            <View style={styles.emptyIconContainer}>
              <Ionicons name="people" size={48} color={Colors.primary} />
            </View>
            <Text style={styles.emptyTitle}>Be the first to share today</Text>
            <Text style={styles.emptyText}>
              This community is real and anonymous. Your words matter, and someone out there might need to hear them.
            </Text>
          </View>
        ) : (
          <ScrollView style={styles.feed} contentContainerStyle={{ padding: Spacing.lg, paddingTop: 0, paddingBottom: insets.bottom + 20 }} keyboardShouldPersistTaps="always">
            {posts.map((post) => (
              <Card key={post.id} style={styles.postCard}>
                <View style={styles.postHeader}>
                  <View style={styles.postAuthorArea}>
                    <View style={styles.authorAvatar}>
                      <Ionicons name="person" size={16} color={Colors.primary} />
                    </View>
                    <Text style={styles.postAuthor}>{post.display_name}</Text>
                  </View>
                  <Text style={styles.postTime}>{post.created_at}</Text>
                </View>
                <Text style={styles.postContent}>{post.content}</Text>
                <View style={styles.postFooter}>
                  <TouchableOpacity
                    style={styles.likeBtn}
                    onPress={() => toggleLike(post.id)}
                    activeOpacity={0.7}
                  >
                    <Ionicons
                      name={liked[post.id] ? 'heart' : 'heart-outline'}
                      size={18}
                      color={liked[post.id] ? Colors.accent : Colors.textSecondary}
                    />
                    <Text style={[styles.likeCount, liked[post.id] && { color: Colors.accent }]}>{post.likes}</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.commentBtn} activeOpacity={0.7}>
                    <Ionicons name="chatbubble-outline" size={18} color={Colors.textSecondary} />
                    <Text style={styles.commentCount}>Reply</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.reportBtn}
                    onPress={() => handleReport(post.id)}
                    activeOpacity={0.7}
                  >
                    <Ionicons name="flag-outline" size={16} color={Colors.textLight} />
                  </TouchableOpacity>
                </View>
              </Card>
            ))}
          </ScrollView>
        )}

        <Modal
          visible={showCrisisModal}
          transparent
          animationType="fade"
          onRequestClose={() => setShowCrisisModal(false)}
        >
          <View style={styles.modalOverlay}>
            <View style={styles.modalCard}>
              <Ionicons name="heart" size={40} color={Colors.accent} />
              <Text style={styles.modalTitle}>We hear you</Text>
              <Text style={styles.modalText}>
                It sounds like you might be going through something serious. You don't have to face this alone.
              </Text>
              <View style={styles.resourceList}>
                <View style={styles.resourceItem}>
                  <Ionicons name="call" size={16} color={Colors.primary} />
                  <Text style={styles.resourceText}>Crisis Text Line: Text HOME to 741741</Text>
                </View>
                <View style={styles.resourceItem}>
                  <Ionicons name="globe" size={16} color={Colors.primary} />
                  <Text style={styles.resourceText}>IASP: iasp.info/resources</Text>
                </View>
                <View style={styles.resourceItem}>
                  <Ionicons name="call" size={16} color={Colors.primary} />
                  <Text style={styles.resourceText}>Samaritans (UK): 116 123</Text>
                </View>
              </View>
              <View style={styles.modalButtons}>
                <Button title="I need help" onPress={() => { setShowCrisisModal(false); setPendingPost(''); setNewPost(''); setShowComposer(false); }} fullWidth />
                <Button title="I'm okay, continue" variant="outline" onPress={() => { setShowCrisisModal(false); if (pendingPost) submitPost(pendingPost); }} fullWidth />
              </View>
            </View>
          </View>
        </Modal>
      </SafeAreaView>
    </TouchableWithoutFeedback>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: Colors.background },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: Spacing.lg, paddingBottom: Spacing.sm },
  title: { ...Typography.heading1, color: Colors.text },
  subtitle: { ...Typography.body, color: Colors.textSecondary, marginTop: 2 },
  composeBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: Colors.primary, alignItems: 'center', justifyContent: 'center' },
  composerWrapper: { paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm },
  composerCard: {},
  composerLabel: { ...Typography.heading3, color: Colors.text, marginBottom: Spacing.sm },
  composerInput: { backgroundColor: Colors.background, borderRadius: BorderRadius.md, padding: Spacing.md, ...Typography.body, color: Colors.text, minHeight: 80, borderWidth: 1, borderColor: Colors.border },
  composerActions: { marginTop: Spacing.md, gap: Spacing.md },
  anonymousLabel: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  anonymousText: { ...Typography.caption, color: Colors.textLight },
  composerButtons: { flexDirection: 'row', gap: Spacing.sm },
  emptyContainer: { flex: 1, padding: Spacing.xl, justifyContent: 'center', alignItems: 'center', gap: Spacing.lg },
  emptyIconContainer: { width: 80, height: 80, borderRadius: 40, backgroundColor: Colors.primary + '10', alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { ...Typography.heading2, color: Colors.text, textAlign: 'center' },
  emptyText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24, maxWidth: 300 },
  feed: { flex: 1 },
  postCard: {},
  postHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: Spacing.sm },
  postAuthorArea: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  authorAvatar: { width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.primary + '15', alignItems: 'center', justifyContent: 'center' },
  postAuthor: { ...Typography.bodySmall, color: Colors.primary, fontWeight: '600' },
  postTime: { ...Typography.caption, color: Colors.textLight },
  postContent: { ...Typography.body, color: Colors.text, lineHeight: 24, marginBottom: Spacing.md },
  postFooter: { flexDirection: 'row', alignItems: 'center', gap: Spacing.lg, borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: Spacing.sm },
  likeBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  likeCount: { ...Typography.caption, color: Colors.textSecondary },
  commentBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  commentCount: { ...Typography.caption, color: Colors.textSecondary },
  reportBtn: { marginLeft: 'auto', padding: 4 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center', padding: Spacing.xl },
  modalCard: { backgroundColor: Colors.surface, borderRadius: BorderRadius.xl, padding: Spacing.xl, alignItems: 'center', gap: Spacing.lg, width: '100%', maxWidth: 360 },
  modalTitle: { ...Typography.heading2, color: Colors.text },
  modalText: { ...Typography.body, color: Colors.textSecondary, textAlign: 'center', lineHeight: 24 },
  resourceList: { width: '100%', gap: Spacing.sm },
  resourceItem: { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, backgroundColor: Colors.background, borderRadius: BorderRadius.md, padding: Spacing.md },
  resourceText: { ...Typography.bodySmall, color: Colors.text, flex: 1 },
  modalButtons: { width: '100%', gap: Spacing.sm },
});
