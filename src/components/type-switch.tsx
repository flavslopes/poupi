import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, fontSize, radius, spacing } from '@/theme';
import type { TransactionType } from '@/types';

interface TypeSwitchProps {
  value: TransactionType;
  onChange: (type: TransactionType) => void;
}

/** Alterna entre receita e despesa. */
export function TypeSwitch({ value, onChange }: TypeSwitchProps) {
  return (
    <View style={styles.container}>
      <Option
        active={value === 'income'}
        activeColor={colors.green}
        icon="arrow-down-circle"
        label="Recebi"
        onPress={() => onChange('income')}
      />
      <Option
        active={value === 'expense'}
        activeColor={colors.expense}
        icon="arrow-up-circle"
        label="Gastei"
        onPress={() => onChange('expense')}
      />
    </View>
  );
}

function Option({
  active,
  activeColor,
  icon,
  label,
  onPress,
}: {
  active: boolean;
  activeColor: string;
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ selected: active }}
      style={[styles.option, active && { backgroundColor: colors.white, borderColor: activeColor }]}>
      <Ionicons name={icon} size={18} color={active ? activeColor : colors.muted} />
      <Text style={[styles.label, active && { color: activeColor }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    gap: spacing.sm,
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: spacing.xs + 2,
  },
  option: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  label: {
    fontSize: fontSize.sm,
    fontWeight: '700',
    color: colors.muted,
  },
});
