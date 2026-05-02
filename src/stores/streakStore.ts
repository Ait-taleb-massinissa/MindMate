import { create } from 'zustand';
import { getSupabase } from '../services/supabase';

interface StreakState {
  current: number;
  longest: number;
  lastDate: string | null;
  loading: boolean;
  fetchStreak: (userId: string) => Promise<void>;
  updateStreak: (userId: string) => Promise<{ newStreak: number; milestone: boolean }>;
}

export const useStreakStore = create<StreakState>((set, get) => ({
  current: 0,
  longest: 0,
  lastDate: null,
  loading: false,

  fetchStreak: async (userId) => {
    set({ loading: true });
    const supabase = getSupabase();
    const { data } = await supabase
      .from('users')
      .select('streak_current, streak_longest, streak_last_date')
      .eq('id', userId)
      .single();
    if (data) {
      set({
        current: data.streak_current ?? 0,
        longest: data.streak_longest ?? 0,
        lastDate: data.streak_last_date ?? null,
      });
    }
    set({ loading: false });
  },

  updateStreak: async (userId) => {
    const today = new Date().toISOString().split('T')[0];
    const { current, longest, lastDate } = get();

    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split('T')[0];

    let newStreak = 1;
    if (lastDate === yesterdayStr) {
      newStreak = current + 1;
    } else if (lastDate === today) {
      return { newStreak: current, milestone: false };
    }

    const newLongest = Math.max(longest, newStreak);
    const milestone = [3, 7, 14, 30, 60, 100].includes(newStreak);

    const supabase = getSupabase();
    await supabase
      .from('users')
      .update({
        streak_current: newStreak,
        streak_longest: newLongest,
        streak_last_date: today,
      })
      .eq('id', userId);

    set({ current: newStreak, longest: newLongest, lastDate: today });
    return { newStreak, milestone };
  },
}));
