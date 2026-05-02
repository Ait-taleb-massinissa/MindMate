export interface MoodTag {
  id: string;
  label: string;
  emoji: string;
}

export const MOOD_TAGS: MoodTag[] = [
  { id: 'work',          label: 'Work',          emoji: '💼' },
  { id: 'sleep',         label: 'Sleep',         emoji: '😴' },
  { id: 'relationships', label: 'Relationships', emoji: '❤️' },
  { id: 'exercise',      label: 'Exercise',      emoji: '🏃' },
  { id: 'food',          label: 'Food',          emoji: '🍎' },
  { id: 'health',        label: 'Health',        emoji: '🩺' },
  { id: 'social',        label: 'Social',        emoji: '👥' },
  { id: 'news',          label: 'News/World',    emoji: '🌍' },
  { id: 'finances',      label: 'Finances',      emoji: '💰' },
  { id: 'family',        label: 'Family',        emoji: '🏠' },
];
