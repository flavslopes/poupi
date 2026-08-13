import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { useColors } from '@/contexts/theme-context';
import { useBudget } from '@/contexts/budget-context';
import { useFinance } from '@/contexts/finance-context';
import { EXPENSE_CATEGORIES } from '@/constants/categories';
import { fontSize, radius, spacing } from '@/theme';
import { formatCurrency } from '@/utils/format';

/**
 * Card interativo que mostra os limites mensais por categoria
 * e o progresso atual dos gastos.
 * Pressionar uma categoria abre o modal de configuração.
 */
export function CategoryLimitCard() {
  const colors = useColors();
  const router = useRouter();
  const { budgets, getBudget } = useBudget();
  const { expensesByCategory, selectedMonth } = useFinance();

  const expenses = expensesByCategory(selectedMonth);
  const expMap = new Map(expenses.map((e) => [e.categoryId, e.total]));

  // Categorias que têm limite definido ou que têm gasto no mês
  const activeCategories = useMemo(() => {
    const withBudget = budgets.map((b) => b.categoryId);
    const withExpense = expenses.map((e) => e.categoryId);
    const allIds = [...new Set([...withBudget, ...withExpense])];
    return allIds
      .map((id) => EXPENSE_CATEGORIES.find((c) => c.id === id))
      .filter(Boolean) as typeof EXPENSE_CATEGORIES;
  }, [budgets, expenses]);

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      {/* Header */}
      <View style={styles.header}>
        <Ionicons name="wallet-outline" size={18} color={colors.greenDark} />
        <Text style={[styles.title, { color: colors.ink }]}>Limite por Categoria</Text>
        <Pressable
          onPress={() => router.push('/categoria-limite')}
          hitSlop={8}
          style={({ pressed }) => [
            styles.editBtn,
            { backgroundColor: colors.greenSoft, borderColor: colors.greenBorder },
            pressed && { opacity: 0.7 },
          ]}>
          <Ionicons name="settings-outline" size={13} color={colors.greenDark} />
          <Text style={[styles.editBtnText, { color: colors.greenDark }]}>Configurar</Text>
        </Pressable>
      </View>

      {activeCategories.length === 0 ? (
        <Pressable
          onPress={() => router.push('/categoria-limite')}
          style={[styles.emptyBox, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
          <Ionicons name="add-circle-outline" size={24} color={colors.muted} />
          <Text style={[styles.emptyText, { color: colors.muted }]}>
            Toque para definir limites mensais por categoria
          </Text>
        </Pressable>
      ) : (
        <View style={styles.list}>
          {activeCategories.map((cat) => {
            const spent = expMap.get(cat.id) ?? 0;
            const budget = getBudget(cat.id);
            const limit = budget?.limit ?? 0;
            const hasBudget = limit > 0;
            const pct = hasBudget ? Math.min((spent / limit) * 100, 100) : 0;
            const over = hasBudget && spent > limit;
            const warn = hasBudget && pct >= 90 && !over;

            const barColor = over ? colors.danger : warn ? colors.yellow : colors.green;

            return (
              <Pressable
                key={cat.id}
                onPress={() => router.push(`/categoria-limite?id=${cat.id}`)}
                style={({ pressed }) => [
                  styles.catRow,
                  { borderBottomColor: colors.divider },
                  pressed && { opacity: 0.7 },
                ]}>
                {/* Ícone */}
                <View style={[styles.catIcon, { backgroundColor: cat.color + '20' }]}>
                  <Ionicons name={cat.icon as any} size={16} color={cat.color} />
                </View>

                {/* Info */}
                <View style={styles.catInfo}>
                  <View style={styles.catTop}>
                    <Text style={[styles.catLabel, { color: colors.ink }]}>{cat.label}</Text>
                    <Text style={[styles.catValue, { color: over ? colors.danger : colors.ink }]}>
                      {formatCurrency(spent)}
                      {hasBudget && (
                        <Text style={[styles.catLimit, { color: colors.muted }]}>
                          {' '}/ {formatCurrency(limit)}
                        </Text>
                      )}
                    </Text>
                  </View>

                  {hasBudget && (
                    <View style={[styles.barTrack, { backgroundColor: colors.surfaceMuted }]}>
                      <View
                        style={[
                          styles.barFill,
                          { width: `${pct}%` as any, backgroundColor: barColor },
                        ]}
                      />
                    </View>
                  )}

                  {!hasBudget && (
                    <Text style={[styles.noLimit, { color: colors.muted }]}>
                      Sem limite definido
                    </Text>
                  )}

                  {over && (
                    <Text style={[styles.alertMsg, { color: colors.danger }]}>
                      ⚠️ Limite ultrapassado em {formatCurrency(spent - limit)}
                    </Text>
                  )}
                  {warn && (
                    <Text style={[styles.alertMsg, { color: colors.yellowDark }]}>
                      🟡 {Math.round(pct)}% do limite usado
                    </Text>
                  )}
                </View>

                <Ionicons name="chevron-forward" size={14} color={colors.muted} />
              </Pressable>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: radius.xl,
    borderWidth: 1,
    padding: spacing.lg + 2,
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: '800',
    flex: 1,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
  editBtnText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  emptyBox: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderStyle: 'dashed',
    padding: spacing.xl,
    alignItems: 'center',
    gap: spacing.sm,
  },
  emptyText: {
    fontSize: fontSize.sm,
    textAlign: 'center',
    lineHeight: 20,
  },
  list: {
    gap: 0,
  },
  catRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.md,
    borderBottomWidth: 1,
  },
  catIcon: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catInfo: {
    flex: 1,
    gap: 4,
  },
  catTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  catLabel: {
    fontSize: fontSize.sm,
    fontWeight: '600',
  },
  catValue: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  catLimit: {
    fontWeight: '400',
  },
  barTrack: {
    height: 5,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  noLimit: {
    fontSize: fontSize.xs,
  },
  alertMsg: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
});
