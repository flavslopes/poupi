import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { getCategory } from '@/constants/categories';
import { useFinance } from '@/contexts/finance-context';
import { useColors } from '@/contexts/theme-context';
import { fontSize, radius, spacing } from '@/theme';
import { formatCurrency } from '@/utils/format';

export function RecurringExpensesCard() {
  const router = useRouter();
  const colors = useColors();
  const { recurringBills, selectedMonth, toggleBillPaid } = useFinance();

  if (recurringBills.length === 0) {
    return (
      <Card style={styles.card}>
        <View style={styles.header}>
          <View style={[styles.iconBadge, { backgroundColor: colors.greenSoft, borderColor: colors.greenBorder }]}>
            <Ionicons name="repeat-outline" size={20} color={colors.greenDeep} />
          </View>
          <View style={styles.headerTexts}>
            <Text style={[styles.title, { color: colors.ink }]}>Assinaturas & Contas Fixas</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>Organize seus gastos recorrentes</Text>
          </View>
        </View>

        <Pressable
          style={[styles.emptyBtn, { backgroundColor: colors.greenSoft, borderColor: colors.greenBorder }]}
          onPress={() => router.push('/contas-fixas')}>
          <Ionicons name="add-circle-outline" size={16} color={colors.greenDeep} />
          <Text style={[styles.emptyBtnText, { color: colors.greenDeep }]}>Cadastrar assinaturas e contas fixas</Text>
        </Pressable>
      </Card>
    );
  }

  const monthlyTotal = recurringBills.reduce((sum, item) => sum + item.amount, 0);
  const annualTotal = monthlyTotal * 12;

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={[styles.iconBadge, { backgroundColor: colors.greenSoft, borderColor: colors.greenBorder }]}>
          <Ionicons name="repeat-outline" size={20} color={colors.greenDeep} />
        </View>
        <View style={styles.headerTexts}>
          <Text style={[styles.title, { color: colors.ink }]}>Assinaturas & Contas Fixas</Text>
          <Text style={[styles.subtitle, { color: colors.muted }]}>Acompanhe seus gastos recorrentes</Text>
        </View>
        <Pressable onPress={() => router.push('/contas-fixas')} hitSlop={8}>
          <Text style={[styles.linkText, { color: colors.greenDeep }]}>Ver todas</Text>
        </Pressable>
      </View>

      {/* Projeção Anual Real */}
      <View style={[styles.annualBanner, { backgroundColor: colors.yellowSoft, borderColor: colors.yellowBorder }]}>
        <Ionicons name="alert-circle-outline" size={20} color={colors.yellowDark} />
        <View style={styles.annualTexts}>
          <Text style={[styles.annualTitle, { color: colors.muted }]}>Impacto Anual Acumulado</Text>
          <Text style={[styles.annualValue, { color: colors.ink }]}>
            {formatCurrency(annualTotal)}{' '}
            <Text style={[styles.annualSub, { color: colors.muted }]}>/ ano em fixos</Text>
          </Text>
        </View>
      </View>

      {/* Lista Real de Recorrentes */}
      <View style={styles.itemsList}>
        {recurringBills.slice(0, 4).map((item) => {
          const isPaid = (item.paidMonths ?? []).includes(selectedMonth);
          const category = getCategory(item.categoryId);

          return (
            <Pressable
              key={item.id}
              style={[styles.itemRow, { backgroundColor: colors.surfaceMuted }, isPaid && styles.itemRowPaid]}
              onPress={() => toggleBillPaid(item.id, selectedMonth)}>
              <View style={styles.itemLeft}>
                <View style={[styles.itemIcon, isPaid && { backgroundColor: colors.greenSoft }]}>
                  <Ionicons
                    name={isPaid ? 'checkmark-circle' : ((item.icon || category.icon) as keyof typeof Ionicons.glyphMap)}
                    size={20}
                    color={isPaid ? colors.green : item.color || category.color}
                  />
                </View>
                <View style={styles.itemTextContainer}>
                  <Text style={[styles.itemName, { color: colors.ink }, isPaid && styles.itemNamePaid]} numberOfLines={1}>
                    {item.name}
                  </Text>
                  <Text style={[styles.itemCategory, { color: colors.muted }]}>
                    Vence dia {item.dueDay} · {category.label}
                  </Text>
                </View>
              </View>
              <Text style={[styles.itemAmount, { color: colors.expense }, isPaid && styles.itemAmountPaid]}>
                {formatCurrency(item.amount)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.hint, { color: colors.muted }]}>💡 Toque em um item para marcar como pago no mês.</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  iconBadge: {
    width: 36,
    height: 36,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  headerTexts: {
    flex: 1,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: fontSize.xs,
  },
  linkText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  emptyBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  emptyBtnText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  annualBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  annualTexts: {
    flex: 1,
  },
  annualTitle: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  annualValue: {
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  annualSub: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  itemsList: {
    gap: spacing.xs,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  itemRowPaid: {
    opacity: 0.7,
  },
  itemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    flex: 1,
    marginRight: spacing.sm,
  },
  itemIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  itemTextContainer: {
    flex: 1,
  },
  itemName: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  itemNamePaid: {
    textDecorationLine: 'line-through',
    opacity: 0.7,
  },
  itemCategory: {
    fontSize: fontSize.xs,
  },
  itemAmount: {
    fontSize: fontSize.sm,
    fontWeight: '800',
  },
  itemAmountPaid: {
    opacity: 0.6,
  },
  hint: {
    fontSize: fontSize.xs,
    textAlign: 'center',
    marginTop: 4,
  },
});
