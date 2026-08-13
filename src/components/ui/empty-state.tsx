import { StyleSheet, Text, View } from 'react-native';

import { Dindim, type DindimPose } from '@/components/dindim';
import { Button } from '@/components/ui/button';
import { colors, fontSize, spacing } from '@/theme';

interface EmptyStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
  pose?: DindimPose;
}

export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  pose = 'front',
}: EmptyStateProps) {
  return (
    <View style={styles.container}>
      <Dindim pose={pose} size={128} />
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.message}>{message}</Text>
      {actionLabel && (
        <Button label={actionLabel} onPress={onAction} fullWidth={false} style={styles.action} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
    gap: spacing.sm,
  },
  title: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    color: colors.ink,
    marginTop: spacing.md,
  },
  message: {
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 300,
  },
  action: {
    marginTop: spacing.md,
  },
});
