import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { getCategory } from '@/constants/categories';
import { useFinance } from '@/contexts/finance-context';
import { useColors } from '@/contexts/theme-context';
import { fontSize, radius, spacing } from '@/theme';
import type { RecurringBill } from '@/types';
import { formatCurrency } from '@/utils/format';

interface RecurringBillCardProps {
  bill: RecurringBill;
  monthKey?: string;
  onEdit?: (bill: RecurringBill) => void;
}

export function RecurringBillCard({ bill, monthKey: customMonth, onEdit }: RecurringBillCardProps) {
  const colors = useColors();
  const { selectedMonth, toggleBillPaid } = useFinance();

  const activeMonth = customMonth ?? selectedMonth;
  const isPaid = (bill.paidMonths ?? []).includes(activeMonth);
  const category = getCategory(bill.categoryId);

  return (
    <Card style={[styles.card, isPaid && styles.cardPaid]} tone={isPaid ? 'green' : 'white'}>
      <View style={styles.content}>
        {/* Ícone da Conta */}
        <View style={[styles.iconBox, { backgroundColor: `${bill.color || category.color}1A` }]}>
          <Ionicons
            name={(bill.icon || category.icon) as keyof typeof Ionicons.glyphMap}
            size={22}
            color={bill.color || category.color}
          />
        </View>

        {/* Textos */}
        <View style={styles.textContainer}>
          <Text style={[styles.title, { color: colors.ink }]} numberOfLines={1}>
            {bill.name}
          </Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>
            Vence todo dia {bill.dueDay} · {category.label}
          </Text>
        </View>

        {/* Valor e Ação */}
        <View style={styles.rightContainer}>
          <Text style={[styles.amount, { color: colors.ink }]}>{formatCurrency(bill.amount)}</Text>

          <View style={styles.actionsRow}>
            {onEdit && (
              <Pressable
                onPress={() => onEdit(bill)}
                hitSlop={8}
                style={styles.editBtn}
                accessibilityRole="button"
                accessibilityLabel="Editar conta">
                <Ionicons name="create-outline" size={18} color={colors.muted} />
              </Pressable>
            )}

            <Pressable
              style={[
                styles.payChip,
                isPaid
                  ? { backgroundColor: colors.greenSoft, borderColor: colors.greenBorder }
                  : { backgroundColor: colors.yellowSoft, borderColor: colors.border },
              ]}
              onPress={() => toggleBillPaid(bill.id, activeMonth)}
              accessibilityRole="button"
              accessibilityLabel={isPaid ? 'Desmarcar como paga' : 'Marcar como paga'}>
              <Ionicons
                name={isPaid ? 'checkmark-circle' : 'time-outline'}
                size={14}
                color={isPaid ? colors.greenDeep : colors.yellowDark}
              />
              <Text
                style={[
                  styles.payChipText,
                  { color: isPaid ? colors.greenDeep : colors.yellowDark },
                ]}>
                {isPaid ? 'Paga' : 'Pagar'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingVertical: spacing.md,
  },
  cardPaid: {
    opacity: 0.85,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  iconBox: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: fontSize.xs,
  },
  rightContainer: {
    alignItems: 'flex-end',
    gap: 4,
  },
  amount: {
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  editBtn: {
    padding: 2,
  },
  payChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 3,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  payChipText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
});
