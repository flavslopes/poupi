import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Dindim } from '@/components/dindim';
import { Card } from '@/components/ui/card';
import { useFinance } from '@/contexts/finance-context';
import { colors, fontSize, radius, spacing } from '@/theme';

export function TranquilityCard() {
  const { summary, totalSaved } = useFinance();

  // Reserva total = Saldo do mês (se positivo) + total guardado nas metas
  const currentBalance = summary.balance > 0 ? summary.balance : 0;
  const totalReserve = currentBalance + totalSaved;

  // Gasto diário médio baseado no mês atual (ou padrão R$ 50/dia se não houver gastos registrados)
  const monthlyExpense = summary.expense > 0 ? summary.expense : 0;
  const dailyExpense = monthlyExpense > 0 ? monthlyExpense / 30 : 50;

  const totalDays = Math.floor(totalReserve / dailyExpense);
  const months = Math.floor(totalDays / 30);
  const days = totalDays % 30;

  function getTranquilityMessage() {
    if (totalReserve === 0) {
      return 'Guarde seu primeiro valor em uma meta para começar a construir sua reserva de paz!';
    }
    if (months >= 6) {
      return 'Sensacional! Sua reserva cobre mais de meio ano de despesas com folga! 🎉';
    }
    if (months >= 1) {
      return `Que maravilha! Você tem garantia de paz por ${months} mês(es) e ${days} dia(s)! 🛡️`;
    }
    return `Você tem ${days} dia(s) de autonomia garantidos! Continue abastecendo suas metas! 🚀`;
  }

  return (
    <Card style={styles.card}>
      <View style={styles.header}>
        <View style={styles.iconBadge}>
          <Ionicons name="shield-checkmark" size={20} color={colors.greenDeep} />
        </View>
        <View style={styles.headerTexts}>
          <Text style={styles.title}>Dias de Tranquilidade</Text>
          <Text style={styles.subtitle}>Sua autonomia financeira atual</Text>
        </View>
      </View>

      <View style={styles.body}>
        <View style={styles.metricContainer}>
          <Text style={styles.bigNumber}>
            {months > 0 ? `${months}m ${days}d` : `${days} dias`}
          </Text>
          <Text style={styles.metricLabel}>de cobertura dos seus custos</Text>
        </View>
        <Dindim pose={totalReserve > 0 ? 'money' : 'front'} size={60} animated={false} />
      </View>

      <View style={styles.speechBox}>
        <Text style={styles.speechText}>{getTranquilityMessage()}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.md,
    backgroundColor: colors.surfaceMuted,
    borderColor: colors.greenBorder,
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
  body: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.white,
    borderRadius: radius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  metricContainer: {
    gap: 2,
  },
  bigNumber: {
    fontSize: fontSize.xxl,
    fontWeight: '800',
    color: colors.greenDeep,
  },
  metricLabel: {
    fontSize: fontSize.xs,
    color: colors.muted,
    fontWeight: '600',
  },
  speechBox: {
    backgroundColor: colors.yellowSoft,
    borderColor: colors.yellowBorder,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.sm,
  },
  speechText: {
    fontSize: fontSize.xs,
    color: colors.ink,
    lineHeight: 18,
    fontWeight: '500',
  },
});
