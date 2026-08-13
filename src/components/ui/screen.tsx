import { StyleSheet, View, type ViewProps } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { useColors } from '@/contexts/theme-context';
import { spacing } from '@/theme';

interface ScreenProps extends ViewProps {
  /** Aplica padding horizontal padrão. */
  padded?: boolean;
  edges?: readonly Edge[];
}

/** Container base de todas as telas: fundo adaptado ao tema + safe area. */
export function Screen({
  padded = true,
  edges = ['top', 'left', 'right'],
  style,
  children,
  ...rest
}: ScreenProps) {
  const colors = useColors();

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={edges}>
      <View style={[styles.container, padded && styles.padded, style]} {...rest}>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  padded: {
    paddingHorizontal: spacing.xl,
  },
});
