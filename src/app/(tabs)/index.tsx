import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { BalanceCard } from '@/components/balance-card';
import { CategoryBreakdown } from '@/components/category-breakdown';
import { DindimSays } from '@/components/dindim';
import { GoalCard } from '@/components/goal-card';
import { TransactionItem } from '@/components/transaction-item';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { dindimTip, EMPTY_TRANSACTIONS } from '@/constants/dindim-messages';
import { useAuth } from '@/contexts/auth-context';
import { useFinance } from '@/contexts/finance-context';
import { colors, fontSize, radius, shadow, spacing } from '@/theme';
import { addMonths } from '@/utils/date';
import { firstName } from '@/utils/format';

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const {
    summary,
    selectedMonth,
    setSelectedMonth,
    goals,
    monthTransactions,
    expensesByCategory,
  } = useFinance();

  const [hideBalance, setHideBalance] = useState(false);

  // Ordena as metas mais próximas de 100% que ainda não foram concluídas (ou as 2 primeiras)
  const topGoals = [...goals]
    .sort((a, b) => {
      const pctA = a.targetAmount > 0 ? a.savedAmount / a.targetAmount : 0;
      const pctB = b.targetAmount > 0 ? b.savedAmount / b.targetAmount : 0;
      return pctB - pctA;
    })
    .slice(0, 2);

  const recentTransactions = monthTransactions.slice(0, 5);
  const categoryExpenses = expensesByCategory();

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* Cabeçalho da saudação */}
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>
              Oi, {user?.name ? firstName(user.name) : 'poupadó(a)'} 👋
            </Text>
            <Text style={styles.subtitle}>Como estão suas contas este mês?</Text>
          </View>
        </View>

        {/* Card do Saldo com controle de mês */}
        <BalanceCard
          summary={summary}
          month={selectedMonth}
          onPrevMonth={() => setSelectedMonth(addMonths(selectedMonth, -1))}
          onNextMonth={() => setSelectedMonth(addMonths(selectedMonth, 1))}
          hidden={hideBalance}
          onToggleHidden={() => setHideBalance((prev) => !prev)}
        />

        {/* Dica do Dindim */}
        <DindimSays message={dindimTip(summary, goals.length > 0)} />

        {/* Para onde foi seu dinheiro */}
        <Card style={styles.cardSection}>
          <SectionHeader
            title="Para onde foi seu dinheiro"
            subtitle="Ranking dos maiores gastos do mês"
          />
          <View style={styles.breakdownContainer}>
            <CategoryBreakdown data={categoryExpenses} />
          </View>
        </Card>

        {/* Prévia das Metas */}
        <View style={styles.section}>
          <SectionHeader
            title="Metas"
            subtitle="Próximas da conquista"
            actionLabel={goals.length > 0 ? 'Ver todas' : undefined}
            onAction={() => router.push('/(tabs)/metas')}
          />
          {topGoals.length > 0 ? (
            <View style={styles.goalsList}>
              {topGoals.map((goal) => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  compact
                  onPress={() => router.push(`/meta/${goal.id}`)}
                />
              ))}
            </View>
          ) : (
            <Card tone="muted">
              <Text style={styles.emptyText}>Você ainda não criou nenhuma meta.</Text>
            </Card>
          )}
        </View>

        {/* Últimos lançamentos */}
        <View style={styles.section}>
          <SectionHeader
            title="Últimos lançamentos"
            subtitle="Extrato rápido do mês"
            actionLabel={monthTransactions.length > 0 ? 'Ver todos' : undefined}
            onAction={() => router.push('/(tabs)/transacoes')}
          />
          {recentTransactions.length > 0 ? (
            <Card padded={false}>
              <View style={styles.transactionsList}>
                {recentTransactions.map((tx, idx) => (
                  <View key={tx.id}>
                    <View style={styles.itemPadding}>
                      <TransactionItem transaction={tx} />
                    </View>
                    {idx < recentTransactions.length - 1 && <View style={styles.divider} />}
                  </View>
                ))}
              </View>
            </Card>
          ) : (
            <EmptyState
              title="Nenhum lançamento"
              message={EMPTY_TRANSACTIONS}
              actionLabel="Adicionar agora"
              onAction={() => router.push('/nova-transacao')}
            />
          )}
        </View>
      </ScrollView>

      {/* Botão flutuante + */}
      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={() => router.push('/nova-transacao')}
        accessibilityRole="button"
        accessibilityLabel="Adicionar novo lançamento">
        <Ionicons name="add" size={28} color={colors.white} />
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: spacing.lg,
    gap: spacing.xl,
    paddingBottom: 90,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.ink,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.muted,
    marginTop: 2,
  },
  cardSection: {
    gap: spacing.lg,
  },
  breakdownContainer: {
    marginTop: spacing.xs,
  },
  section: {
    gap: spacing.md,
  },
  goalsList: {
    gap: spacing.sm,
  },
  transactionsList: {
    paddingHorizontal: spacing.lg,
  },
  itemPadding: {
    paddingVertical: spacing.xs,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
  },
  emptyText: {
    fontSize: fontSize.sm,
    color: colors.muted,
    textAlign: 'center',
    paddingVertical: spacing.sm,
  },
  fab: {
    position: 'absolute',
    bottom: spacing.xl,
    right: spacing.xl,
    width: 56,
    height: 56,
    borderRadius: radius.pill,
    backgroundColor: colors.green,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.floating,
  },
  fabPressed: {
    opacity: 0.85,
    transform: [{ scale: 0.96 }],
  },
});
