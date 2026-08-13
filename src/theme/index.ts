import { Platform, type TextStyle, type ViewStyle } from 'react-native';

import { colors } from './colors';

export { colors };

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  pill: 999,
} as const;

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 34,
} as const;

export const shadow: Record<'card' | 'floating', ViewStyle> = {
  card: Platform.select({
    ios: {
      shadowColor: colors.shadow,
      shadowOpacity: 0.06,
      shadowRadius: 12,
      shadowOffset: { width: 0, height: 4 },
    },
    android: { elevation: 2 },
    default: { boxShadow: '0 4px 12px rgba(27, 42, 36, 0.06)' } as ViewStyle,
  })!,
  floating: Platform.select({
    ios: {
      shadowColor: colors.shadow,
      shadowOpacity: 0.16,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 8 },
    },
    android: { elevation: 8 },
    default: { boxShadow: '0 8px 20px rgba(27, 42, 36, 0.16)' } as ViewStyle,
  })!,
};

export const typography: Record<string, TextStyle> = {
  display: { fontSize: fontSize.display, fontWeight: '800', color: colors.ink },
  title: { fontSize: fontSize.xxl, fontWeight: '800', color: colors.ink },
  heading: { fontSize: fontSize.xl, fontWeight: '700', color: colors.ink },
  subheading: { fontSize: fontSize.lg, fontWeight: '700', color: colors.ink },
  body: { fontSize: fontSize.md, fontWeight: '400', color: colors.inkSoft },
  label: { fontSize: fontSize.sm, fontWeight: '600', color: colors.inkSoft },
  caption: { fontSize: fontSize.xs, fontWeight: '500', color: colors.muted },
};
