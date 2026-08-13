import { Ionicons } from '@expo/vector-icons';
import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { useFinance } from '@/contexts/finance-context';
import { colors, fontSize, radius, spacing } from '@/theme';
import { monthLabel } from '@/utils/date';
import { formatCompactCurrency } from '@/utils/format';

export function MonthlyComparisonChart() {
  const { monthlyHistory } = useFinance();

  const history = useMemo(() => monthlyHistory(6), [monthlyHistory]);

  const maxVal = useMemo(() => {
    let max = 100;
    history.forEach((h) => {
      if (h.income > max) max = h.income;
      if (h.expense > max) max = h.expense;
    });
    return max;
  }, [history]);

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconBadge}>
          <Ionicons name="bar-chart-outline" size={20} color={colors.greenDeep} />
        </View>
        <View style={styles.headerTexts}>
          <Text style={styles.title}>Evolução (6 Meses)</Text>
          <Text style={styles.subtitle}>Comparativo de receitas e despesas</Text>
        </View>
      </View>

      {/* Legenda */}
      <View style={styles.legendRow}>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.green }]} />
          <Text style={styles.legendText}>Receitas</Text>
        </View>
        <View style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: colors.expense }]} />
          <Text style={styles.legendText}>Despesas</Text>
        </View>
      </View>

      {/* Gráfico de Barras */}
      <View style={styles.chartContainer}>
        {history.map((item) => {
          const incomeHeight = Math.max(8, (item.income / maxVal) * 90);
          const expenseHeight = Math.max(8, (item.expense / maxVal) * 90);
          const shortMonth = monthLabel(item.month).split(' ')[0].slice(0, 3);

          return (
            <View key={item.month} style={styles.monthColumn}>
              <View style={styles.barsRow}>
                {/* Barra Receita */}
                <View
                  style={[
                    styles.bar,
                    { height: incomeHeight, backgroundColor: colors.green },
                  ]}
                />
                {/* Barra Despesa */}
                <View
                  style={[
                    styles.bar,
                    { height: expenseHeight, backgroundColor: colors.expense },
                  ]}
                />
              </View>
              <Text style={styles.monthText}>{shortMonth}</Text>
            </View>
          );
        })}
      </View>

      {/* Resumo do último mês */}
      {history.length > 0 && (
        <View style={styles.footerNote}>
          <Ionicons name="sparkles" size={16} color={colors.yellowDark} />
          <Text style={styles.footerText}>
            Média mensal de receitas: {formatCompactCurrency(history.reduce((a, b) => a + b.income, 0) / (history.length || 1))}
          </Text>
        </View>
      )}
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
    backgroundColor: colors.greenSoft,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.greenBorder,
  },
  headerTexts: {
    flex: 1,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.ink,
  },
  subtitle: {
    fontSize: fontSize.xs,
    color: colors.muted,
  },
  legendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    justifyContent: 'flex-end',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  legendText: {
    fontSize: fontSize.xs,
    color: colors.muted,
    fontWeight: '600',
  },
  chartContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    height: 120,
    paddingTop: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  monthColumn: {
    flex: 1,
    alignItems: 'center',
    gap: 6,
  },
  barsRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 3,
  },
  bar: {
    width: 12,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
  },
  monthText: {
    fontSize: fontSize.xs,
    color: colors.muted,
    fontWeight: '700',
    textTransform: 'capitalize',
  },
  footerNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    backgroundColor: colors.surfaceMuted,
    padding: spacing.sm,
    borderRadius: radius.md,
  },
  footerText: {
    fontSize: fontSize.xs,
    color: colors.ink,
    fontWeight: '600',
  },
});
