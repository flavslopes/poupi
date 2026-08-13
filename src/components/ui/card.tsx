import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors, radius, shadow, spacing } from '@/theme';

interface CardProps extends ViewProps {
  tone?: 'white' | 'green' | 'yellow' | 'muted';
  padded?: boolean;
}

/** Card padrão do Poupi: cantos arredondados, borda suave e sombra leve. */
export function Card({ tone = 'white', padded = true, style, children, ...rest }: CardProps) {
  return (
    <View style={[styles.card, tones[tone], padded && styles.padded, style]} {...rest}>
      {children}
    </View>
  );
}

const tones = StyleSheet.create({
  white: {
    backgroundColor: colors.white,
    borderColor: colors.border,
  },
  green: {
    backgroundColor: colors.greenSoft,
    borderColor: colors.greenBorder,
  },
  yellow: {
    backgroundColor: colors.yellowSoft,
    borderColor: colors.yellowBorder,
  },
  muted: {
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.divider,
  },
});

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    ...shadow.card,
  },
  padded: {
    padding: spacing.lg + 2,
  },
});
