import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';

import { useColors } from '@/contexts/theme-context';
import { useAuth } from '@/contexts/auth-context';
import { useFinance } from '@/contexts/finance-context';
import { EXPENSE_CATEGORIES } from '@/constants/categories';
import { fontSize, radius, spacing } from '@/theme';
import { formatCurrency } from '@/utils/format';

// ─── Mapeamento de categorias nos 3 grupos ────────────────────────────────────

const NEEDS_IDS = ['moradia', 'mercado', 'saude', 'transporte', 'contas', 'educacao'];
const WANTS_IDS = ['alimentacao', 'lazer', 'compras'];
// Outros gastos que não se enquadram em needs/wants vão para "outros"

interface BudgetGroup {
  key: 'needs' | 'wants' | 'savings';
  label: string;
  emoji: string;
  targetPct: number; // % ideal da renda
  spent: number;
  budget: number;
}

export function BudgetOverviewCard() {
  const colors = useColors();
  const { user } = useAuth();
  const { summary, expensesByCategory, selectedMonth } = useFinance();

  const income = user?.monthlyIncome ?? summary.income;

  const groups = useMemo<BudgetGroup[]>(() => {
    if (income <= 0) return [];

    const expenses = expensesByCategory(selectedMonth);
    const expMap = new Map(expenses.map((e) => [e.categoryId, e.total]));

    const needsSpent = NEEDS_IDS.reduce((sum, id) => sum + (expMap.get(id) ?? 0), 0);
    const wantsSpent = WANTS_IDS.reduce((sum, id) => sum + (expMap.get(id) ?? 0), 0);
    // Poupança = o que sobrou (renda - despesas totais) — simplificado
    const savingsSpent = Math.max(0, income - summary.expense);

    return [
      {
        key: 'needs',
        label: 'Necessidades',
        emoji: '🏠',
        targetPct: 50,
        spent: needsSpent,
        budget: income * 0.5,
      },
      {
        key: 'wants',
        label: 'Desejos',
        emoji: '🎮',
        targetPct: 30,
        spent: wantsSpent,
        budget: income * 0.3,
      },
      {
        key: 'savings',
        label: 'Poupança',
        emoji: '🐷',
        targetPct: 20,
        // Para poupança, mostrar quanto foi guardado vs. meta
        spent: savingsSpent,
        budget: income * 0.2,
      },
    ];
  }, [income, expensesByCategory, selectedMonth, summary.expense]);

  if (income <= 0) {
    return (
      <View style={[styles.card, { backgroundColor: colors.surfaceMuted, borderColor: colors.border }]}>
        <View style={styles.header}>
          <Ionicons name="pie-chart-outline" size={18} color={colors.greenDark} />
          <Text style={[styles.title, { color: colors.ink }]}>Orçamento Dindim</Text>
        </View>
        <Text style={[styles.emptyText, { color: colors.muted }]}>
          Cadastre sua renda mensal no perfil para ver o orçamento sugerido pelo Dindim (regra 50-30-20).
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.header}>
        <Ionicons name="pie-chart" size={18} color={colors.greenDark} />
        <Text style={[styles.title, { color: colors.ink }]}>Orçamento Dindim</Text>
        <Text style={[styles.ruleBadge, { backgroundColor: colors.greenSoft, color: colors.greenDark }]}>
          50-30-20
        </Text>
      </View>

      <Text style={[styles.subtitle, { color: colors.muted }]}>
        Baseado na renda de {formatCurrency(income)}
      </Text>

      <View style={styles.groups}>
        {groups.map((group) => {
          const pct = group.key === 'savings'
            ? Math.min((group.spent / group.budget) * 100, 100)
            : Math.min((group.spent / group.budget) * 100, 100);
          const over = group.key !== 'savings' && group.spent > group.budget;
          const barColor = over
            ? colors.danger
            : pct >= 80
            ? colors.yellow
            : colors.green;

          return (
            <View key={group.key} style={styles.groupRow}>
              <View style={styles.groupTop}>
                <Text style={styles.groupEmoji}>{group.emoji}</Text>
                <View style={styles.groupTexts}>
                  <Text style={[styles.groupLabel, { color: colors.ink }]}>{group.label}</Text>
                  <Text style={[styles.groupTarget, { color: colors.muted }]}>
                    meta: {group.targetPct}% ({formatCurrency(group.budget)})
                  </Text>
                </View>
                <View style={styles.groupRight}>
                  <Text style={[styles.groupValue, { color: over ? colors.danger : colors.ink }]}>
                    {formatCurrency(group.key === 'savings' ? group.spent : group.spent)}
                  </Text>
                  {over && (
                    <Ionicons name="warning" size={12} color={colors.danger} />
                  )}
                </View>
              </View>

              {/* Barra de progresso */}
              <View style={[styles.barTrack, { backgroundColor: colors.surfaceMuted }]}>
                <View
                  style={[
                    styles.barFill,
                    {
                      width: `${Math.min(pct, 100)}%` as any,
                      backgroundColor: barColor,
                    },
                  ]}
                />
              </View>

              {over && (
                <Text style={[styles.alertText, { color: colors.danger }]}>
                  ⚠️ Acima do limite sugerido em {formatCurrency(group.spent - group.budget)}
                </Text>
              )}
            </View>
          );
        })}
      </View>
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
  ruleBadge: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.pill,
  },
  subtitle: {
    fontSize: fontSize.xs,
    marginTop: -spacing.xs,
  },
  groups: {
    gap: spacing.md,
  },
  groupRow: {
    gap: spacing.xs,
  },
  groupTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  groupEmoji: {
    fontSize: 20,
  },
  groupTexts: {
    flex: 1,
    gap: 1,
  },
  groupLabel: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  groupTarget: {
    fontSize: fontSize.xs,
  },
  groupRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  groupValue: {
    fontSize: fontSize.sm,
    fontWeight: '700',
  },
  barTrack: {
    height: 6,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  alertText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  emptyText: {
    fontSize: fontSize.sm,
    lineHeight: 20,
  },
});
