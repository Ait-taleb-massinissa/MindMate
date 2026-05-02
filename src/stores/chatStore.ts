import { create } from 'zustand';
import { ChatMessage } from '@/src/types';
import { getSupabase, isConfigured } from '@/src/services/supabase';
import { getChatResponse } from '@/src/services/ai';

interface ChatState {
  messages: ChatMessage[];
  loading: boolean;
  isTyping: boolean;
  fetchMessages: (userId: string) => Promise<void>;
  sendMessage: (userId: string, content: string, userProfile?: { wellnessGoals: string; interests: string[] }, todayContext?: string) => Promise<void>;
  clearChat: (userId: string) => Promise<void>;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  loading: false,
  isTyping: false,

  fetchMessages: async (userId: string) => {
    set({ loading: true });
    try {
      if (!isConfigured()) {
        set({ messages: [], loading: false });
        return;
      }

      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: true })
        .limit(50);

      if (error) throw error;
      set({ messages: data as ChatMessage[], loading: false });
    } catch (error) {
      console.error('Fetch messages error:', error);
      set({ loading: false });
    }
  },

  sendMessage: async (userId, content, userProfile, todayContext) => {
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      user_id: userId,
      role: 'user',
      content,
      created_at: new Date().toISOString(),
    };

    set((state) => ({
      messages: [...state.messages, userMsg],
      isTyping: true,
    }));

    const allMessages = [...get().messages, userMsg].map((m) => ({
      role: m.role,
      content: m.content,
    }));

    const profile = userProfile ? {
      ...userProfile,
      wellnessGoals: Array.isArray(userProfile.wellnessGoals)
        ? userProfile.wellnessGoals
        : [userProfile.wellnessGoals],
    } : undefined;

    const aiResponse = await getChatResponse(allMessages, profile, todayContext);

    const assistantMsg: ChatMessage = {
      id: (Date.now() + 1).toString(),
      user_id: userId,
      role: 'assistant',
      content: aiResponse,
      created_at: new Date().toISOString(),
    };

    set((state) => ({
      messages: [...state.messages, assistantMsg],
      isTyping: false,
    }));

    if (isConfigured()) {
      try {
        const supabase = getSupabase();
        await supabase.from('chat_messages').insert([
          { user_id: userId, role: 'user', content },
          { user_id: userId, role: 'assistant', content: aiResponse },
        ]);
      } catch (error) {
        console.error('Save chat error:', error);
      }
    }
  },

  clearChat: async (userId: string) => {
    if (isConfigured()) {
      await getSupabase().from('chat_messages').delete().eq('user_id', userId);
    }
    set({ messages: [] });
  },
}));
