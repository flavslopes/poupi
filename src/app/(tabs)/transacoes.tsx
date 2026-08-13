import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { CategoryLimitCard } from '@/components/category-limit-card';
import { ExportReportButton } from '@/components/export-report-button';
import { MonthlyComparisonChart } from '@/components/monthly-comparison-chart';
import { RecurringExpensesCard } from '@/components/recurring-expenses-card';
import { TransactionItem } from '@/components/transaction-item';
import { EmptyState } from '@/components/ui/empty-state';
import { Input } from '@/components/ui/input';
import { Screen } from '@/components/ui/screen';
import { EMPTY_TRANSACTIONS } from '@/constants/dindim-messages';
import { useFinance } from '@/contexts/finance-context';
import { useColors } from '@/contexts/theme-context';
import { colors, fontSize, radius, spacing } from '@/theme';
import type { Transaction, TransactionType } from '@/types';
import { addMonths, friendlyDate, monthLabel } from '@/utils/date';
import { formatCurrency } from '@/utils/format';

type FilterType = 'all' | TransactionType;

export default function TransacoesScreen() {
  const router = useRouter();
  const colors = useColors();
  const {
    selectedMonth,
    setSelectedMonth,
    monthTransactions,
    summary,
    removeTransaction,
  } = useFinance();

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');

  // Filtra por busca e tipo (todas / recebi / gastei)
  const filteredTransactions = useMemo(() => {
    return monthTransactions.filter((item) => {
      const matchesSearch =
        !search.trim() ||
        item.description.toLowerCase().includes(search.toLowerCase().trim());
      const matchesFilter = filter === 'all' || item.type === filter;
      return matchesSearch && matchesFilter;
    });
  }, [monthTransactions, search, filter]);

  // Agrupa transações por data (YYYY-MM-DD)
  const groupedTransactions = useMemo(() => {
    const groups: { date: string; items: Transaction[] }[] = [];
    for (const item of filteredTransactions) {
      const lastGroup = groups[groups.length - 1];
      if (lastGroup && lastGroup.date === item.date) {
        lastGroup.items.push(item);
      } else {
        groups.push({ date: item.date, items: [item] });
      }
    }
    return groups;
  }, [filteredTransactions]);

  function handleDelete(transaction: Transaction) {
    Alert.alert(
      'Excluir lançamento',
      `Tem certeza que deseja apagar "${transaction.description || 'este lançamento'}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => removeTransaction(transaction.id),
        },
      ],
    );
  }

  return (
    <Screen padded={false}>
      <View style={styles.headerContainer}>
        {/* Seletor de mês + botão de exportação */}
        <View style={styles.monthSelector}>
          <Pressable
            onPress={() => setSelectedMonth(addMonths(selectedMonth, -1))}
            hitSlop={10}
            accessibilityLabel="Mês anterior">
            <Ionicons name="chevron-back" size={22} color={colors.ink} />
          </Pressable>
          <Text style={[styles.monthText, { color: colors.ink }]}>{monthLabel(selectedMonth)}</Text>
          <Pressable
            onPress={() => setSelectedMonth(addMonths(selectedMonth, 1))}
            hitSlop={10}
            accessibilityLabel="Próximo mês">
            <Ionicons name="chevron-forward" size={22} color={colors.ink} />
          </Pressable>
          <ExportReportButton />
        </View>

        {/* Resumo do mês */}
        <View style={styles.summaryBar}>
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>Entradas</Text>
            <Text style={[styles.summaryValue, styles.incomeText]}>
              + {formatCurrency(summary.income)}
            </Text>
          </View>
          <View style={styles.summaryDivider} />
          <View style={styles.summaryTile}>
            <Text style={styles.summaryLabel}>Saídas</Text>
            <Text style={[styles.summaryValue, styles.expenseText]}>
              − {formatCurrency(summary.expense)}
            </Text>
          </View>
        </View>

        {/* Campo de busca */}
        <View style={styles.searchContainer}>
          <Input
            icon="search-outline"
            placeholder="Buscar por descrição…"
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* Filtro por tipo */}
        <View style={styles.filterBar}>
          <FilterPill
            label="Todas"
            active={filter === 'all'}
            onPress={() => setFilter('all')}
          />
          <FilterPill
            label="Recebi"
            active={filter === 'income'}
            activeColor={colors.green}
            onPress={() => setFilter('income')}
          />
          <FilterPill
            label="Gastei"
            active={filter === 'expense'}
            activeColor={colors.expense}
            onPress={() => setFilter('expense')}
          />
        </View>
      </View>

      {/* Lista agrupada com Gráfico e Recorrentes no Topo */}
      {groupedTransactions.length > 0 ? (
        <FlatList
          data={groupedTransactions}
          keyExtractor={(item) => item.date}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListHeaderComponent={
            <View style={styles.headerCards}>
              <MonthlyComparisonChart />
              <RecurringExpensesCard />
              <CategoryLimitCard />
            </View>
          }
          renderItem={({ item: group }) => (
            <View style={styles.group}>
              <View style={styles.groupHeader}>
                <Text style={styles.groupDate}>{friendlyDate(group.date)}</Text>
              </View>

              <View style={styles.groupCard}>
                {group.items.map((tx, index) => (
                  <View key={tx.id}>
                    <TransactionItem
                      transaction={tx}
                      onLongPress={() => handleDelete(tx)}
                    />
                    {index < group.items.length - 1 && <View style={styles.divider} />}
                  </View>
                ))}
              </View>
            </View>
          )}
        />
      ) : (
        <EmptyState
          title="Nenhum lançamento encontrado"
          message={
            search || filter !== 'all'
              ? 'Tente mudar os filtros de busca para encontrar o que procura.'
              : EMPTY_TRANSACTIONS
          }
          actionLabel="Novo lançamento"
          onAction={() => router.push('/nova-transacao')}
        />
      )}
    </Screen>
  );
}

function FilterPill({
  label,
  active,
  activeColor = colors.ink,
  onPress,
}: {
  label: string;
  active: boolean;
  activeColor?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      style={[
        styles.pill,
        active && { backgroundColor: activeColor, borderColor: activeColor },
      ]}>
      <Text style={[styles.pillText, active && styles.pillTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  headerContainer: {
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  monthSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.xs,
    gap: spacing.sm,
  },
  monthText: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    flex: 1,
    textAlign: 'center',
  },
  summaryBar: {
    flexDirection: 'row',
    backgroundColor: colors.surfaceMuted,
    borderRadius: radius.lg,
    padding: spacing.md,
    alignItems: 'center',
  },
  summaryTile: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  summaryDivider: {
    width: 1,
    height: 24,
    backgroundColor: colors.border,
  },
  summaryLabel: {
    fontSize: fontSize.xs,
    color: colors.muted,
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  incomeText: {
    color: colors.income,
  },
  expenseText: {
    color: colors.expense,
  },
  searchContainer: {},
  filterBar: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  pill: {
    paddingVertical: spacing.xs + 2,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  pillText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.muted,
  },
  pillTextActive: {
    color: colors.white,
  },
  listContent: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.lg,
  },
  headerCards: {
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  group: {
    gap: spacing.xs,
  },
  groupHeader: {
    paddingHorizontal: spacing.xs,
  },
  groupDate: {
    fontSize: fontSize.xs,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'capitalize',
  },
  groupCard: {
    backgroundColor: colors.white,
    borderRadius: radius.xl,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },
});
