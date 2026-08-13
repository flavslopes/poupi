import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { DindimSays } from '@/components/dindim';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { ProgressBar } from '@/components/ui/progress-bar';
import { Screen } from '@/components/ui/screen';
import { GOAL_COMPLETED } from '@/constants/dindim-messages';
import { useFinance } from '@/contexts/finance-context';
import { colors, fontSize, radius, shadow, spacing } from '@/theme';
import { formatDate } from '@/utils/date';
import { formatCurrency, maskCurrencyInput, parseCurrencyInput } from '@/utils/format';

export default function MetaDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { goals, depositToGoal, removeGoal } = useFinance();

  const [customDepositText, setCustomDepositText] = useState('');
  const [showCustomDeposit, setShowCustomDeposit] = useState(false);
  const [loadingDeposit, setLoadingDeposit] = useState(false);

  const goal = goals.find((g) => g.id === id);

  if (!goal) {
    return (
      <Screen>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Meta não encontrada.</Text>
          <Button label="Voltar para metas" onPress={() => router.back()} fullWidth={false} />
        </View>
      </Screen>
    );
  }

  const currentGoal = goal;
  const percent = currentGoal.targetAmount > 0 ? (currentGoal.savedAmount / currentGoal.targetAmount) * 100 : 0;
  const remaining = Math.max(0, currentGoal.targetAmount - currentGoal.savedAmount);
  const isCompleted = remaining === 0;

  async function handleDeposit(amount: number) {
    if (amount <= 0) return;
    setLoadingDeposit(true);
    try {
      await depositToGoal(currentGoal.id, amount);
      setCustomDepositText('');
      setShowCustomDeposit(false);
    } catch {
      Alert.alert('Erro', 'Não foi possível registrar o depósito.');
    } finally {
      setLoadingDeposit(false);
    }
  }

  function handleDeleteGoal() {
    Alert.alert(
      'Excluir meta',
      `Tem certeza que deseja apagar a meta "${currentGoal.title}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: async () => {
            await removeGoal(currentGoal.id);
            router.back();
          },
        },
      ],
    );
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
        <Text style={styles.headerTitle} numberOfLines={1}>
          {currentGoal.title}
        </Text>
        <Pressable
          onPress={handleDeleteGoal}
          hitSlop={10}
          accessibilityRole="button"
          accessibilityLabel="Excluir meta">
          <Ionicons name="trash-outline" size={22} color={colors.expense} />
        </Pressable>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* Banner do Dindim se concluída */}
        {isCompleted && (
          <DindimSays message={GOAL_COMPLETED} pose="front" tone="green" />
        )}

        {/* Card do Progresso Principal */}
        <Card style={styles.mainCard} tone={isCompleted ? 'green' : 'white'}>
          <View style={styles.iconContainer}>
            <View style={[styles.iconBox, { backgroundColor: `${currentGoal.color}1A` }]}>
              <Ionicons
                name={currentGoal.icon as keyof typeof Ionicons.glyphMap}
                size={32}
                color={currentGoal.color}
              />
            </View>
            <View style={[styles.percentBadge, isCompleted && styles.badgeDone]}>
              <Text style={[styles.percentText, isCompleted && styles.textDone]}>
                {Math.min(100, Math.round(percent))}%
              </Text>
            </View>
          </View>

          <Text style={styles.goalTitle}>{currentGoal.title}</Text>
          <Text style={styles.goalSubtitle}>
            {formatCurrency(currentGoal.savedAmount)} de {formatCurrency(currentGoal.targetAmount)}
          </Text>

          <ProgressBar
            value={percent}
            height={12}
            color={isCompleted ? colors.green : currentGoal.color}
          />

          <View style={styles.cardFooter}>
            <View>
              <Text style={styles.footerLabel}>Faltam guardar</Text>
              <Text style={styles.footerValue}>{formatCurrency(remaining)}</Text>
            </View>
            {currentGoal.deadline && (
              <View style={styles.alignRight}>
                <Text style={styles.footerLabel}>Prazo desejado</Text>
                <Text style={styles.footerValue}>{formatDate(currentGoal.deadline)}</Text>
              </View>
            )}
          </View>
        </Card>

        {/* Botões de Depósito Rápido (apenas se não finalizada) */}
        {!isCompleted && (
          <Card style={styles.depositSection}>
            <Text style={styles.sectionTitle}>Adicionar dinheiro à meta</Text>

            <View style={styles.quickButtonsRow}>
              <Button
                label="+ R$ 50"
                variant="outline"
                size="sm"
                fullWidth={false}
                onPress={() => handleDeposit(50)}
                loading={loadingDeposit}
              />
              <Button
                label="+ R$ 100"
                variant="outline"
                size="sm"
                fullWidth={false}
                onPress={() => handleDeposit(100)}
                loading={loadingDeposit}
              />
              <Button
                label="Outro valor"
                variant="secondary"
                size="sm"
                fullWidth={false}
                onPress={() => setShowCustomDeposit((prev) => !prev)}
              />
            </View>

            {showCustomDeposit && (
              <View style={styles.customDepositBox}>
                <Input
                  label="Digite o valor a depositar"
                  prefix="R$ "
                  placeholder="0,00"
                  keyboardType="numeric"
                  value={customDepositText}
                  onChangeText={(text) => setCustomDepositText(maskCurrencyInput(text))}
                  autoFocus
                />
                <Button
                  label="Confirmar depósito"
                  onPress={() => handleDeposit(parseCurrencyInput(customDepositText))}
                  loading={loadingDeposit}
                  disabled={!customDepositText || parseCurrencyInput(customDepositText) <= 0}
                />
              </View>
            )}
          </Card>
        )}

        {/* Opção de Excluir */}
        <View style={styles.deleteContainer}>
          <Button
            label="Excluir esta meta"
            variant="danger"
            icon="trash-outline"
            onPress={handleDeleteGoal}
          />
        </View>
      </ScrollView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.md,
  },
  notFoundText: {
    fontSize: fontSize.lg,
    color: colors.muted,
  },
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
    color: colors.ink,
    textAlign: 'center',
  },
  content: {
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    gap: spacing.xl,
  },
  mainCard: {
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xl,
    ...shadow.card,
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  iconBox: {
    width: 68,
    height: 68,
    borderRadius: radius.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  percentBadge: {
    position: 'absolute',
    bottom: -8,
    backgroundColor: colors.yellowSoft,
    borderRadius: radius.pill,
    paddingVertical: 2,
    paddingHorizontal: spacing.sm,
  },
  badgeDone: {
    backgroundColor: colors.green,
  },
  percentText: {
    fontSize: 10,
    fontWeight: '800',
    color: colors.yellowDark,
  },
  textDone: {
    color: colors.white,
  },
  goalTitle: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.ink,
    textAlign: 'center',
    marginTop: spacing.xs,
  },
  goalSubtitle: {
    fontSize: fontSize.sm,
    color: colors.muted,
    fontWeight: '600',
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    alignSelf: 'stretch',
    marginTop: spacing.xs,
  },
  footerLabel: {
    fontSize: fontSize.xs,
    color: colors.muted,
    fontWeight: '600',
  },
  footerValue: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.ink,
    marginTop: 2,
  },
  alignRight: {
    alignItems: 'flex-end',
  },
  depositSection: {
    gap: spacing.md,
  },
  sectionTitle: {
    fontSize: fontSize.md,
    fontWeight: '800',
    color: colors.ink,
  },
  quickButtonsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
    justifyContent: 'space-between',
  },
  customDepositBox: {
    gap: spacing.md,
    marginTop: spacing.sm,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  deleteContainer: {
    alignItems: 'center',
    marginTop: spacing.sm,
  },
});
