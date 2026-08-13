import { StyleSheet, View, type ViewProps } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { colors, spacing } from '@/theme';

interface ScreenProps extends ViewProps {
  /** Aplica padding horizontal padrão. */
  padded?: boolean;
  edges?: readonly Edge[];
}

/** Container base de todas as telas: fundo branco + safe area. */
export function Screen({
  padded = true,
  edges = ['top', 'left', 'right'],
  style,
  children,
  ...rest
}: ScreenProps) {
  return (
    <SafeAreaView style={styles.safe} edges={edges}>
      <View style={[styles.container, padded && styles.padded, style]} {...rest}>
        {children}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  container: {
    flex: 1,
  },
  padded: {
    paddingHorizontal: spacing.xl,
  },
});
