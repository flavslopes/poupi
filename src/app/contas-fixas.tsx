import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { RecurringBillCard } from '@/components/recurring-bill-card';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen } from '@/components/ui/screen';
import { useFinance } from '@/contexts/finance-context';
import { useColors } from '@/contexts/theme-context';
import { fontSize, radius, shadow, spacing } from '@/theme';
import type { RecurringBill } from '@/types';
import { formatCurrency } from '@/utils/format';

type FilterType = 'all' | 'pending' | 'paid';

export default function ContasFixasScreen() {
  const router = useRouter();
  const colors = useColors();
  const { recurringBills, selectedMonth } = useFinance();

  const [filter, setFilter] = useState<FilterType>('all');

  const totalCommitted = recurringBills.reduce((acc, b) => acc + b.amount, 0);
  const paidBills = recurringBills.filter((b) => (b.paidMonths ?? []).includes(selectedMonth));
  const pendingBills = recurringBills.filter((b) => !(b.paidMonths ?? []).includes(selectedMonth));

  const filteredBills =
    filter === 'pending' ? pendingBills : filter === 'paid' ? paidBills : recurringBills;

  // Ordena por dia de vencimento
  const sortedBills = [...filteredBills].sort((a, b) => a.dueDay - b.dueDay);

  function handleEditBill(bill: RecurringBill) {
    router.push({
      pathname: '/nova-conta-fixa',
      params: { id: bill.id },
    });
  }

  return (
    <Screen padded={false}>
      {/* Cabeçalho */}
      <View style={styles.header}>
        <Pressable
          onPress={() => router.back()}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Voltar">
          <Ionicons name="arrow-back" size={24} color={colors.ink} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.ink }]}>Assinaturas e Contas Fixas</Text>
        <Button
          label="Nova"
          icon="add"
          size="sm"
          fullWidth={false}
          onPress={() => router.push('/nova-conta-fixa')}
        />
      </View>

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        {/* Card Resumo do Mês */}
        <Card style={[styles.summaryCard, { backgroundColor: colors.green }]}>
          <View style={styles.summaryRow}>
            <View>
              <Text style={styles.summaryLabel}>Total fixo mensal</Text>
              <Text style={styles.summaryValue}>{formatCurrency(totalCommitted)}</Text>
            </View>
            <View style={styles.summaryRight}>
              <Text style={styles.summarySubText}>
                {paidBills.length} de {recurringBills.length} pagas
              </Text>
              <View style={styles.progressBarBg}>
                <View
                  style={[
                    styles.progressBarFill,
                    {
                      width: `${recurringBills.length > 0 ? (paidBills.length / recurringBills.length) * 100 : 0}%`,
                    },
                  ]}
                />
              </View>
            </View>
          </View>
        </Card>

        {/* Filtros */}
        <View style={[styles.filterRow, { backgroundColor: colors.background }]}>
          <Pressable
            style={[styles.filterTab, filter === 'all' && styles.filterTabActive]}
            onPress={() => setFilter('all')}>
            <Text
              style={[
                styles.filterText,
                { color: filter === 'all' ? colors.greenDeep : colors.muted },
                filter === 'all' && styles.filterTextActive,
              ]}>
              Todas ({recurringBills.length})
            </Text>
          </Pressable>

          <Pressable
            style={[styles.filterTab, filter === 'pending' && styles.filterTabActive]}
            onPress={() => setFilter('pending')}>
            <Text
              style={[
                styles.filterText,
                { color: filter === 'pending' ? colors.greenDeep : colors.muted },
                filter === 'pending' && styles.filterTextActive,
              ]}>
              Pendentes ({pendingBills.length})
            </Text>
          </Pressable>

          <Pressable
            style={[styles.filterTab, filter === 'paid' && styles.filterTabActive]}
            onPress={() => setFilter('paid')}>
            <Text
              style={[
                styles.filterText,
                { color: filter === 'paid' ? colors.greenDeep : colors.muted },
                filter === 'paid' && styles.filterTextActive,
              ]}>
              Pagas ({paidBills.length})
            </Text>
          </Pressable>
        </View>

        {/* Lista de Contas */}
        {sortedBills.length > 0 ? (
          <View style={styles.billsList}>
            {sortedBills.map((bill) => (
              <RecurringBillCard key={bill.id} bill={bill} onEdit={handleEditBill} />
            ))}
          </View>
        ) : (
          <EmptyState
            title={filter === 'all' ? 'Nenhuma conta cadastrada' : 'Nenhuma conta encontrada'}
            message={
              filter === 'all'
                ? 'Cadastre suas assinaturas (Netflix, Spotify) e contas mensais (Aluguel, Luz) para não esquecer de pagar!'
                : 'Nenhum resultado para este filtro no mês selecionado.'
            }
            actionLabel={filter === 'all' ? 'Cadastrar primeira conta' : undefined}
            onAction={filter === 'all' ? () => router.push('/nova-conta-fixa') : undefined}
          />
        )}
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.md,
  },
  headerTitle: {
    flex: 1,
    fontSize: fontSize.lg,
    fontWeight: '800',
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.lg,
  },
  summaryCard: {
    paddingVertical: spacing.lg,
    borderWidth: 0,
    ...shadow.floating,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryLabel: {
    fontSize: fontSize.xs,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '600',
  },
  summaryValue: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: 2,
  },
  summaryRight: {
    alignItems: 'flex-end',
    gap: 6,
  },
  summarySubText: {
    fontSize: fontSize.xs,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '700',
  },
  progressBarBg: {
    width: 100,
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.3)',
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: radius.pill,
  },
  filterRow: {
    flexDirection: 'row',
    borderRadius: radius.lg,
    padding: 4,
  },
  filterTab: {
    flex: 1,
    paddingVertical: spacing.sm,
    alignItems: 'center',
    borderRadius: radius.md,
  },
  filterTabActive: {
    backgroundColor: '#FFFFFF',
  },
  filterText: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  filterTextActive: {
    fontWeight: '700',
  },
  billsList: {
    gap: spacing.md,
  },
});
