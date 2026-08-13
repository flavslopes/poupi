import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { getCategory } from '@/constants/categories';
import { colors, fontSize, radius, spacing } from '@/theme';
import type { Transaction } from '@/types';
import { friendlyDate } from '@/utils/date';
import { formatCurrency } from '@/utils/format';

interface TransactionItemProps {
  transaction: Transaction;
  onPress?: () => void;
  onLongPress?: () => void;
}

export function TransactionItem({ transaction, onPress, onLongPress }: TransactionItemProps) {
  const category = getCategory(transaction.categoryId);
  const isIncome = transaction.type === 'income';

  return (
    <Pressable
      onPress={onPress}
      onLongPress={onLongPress}
      accessibilityRole="button"
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}>
      <View style={[styles.icon, { backgroundColor: `${category.color}1A` }]}>
        <Ionicons name={category.icon as keyof typeof Ionicons.glyphMap} size={20} color={category.color} />
      </View>

      <View style={styles.texts}>
        <Text style={styles.title} numberOfLines={1}>
          {transaction.description || category.label}
        </Text>
        <Text style={styles.subtitle} numberOfLines={1}>
          {category.label} · {friendlyDate(transaction.date)}
        </Text>
      </View>

      <Text style={[styles.amount, isIncome ? styles.income : styles.expense]} numberOfLines={1}>
        {isIncome ? '+' : '−'} {formatCurrency(transaction.amount)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
  },
  pressed: {
    opacity: 0.6,
  },
  icon: {
    width: 44,
    height: 44,
    borderRadius: radius.md + 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: '700',
    color: colors.ink,
  },
  subtitle: {
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  amount: {
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  income: {
    color: colors.income,
  },
  expense: {
    color: colors.expense,
  },
});
