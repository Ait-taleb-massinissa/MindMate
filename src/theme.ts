export const Colors = {
  primary: '#6C63FF',
  primaryLight: '#8B85FF',
  primaryDark: '#5A52E0',
  accent: '#FF6584',
  accentLight: '#FF8FA3',
  background: '#F8F9FE',
  backgroundDark: '#121212',
  surface: '#FFFFFF',
  surfaceDark: '#1E1E1E',
  card: '#FFFFFF',
  text: '#1A1A2E',
  textSecondary: '#6B7280',
  textLight: '#9CA3AF',
  border: '#E5E7EB',
  borderDark: '#374151',
  success: '#34D399',
  warning: '#FBBF24',
  error: '#EF4444',
  calm: '#6EE7B7',
  energy: '#F59E0B',
  focus: '#60A5FA',
  joy: '#F472B6',
  mood1: '#EF4444',
  mood2: '#F97316',
  mood3: '#FBBF24',
  mood4: '#34D399',
  mood5: '#10B981',
  gradient1: '#6C63FF',
  gradient2: '#FF6584',
  gradient3: '#34D399',
};

export const Typography = {
  heading1: { fontSize: 32, fontWeight: '800' as const, lineHeight: 40 },
  heading2: { fontSize: 24, fontWeight: '700' as const, lineHeight: 32 },
  heading3: { fontSize: 20, fontWeight: '600' as const, lineHeight: 28 },
  body: { fontSize: 16, fontWeight: '400' as const, lineHeight: 24 },
  bodySmall: { fontSize: 14, fontWeight: '400' as const, lineHeight: 20 },
  caption: { fontSize: 12, fontWeight: '500' as const, lineHeight: 16 },
  button: { fontSize: 16, fontWeight: '600' as const, lineHeight: 24 },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  full: 9999,
};

export const theme = {
  colors: Colors,
  typography: Typography,
  spacing: Spacing,
  borderRadius: BorderRadius,
};
