import { StyleSheet, View, type ViewProps } from 'react-native';

import { useColors } from '@/contexts/theme-context';
import { radius, shadow, spacing } from '@/theme';

interface CardProps extends ViewProps {
  tone?: 'white' | 'green' | 'yellow' | 'muted';
  padded?: boolean;
}

/** Card padrão do Poupi: cantos arredondados, borda suave e sombra leve. Adaptado ao tema. */
export function Card({ tone = 'white', padded = true, style, children, ...rest }: CardProps) {
  const colors = useColors();

  const toneStyle = {
    white: { backgroundColor: colors.surface, borderColor: colors.border },
    green: { backgroundColor: colors.greenSoft, borderColor: colors.greenBorder },
    yellow: { backgroundColor: colors.yellowSoft, borderColor: colors.yellowBorder },
    muted: { backgroundColor: colors.surfaceMuted, borderColor: colors.divider },
  }[tone];

  return (
    <View
      style={[styles.card, toneStyle, padded && styles.padded, style]}
      {...rest}>
      {children}
    </View>
  );
}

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
