import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui/card';
import { useFinance } from '@/contexts/finance-context';
import { useColors } from '@/contexts/theme-context';
import { fontSize, radius, spacing } from '@/theme';
import { formatCurrency } from '@/utils/format';

export function SubscriptionsOverviewCard() {
  const router = useRouter();
  const colors = useColors();
  const { recurringBills, selectedMonth } = useFinance();

  if (recurringBills.length === 0) {
    return (
      <Card tone="white" style={styles.cardEmpty}>
        <View style={styles.emptyHeader}>
          <View style={[styles.iconBox, { backgroundColor: `${colors.green}1A` }]}>
            <Ionicons name="repeat" size={22} color={colors.green} />
          </View>
          <View style={styles.textContainer}>
            <Text style={[styles.title, { color: colors.ink }]}>Assinaturas e Contas Fixas</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              Organize seus gastos recorrentes (Netflix, Aluguel, Luz...)
            </Text>
          </View>
        </View>

        <Pressable
          style={[styles.addBtn, { backgroundColor: colors.greenSoft, borderColor: colors.greenBorder }]}
          onPress={() => router.push('/contas-fixas')}>
          <Ionicons name="add-circle" size={16} color={colors.greenDeep} />
          <Text style={[styles.addBtnText, { color: colors.greenDeep }]}>Cadastrar contas fixas</Text>
        </Pressable>
      </Card>
    );
  }

  const totalCommitted = recurringBills.reduce((acc, b) => acc + b.amount, 0);
  const paidCount = recurringBills.filter((b) => (b.paidMonths ?? []).includes(selectedMonth)).length;
  const pendingCount = recurringBills.length - paidCount;

  return (
    <Card tone="white" style={styles.card}>
      <View style={styles.header}>
        <View style={styles.headerTitleRow}>
          <View style={[styles.iconBox, { backgroundColor: `${colors.green}1A` }]}>
            <Ionicons name="repeat" size={20} color={colors.green} />
          </View>
          <View style={styles.textContainer}>
            <Text style={[styles.title, { color: colors.ink }]}>Contas Fixas e Assinaturas</Text>
            <Text style={[styles.subtitle, { color: colors.muted }]}>
              {pendingCount === 0
                ? 'Todas as contas pagas este mês! 🎉'
                : `${pendingCount} de ${recurringBills.length} pendentes`}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => router.push('/contas-fixas')}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Ver todas as contas fixas">
          <Ionicons name="chevron-forward" size={20} color={colors.muted} />
        </Pressable>
      </View>

      <View style={[styles.divider, { backgroundColor: colors.divider }]} />

      <View style={styles.footer}>
        <View>
          <Text style={[styles.label, { color: colors.muted }]}>Total mensal fixo</Text>
          <Text style={[styles.totalValue, { color: colors.ink }]}>
            {formatCurrency(totalCommitted)}
          </Text>
        </View>

        <Pressable
          style={[
            styles.statusBadge,
            pendingCount === 0
              ? { backgroundColor: colors.greenSoft }
              : { backgroundColor: colors.yellowSoft },
          ]}
          onPress={() => router.push('/contas-fixas')}>
          <Text
            style={[
              styles.statusText,
              pendingCount === 0 ? { color: colors.greenDeep } : { color: colors.yellowDark },
            ]}>
            {pendingCount === 0 ? 'Tudo pago' : `${pendingCount} a pagar`}
          </Text>
        </Pressable>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  cardEmpty: {
    gap: spacing.md,
  },
  emptyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  addBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: spacing.sm,
    borderRadius: radius.md,
    borderWidth: 1,
  },
  addBtnText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
  card: {
    gap: spacing.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    flex: 1,
  },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textContainer: {
    flex: 1,
    gap: 2,
  },
  title: {
    fontSize: fontSize.md,
    fontWeight: '800',
  },
  subtitle: {
    fontSize: fontSize.xs,
  },
  divider: {
    height: 1,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: fontSize.xs,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: fontSize.lg,
    fontWeight: '800',
    marginTop: 2,
  },
  statusBadge: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.md,
    borderRadius: radius.pill,
  },
  statusText: {
    fontSize: fontSize.xs,
    fontWeight: '700',
  },
});
