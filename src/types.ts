export interface User {
  id: string;
  email: string;
  wellnessGoals: string[];
  interests: string[];
  created_at: string;
  trial_end?: string;
  tier: 'free' | 'premium';
  streak_current: number;
  streak_longest: number;
  streak_last_date?: string;
  streak_freeze_available: boolean;
  chat_summary?: string;
  chat_msg_count?: number;
  notification_time?: string;
  trial_days?: number;
}

export interface MoodEntry {
  id: string;
  user_id: string;
  mood: number;
  stress: number;
  notes: string;
  ai_response?: string;
  tags?: string[];
  sleep_hours?: number;
  sleep_quality?: number;
  created_at: string;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}

export interface Exercise {
  id: string;
  title: string;
  description: string;
  duration: number;
  category: string;
  icon: string;
  type: 'guided' | 'interactive' | 'breathing' | 'journal' | 'gratitude' | 'relaxation' | 'somatic' | 'letter' | 'defusion' | 'activation' | 'physiological_sigh';
  steps?: string[];
  content?: string;
  color?: string;
}

export interface CommunityPost {
  id: string;
  user_id: string;
  display_name: string;
  content: string;
  anonymous: boolean;
  created_at: string;
  likes: number;
}
