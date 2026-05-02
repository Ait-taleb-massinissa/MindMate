import { create } from 'zustand';
import { User } from '@/src/types';
import { getSupabase, isConfigured } from '@/src/services/supabase';

interface UserState {
  user: User | null;
  loading: boolean;
  setUser: (user: User | null) => void;
  signUp: (email: string, password: string, profile: { wellnessGoals: string; interests: string[] }) => Promise<boolean>;
  signIn: (email: string, password: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  checkTrial: () => boolean;
}

export const useUserStore = create<UserState>((set, get) => ({
  user: null,
  loading: false,
  setUser: (user) => set({ user }),

  signUp: async (email, password, profile) => {
    set({ loading: true });
    try {
      if (!isConfigured()) {
        const trialEnd = new Date();
        trialEnd.setDate(trialEnd.getDate() + 14);
        const newUser: User = {
          id: 'local-' + Date.now(),
          email,
          wellnessGoals: profile.wellnessGoals,
          interests: profile.interests,
          created_at: new Date().toISOString(),
          trial_end: trialEnd.toISOString(),
          tier: 'premium',
          streak_current: 0,
          streak_longest: 0,
          streak_freeze_available: true,
        };
        set({ user: newUser, loading: false });
        return true;
      }

      const supabase = getSupabase();
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error || !data.user) throw error;

      const trialEnd = new Date();
      trialEnd.setDate(trialEnd.getDate() + 14);

      await supabase.from('users').insert({
        id: data.user.id,
        email,
        wellnessGoals: profile.wellnessGoals,
        interests: profile.interests,
        trial_end: trialEnd.toISOString(),
        tier: 'premium',
        streak_current: 0,
        streak_longest: 0,
      });

      const newUser: User = {
        id: data.user.id,
        email,
        wellnessGoals: profile.wellnessGoals,
        interests: profile.interests,
        created_at: new Date().toISOString(),
        trial_end: trialEnd.toISOString(),
        tier: 'premium',
        streak_current: 0,
        streak_longest: 0,
        streak_freeze_available: true,
      };
      set({ user: newUser, loading: false });
      return true;
    } catch (error) {
      console.error('Sign up error:', error);
      set({ loading: false });
      return false;
    }
  },

  signIn: async (email, password) => {
    set({ loading: true });
    try {
      if (!isConfigured()) {
        const newUser: User = {
          id: 'local-' + Date.now(),
          email,
          wellnessGoals: 'General wellness',
          interests: ['Stress relief', 'Better sleep', 'Mindfulness'],
          created_at: new Date().toISOString(),
          trial_end: new Date(Date.now() + 14 * 86400000).toISOString(),
          tier: 'premium',
          streak_current: 0,
          streak_longest: 0,
          streak_freeze_available: true,
        };
        set({ user: newUser, loading: false });
        return true;
      }

      const supabase = getSupabase();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) throw error;

      const { data: profile } = await supabase
        .from('users')
        .select('*')
        .eq('id', data.user.id)
        .single();

      const user: User = {
        id: data.user.id,
        email: data.user.email!,
        wellnessGoals: profile?.wellnessGoals || '',
        interests: profile?.interests || [],
        created_at: profile?.created_at || new Date().toISOString(),
        trial_end: profile?.trial_end,
        tier: profile?.tier || 'free',
        streak_current: profile?.streak_current || 0,
        streak_longest: profile?.streak_longest || 0,
        streak_last_date: profile?.streak_last_date,
        streak_freeze_available: profile?.streak_freeze_available ?? true,
      };
      set({ user, loading: false });
      return true;
    } catch (error) {
      console.error('Sign in error:', error);
      set({ loading: false });
      return false;
    }
  },

  signOut: async () => {
    if (isConfigured()) {
      await getSupabase().auth.signOut();
    }
    set({ user: null });
  },

  checkTrial: () => {
    const { user } = get();
    if (!user?.trial_end) return false;
    return new Date(user.trial_end) > new Date();
  },
}));
