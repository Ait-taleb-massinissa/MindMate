import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Keyboard, TouchableWithoutFeedback } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Card } from '@/src/components/Card';
import { Button } from '@/src/components/Button';
import { Colors, Typography, Spacing, BorderRadius } from '@/src/theme';

const samplePosts = [
  {
    id: '1',
    display_name: 'Anonymous Member',
    content: "Having a rough day. Tried to meditate but my mind kept racing. Anyone else struggle with this?",
    created_at: '2h ago',
    likes: 14,
  },
  {
    id: '2',
    display_name: 'Anonymous Member',
    content: "Day 30 of daily check-ins! I've noticed I'm sleeping better and feeling more calm. Keep going everyone.",
    created_at: '5h ago',
    likes: 42,
  },
  {
    id: '3',
    display_name: 'Anonymous Member',
    content: "The breathing exercise helped me through a panic attack today. Thank you for building this.",
    created_at: '1d ago',
    likes: 67,
  },
  {
    id: '4',
    display_name: 'Anonymous Member',
    content: "Does anyone else feel like they should be doing more self-care but just can't find the energy?",
    created_at: '1d ago',
    likes: 31,
  },
];

export default function CommunityScreen() {
  const [posts, setPosts] = useState(samplePosts);
  const [newPost, setNewPost] = useState('');
  const [showComposer, setShowComposer] = useState(false);
  const [liked, setLiked] = useState<Record<string, boolean>>({});
  const insets = useSafeAreaInsets();

  const handlePost = () => {
    if (!newPost.trim()) return;
    Keyboard.dismiss();
    setPosts([
      {
        id: Date.now().toString(),
        display_name: 'You',
        content: newPost.trim(),
        created_at: 'Just now',
        likes: 0,
      },
      ...posts,
    ]);
    setNewPost('');
    setShowComposer(false);
  };

  const toggleLike = (id: string) => {
    setLiked((prev) => ({ ...prev, [id]: !prev[id] }));
    setPosts((prev) =>
      prev.map((p) => (p.id === id ? { ...p, likes: liked[id] ? p.likes - 1 : p.likes + 1 } : p))
    );
  };

  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
      <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Community</Text>
            <Text style={styles.subtitle}>You're not alone in this</Text>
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
                  <Button title="Post" onPress={handlePost} disabled={!newPost.trim()} />
                </View>
              </View>
            </Card>
          </View>
        )}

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
              </View>
            </Card>
          ))}
        </ScrollView>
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
  feed: { flex: 1 },
  feedContent: { padding: Spacing.lg, paddingTop: 0 },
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
});
