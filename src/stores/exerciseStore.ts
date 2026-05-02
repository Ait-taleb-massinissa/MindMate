import { create } from 'zustand';
import { supabase } from '../services/supabase';

interface CompletionRecord {
  exercise_id: string;
  completed_at: string;
  duration_seconds?: number;
}

interface ExerciseState {
  completions: CompletionRecord[];
  favorites: string[];
  loading: boolean;
  fetchData: (userId: string) => Promise<void>;
  logCompletion: (userId: string, exerciseId: string, duration: number) => Promise<void>;
  toggleFavorite: (userId: string, exerciseId: string) => Promise<void>;
  getCount: (exerciseId: string) => number;
  isFavorite: (exerciseId: string) => boolean;
}

export const useExerciseStore = create<ExerciseState>((set, get) => ({
  completions: [],
  favorites: [],
  loading: false,

  fetchData: async (userId) => {
    set({ loading: true });
    const [{ data: comps }, { data: favs }] = await Promise.all([
      supabase.from('exercise_completions').select('*').eq('user_id', userId).order('completed_at', { ascending: false }),
      supabase.from('exercise_favorites').select('exercise_id').eq('user_id', userId),
    ]);
    set({
      completions: comps ?? [],
      favorites: (favs ?? []).map(f => f.exercise_id),
      loading: false,
    });
  },

  logCompletion: async (userId, exerciseId, duration) => {
    const record = { user_id: userId, exercise_id: exerciseId, duration_seconds: duration };
    await supabase.from('exercise_completions').insert(record);
    set(state => ({ completions: [{ ...record, completed_at: new Date().toISOString() }, ...state.completions] }));
  },

  toggleFavorite: async (userId, exerciseId) => {
    const { favorites } = get();
    const isFav = favorites.includes(exerciseId);
    if (isFav) {
      await supabase.from('exercise_favorites')
        .delete().eq('user_id', userId).eq('exercise_id', exerciseId);
      set(state => ({ favorites: state.favorites.filter(f => f !== exerciseId) }));
    } else {
      await supabase.from('exercise_favorites').insert({ user_id: userId, exercise_id: exerciseId });
      set(state => ({ favorites: [...state.favorites, exerciseId] }));
    }
  },

  getCount: (exerciseId) => get().completions.filter(c => c.exercise_id === exerciseId).length,
  isFavorite: (exerciseId) => get().favorites.includes(exerciseId),
}));
