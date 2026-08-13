import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Dindim } from '@/components/dindim';
import { GoalCard } from '@/components/goal-card';
import { QuickDepositModal } from '@/components/quick-deposit-modal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { Screen } from '@/components/ui/screen';
import { SectionHeader } from '@/components/ui/section-header';
import { EMPTY_GOALS } from '@/constants/dindim-messages';
import { useFinance } from '@/contexts/finance-context';
import { colors, fontSize, shadow, spacing } from '@/theme';
import type { Goal } from '@/types';
import { formatCurrency } from '@/utils/format';

export default function MetasScreen() {
  const router = useRouter();
  const { goals, totalSaved } = useFinance();
  const [selectedDepositGoal, setSelectedDepositGoal] = useState<Goal | null>(null);

  const inProgress = goals.filter((g) => g.savedAmount < g.targetAmount);
  const completed = goals.filter((g) => g.savedAmount >= g.targetAmount);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* Cabeçalho da página */}
        <View style={styles.header}>
          <View>
            <Text style={styles.title}>Minhas Metas</Text>
            <Text style={styles.subtitle}>
              Transforme seus sonhos em conquistas reais
            </Text>
          </View>
          <Button
            label="Nova meta"
            icon="add-circle-outline"
            size="sm"
            fullWidth={false}
            onPress={() => router.push('/nova-meta')}
          />
        </View>

        {/* Card do total economizado */}
        <Card style={styles.summaryCard} tone="green">
          <View style={styles.summaryContent}>
            <View style={styles.summaryTexts}>
              <Text style={styles.summaryLabel}>Total guardado nas metas</Text>
              <Text style={styles.summaryValue}>{formatCurrency(totalSaved)}</Text>
              <Text style={styles.summarySub}>
                {goals.length === 1
                  ? '1 meta cadastrada'
                  : `${goals.length} metas cadastradas`}
              </Text>
            </View>
            <Dindim pose="super" size={100} animated={false} />
          </View>
        </Card>

        {goals.length === 0 ? (
          <EmptyState
            title="Nenhuma meta criada"
            message={EMPTY_GOALS}
            actionLabel="Criar primeira meta"
            onAction={() => router.push('/nova-meta')}
          />
        ) : (
          <>
            {/* Metas em andamento */}
            {inProgress.length > 0 && (
              <View style={styles.section}>
                <SectionHeader
                  title="Em andamento"
                  subtitle={`${inProgress.length} ${inProgress.length === 1 ? 'meta ativa' : 'metas ativas'}`}
                />
                <View style={styles.goalsList}>
                  {inProgress.map((goal) => (
                    <GoalCard
                      key={goal.id}
                      goal={goal}
                      onPress={() => router.push(`/meta/${goal.id}`)}
                      onDeposit={(g) => setSelectedDepositGoal(g)}
                    />
                  ))}
                </View>
              </View>
            )}

            {/* Metas concluídas */}
            {completed.length > 0 && (
              <View style={styles.section}>
                <SectionHeader
                  title="Concluídas 🎉"
                  subtitle={`${completed.length} ${completed.length === 1 ? 'meta atingida' : 'metas atingidas'}`}
                />
                <View style={styles.goalsList}>
                  {completed.map((goal) => (
                    <GoalCard
                      key={goal.id}
                      goal={goal}
                      onPress={() => router.push(`/meta/${goal.id}`)}
                      onDeposit={(g) => setSelectedDepositGoal(g)}
                    />
                  ))}
                </View>
              </View>
            )}
          </>
        )}
      </ScrollView>

      {/* Modal de Depósito Rápido */}
      <QuickDepositModal
        goal={selectedDepositGoal}
        visible={!!selectedDepositGoal}
        onClose={() => setSelectedDepositGoal(null)}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingVertical: spacing.lg,
    gap: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  title: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.ink,
  },
  subtitle: {
    fontSize: fontSize.sm,
    color: colors.muted,
    marginTop: 2,
  },
  summaryCard: {
    backgroundColor: colors.green,
    ...shadow.floating,
  },
  summaryContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  summaryTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  summaryLabel: {
    fontSize: fontSize.xs,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
  },
  summaryValue: {
    fontSize: fontSize.display,
    fontWeight: '800',
    color: colors.white,
  },
  summarySub: {
    fontSize: fontSize.xs,
    color: 'rgba(255,255,255,0.75)',
    fontWeight: '600',
  },
  section: {
    gap: spacing.md,
  },
  goalsList: {
    gap: spacing.md,
  },
});
