// Single source of truth for the app's look (the brief asks for theme tokens).
// Components import from here instead of repeating literal values.

export const colors = {
  background: '#f3f4f6',
  surface: '#ffffff',
  textPrimary: '#111827',
  textSecondary: '#6b7280',
  textOnDark: '#ffffff',
  border: '#d1d5db',
  primary: '#111827',
  accent: '#ef4444', // favourite heart
  danger: '#b91c1c',
  placeholder: '#e5e7eb',
  placeholderText: '#9ca3af',
};

// 4-point spacing scale.
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 48,
};

export const radius = {
  md: 12,
  pill: 999,
};

export const typography = {
  title: { fontSize: 24, fontWeight: '700' as const },
  heading: { fontSize: 18, fontWeight: '600' as const },
  body: { fontSize: 15 },
  caption: { fontSize: 13 },
};

// Minimum touch target: 44 pt on iOS, 48 dp on Android. 48 satisfies both.
export const MIN_TOUCH = 48;
