import { create } from 'zustand';
import { MoodEntry } from '@/src/types';
import { getSupabase, isConfigured } from '@/src/services/supabase';
import { getMoodResponse, getWeeklyInsight } from '@/src/services/ai';

interface MoodState {
  entries: MoodEntry[];
  loading: boolean;
  weeklyInsight: string;
  fetchMoods: (userId: string) => Promise<void>;
  submitMood: (userId: string, mood: number, stress: number, notes: string) => Promise<void>;
  getTodayMood: () => MoodEntry | undefined;
  getAverageMood: () => number;
  getMoodTrend: () => 'up' | 'down' | 'stable';
}

export const useMoodStore = create<MoodState>((set, get) => ({
  entries: [],
  loading: false,
  weeklyInsight: '',

  fetchMoods: async (userId: string) => {
    set({ loading: true });
    try {
      if (!isConfigured()) {
        set({ loading: false });
        return;
      }

      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('mood_entries')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(30);

      if (error) throw error;
      set({ entries: data as MoodEntry[], loading: false });

      const weekAgo = new Date();
      weekAgo.setDate(weekAgo.getDate() - 7);
      const weekEntries = data?.filter((e) => new Date(e.created_at) >= weekAgo) || [];
      const recentMoods = weekEntries.map((e) => ({
        mood: e.mood,
        stress: e.stress,
        notes: e.notes,
        date: new Date(e.created_at).toLocaleDateString(),
      }));

      if (recentMoods.length >= 3) {
        const insight = await getWeeklyInsight(recentMoods);
        set({ weeklyInsight: insight });
      }
    } catch (error) {
      console.error('Fetch moods error:', error);
      set({ loading: false });
    }
  },

  submitMood: async (userId, mood, stress, notes) => {
    set({ loading: true });
    try {
      const recentMoods = get().entries.slice(0, 5).map((e) => ({
        mood: e.mood,
        stress: e.stress,
        notes: e.notes,
        date: new Date(e.created_at).toLocaleDateString(),
      }));

      const aiResponse = await getMoodResponse(mood, stress, notes, recentMoods);

      const newEntry: MoodEntry = {
        id: Date.now().toString(),
        user_id: userId,
        mood,
        stress,
        notes,
        ai_response: aiResponse,
        created_at: new Date().toISOString(),
      };

      if (isConfigured()) {
        const supabase = getSupabase();
        await supabase.from('mood_entries').insert({
          user_id: userId,
          mood,
          stress,
          notes,
          ai_response: aiResponse,
        });
      }

      set((state) => ({
        entries: [newEntry, ...state.entries],
        loading: false,
      }));
    } catch (error) {
      console.error('Submit mood error:', error);
      set({ loading: false });
    }
  },

  getTodayMood: () => {
    const today = new Date().toDateString();
    return get().entries.find((e) => new Date(e.created_at).toDateString() === today);
  },

  getAverageMood: () => {
    const { entries } = get();
    if (entries.length === 0) return 0;
    const sum = entries.reduce((acc, e) => acc + e.mood, 0);
    return Math.round((sum / entries.length) * 10) / 10;
  },

  getMoodTrend: () => {
    const { entries } = get();
    if (entries.length < 5) return 'stable';
    const recent = entries.slice(0, 3).reduce((a, e) => a + e.mood, 0) / 3;
    const older = entries.slice(3, 6).reduce((a, e) => a + e.mood, 0) / 3;
    if (recent > older + 0.3) return 'up';
    if (recent < older - 0.3) return 'down';
    return 'stable';
  },
}));
